
import asyncio
import json
import yaml
from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorClient
import pandas as pd

# --- Configuration ---
# Adjust the output file name as needed
OUTPUT_FILE = "finetuning_dataset.jsonl"

# This script assumes it's run from the root of the project directory
PROMPT_FILE = Path("app/definitions/prompt.yml")

# Database connection details (ensure .env is configured or replace manually)
try:
    from app.core.config import MONGO_URI, MONGO_DB_NAME
except ImportError:
    print("Could not import MongoDB config. Please run this script from the project root or configure .env.")
    # Add your fallback details here if needed
    MONGO_URI = "mongodb://localhost:27017"
    MONGO_DB_NAME = "recruitment_agent_db"

# --- Main Logic ---

def load_prompts():
    """Loads the agent prompts from the YAML file."""
    with open(PROMPT_FILE, 'r') as f:
        return yaml.safe_load(f)

async def create_finetuning_dataset():
    """Connects to MongoDB, fetches feedback, and generates a fine-tuning dataset in JSONL format."""
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[MONGO_DB_NAME]
    feedback_collection = db["feedback"]

    print("Loading agent prompts...")
    prompts = load_prompts()

    print("Fetching feedback data...")
    feedback_cursor = feedback_collection.find({})
    feedback_list = await feedback_cursor.to_list(length=None)

    if not feedback_list:
        print("No feedback data found. Nothing to do.")
        return

    print(f"Found {len(feedback_list)} feedback entries. Processing...")
    
    num_processed = 0
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        for item in feedback_list:
            agent_name = item.get('agent_name')
            original_input = item.get('original_input')
            corrected_output = item.get('corrected_output')

            if not all([agent_name, original_input, corrected_output]):
                print(f"Skipping feedback entry {item.get('_id')} due to missing data.")
                continue

            # Get the correct prompt template
            prompt_template = prompts.get(agent_name)
            if not prompt_template:
                print(f"Skipping entry: No prompt found for agent '{agent_name}'.")
                continue

            # Construct the full prompt that was sent to the model
            # This part needs to match how your agents format their prompts
            try:
                # Most agents use .format(**original_input)
                full_prompt = prompt_template.format(**original_input)
            except KeyError as e:
                print(f"Skipping entry: Mismatch between prompt placeholders and input for agent '{agent_name}'. Missing key: {e}")
                continue

            # The "completion" is the user-corrected JSON, as a string
            completion = json.dumps(corrected_output, ensure_ascii=False)

            # Create the JSONL entry
            # The format can vary. A common one is a single "text" field.
            # Example format for instruction-following models:
            # text = f"<s>[INST] {full_prompt} [/INST] {completion} </s>"
            # For simplicity, we'll store prompt and completion separately.
            finetuning_entry = {
                "prompt": full_prompt,
                "completion": completion
            }
            
            f.write(json.dumps(finetuning_entry, ensure_ascii=False) + "\n")
            num_processed += 1

    print(f"\nProcessing complete.")
    print(f"{num_processed} entries have been successfully written to '{OUTPUT_FILE}'.")

    client.close()

if __name__ == "__main__":
    asyncio.run(create_finetuning_dataset())
