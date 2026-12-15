
import asyncio
import json
import os
import sys
import time
from dotenv import load_dotenv
import motor.motor_asyncio

# Add the project root to the Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.agents.job_embedding import JobEmbeddingAgent
from app.core.config import MONGODB_URI

async def main():
    """
    Reads job offers from a JSON file, processes them to generate embeddings,
    and stores both the offers and their embeddings in MongoDB.
    """
    load_dotenv()

    if not MONGODB_URI:
        print("Error: MONGODB_URI is not set. Please check your .env file.")
        return

    # --- 1. Database Connection ---
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGODB_URI)
    db = client["candidate_screening"]
    job_offers_collection = db["job_offers"]
    job_embeddings_collection = db["job_embeddings"]
    print("Successfully connected to MongoDB.")

    # --- 2. Read Job Data ---
    json_file_path = os.path.join(os.path.dirname(__file__), "..", "data", "cleaned_job_data.json")
    try:
        with open(json_file_path, 'r', encoding='utf-8') as f:
            all_jobs = json.load(f)
        print(f"Successfully loaded {len(all_jobs)} jobs from {json_file_path}.")
    except (FileNotFoundError, json.JSONDecodeError) as e:
        print(f"Error reading or parsing the JSON file: {e}")
        return

    # --- 3. Initialize Agent ---
    try:
        embedding_agent = JobEmbeddingAgent()
        print("JobEmbeddingAgent initialized successfully.")
    except ValueError as e:
        print(f"Error initializing agent: {e}")
        return

    # --- 4. Process and Store Jobs ---
    jobs_to_process = all_jobs[:200]
    print(f"\nStarting to process {len(jobs_to_process)} jobs...")

    for i, job_data in enumerate(jobs_to_process):
        print(f"\n--- Processing job {i + 1}/{len(jobs_to_process)}: '{job_data.get('title')}' ---")

        try:
            # a. Prepare the job offer data
            job_offer_to_insert = {
                "title": job_data.get("title"),
                "company": job_data.get("company"),
                "location": job_data.get("location"),
                "description": job_data.get("description"),
                "employment_type": job_data.get("workType"),
                "experience_required": job_data.get("experienceLevel"),
                "domain": None,  # Domain is not in the source file
                "salary": job_data.get("salary"),
            }

            # b. Save the raw job offer
            job_offer_for_db = job_offer_to_insert.copy()
            job_offer_insert_result = await job_offers_collection.insert_one(job_offer_for_db)
            job_offer_id = job_offer_insert_result.inserted_id
            print(f"  - Saved job offer with ID: {job_offer_id}")

            # c. Generate the embedding-ready corpus
            embedding_result = embedding_agent.process_job_json(job_offer_to_insert)
            
            if "error" in embedding_result:
                error_message = embedding_result.get('message', '')
                print(f"  - ERROR processing job: {error_message}")
                if "429" in error_message or "RESOURCE_EXHAUSTED" in error_message:
                    print("\nAPI rate limit reached. Stopping the script.")
                    print("You have likely exceeded the daily free tier limit.")
                    print("You can upgrade your plan or run the script again after the quota resets (usually 24 hours).")
                    break  # Exit the loop
                continue

            print("  - Generated embedding corpus successfully.")

            # d. Store the embedding document
            embedding_doc = {
                "job_offer_id": job_offer_id,
                "embedding_ready_corpus": embedding_result.get("embedding_ready_corpus"),
                "structured_extraction": embedding_result.get("structured_extraction"),
                "original_json": embedding_result.get("original_json"),
            }
            embedding_insert_result = await job_embeddings_collection.insert_one(embedding_doc)
            embedding_id = embedding_insert_result.inserted_id
            print(f"  - Saved job embedding with ID: {embedding_id}")

            # Add a delay to avoid hitting rate limits
            await asyncio.sleep(2)

        except Exception as e:
            print(f"  - An unexpected error occurred while processing this job: {e}")
            # Continue to the next job
            continue

    print("\n--- Batch processing complete. ---")

if __name__ == "__main__":
    # Ensure the script is run from the project root for correct path resolution
    # Example: python scripts/batch_embed_jobs.py
    asyncio.run(main())
