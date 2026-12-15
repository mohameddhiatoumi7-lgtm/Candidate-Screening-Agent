
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import pandas as pd

# Make sure to have a .env file with MONGO_URI and MONGO_DB_NAME
# or replace these with your actual connection details.
from app.core.config import MONGO_URI, MONGO_DB_NAME

async def analyze_feedback():
    """
    Connects to MongoDB, fetches feedback, and performs basic analysis.
    """
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[MONGO_DB_NAME]
    feedback_collection = db["feedback"]

    print("Fetching feedback data...")
    feedback_cursor = feedback_collection.find({})
    feedback_list = await feedback_cursor.to_list(length=None)

    if not feedback_list:
        print("No feedback data found.")
        return

    print(f"Found {len(feedback_list)} feedback entries.")
    df = pd.DataFrame(feedback_list)

    print("\n--- Feedback Data Overview ---")
    print(df.head())

    # Example 1: Count feedback per agent
    print("\n--- Feedback Count per Agent ---")
    agent_counts = df['agent_name'].value_counts()
    print(agent_counts)

    # Example 2: Analyze differences for a specific agent (e.g., 'cv_parser')
    cv_parser_feedback = df[df['agent_name'] == 'cv_parser']
    if not cv_parser_feedback.empty:
        print("\n--- Analysis for cv_parser ---")
        for index, row in cv_parser_feedback.iterrows():
            print(f"\nFeedback Entry ID: {row['_id']}")
            original = row['agent_output']
            corrected = row['corrected_output']

            # Find differing fields
            diff_fields = []
            all_keys = set(original.keys()) | set(corrected.keys())
            for key in all_keys:
                if original.get(key) != corrected.get(key):
                    diff_fields.append(key)
            
            if diff_fields:
                print(f"Fields corrected by user: {diff_fields}")
                # You can add more detailed diffing here
                # For example, print the original vs corrected values for each differing field
                for field in diff_fields:
                    print(f"  - Field: {field}")
                    print(f"    Original: {original.get(field)}")
                    print(f"    Corrected: {corrected.get(field)}")
            else:
                print("No differences found between agent output and corrected output.")

    client.close()

if __name__ == "__main__":
    # Add pandas to your requirements.txt if you haven't already: pip install pandas
    asyncio.run(analyze_feedback())
