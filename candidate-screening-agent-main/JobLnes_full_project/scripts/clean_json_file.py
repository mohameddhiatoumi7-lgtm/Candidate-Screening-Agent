# scripts/clean_json_file.py
import json
import os
import sys

def clean_job_data(input_path, output_path):
    """
    Cleans a JSON file containing a list of job offers, keeping only specified fields.

    Args:
        input_path (str): Path to the source JSON file.
        output_path (str): Path to save the cleaned JSON file.
    """
    # Fields to keep for each job offer, as specified.
    fields_to_keep = [
        "title",
        "company",
        "location",
        "description",
        "employment_type",
        "experience_required",
        "experienceLevel",
        "workType",
        "domain",
        "salary"
    ]

    print(f"Starting to clean file: {input_path}")

    cleaned_jobs = []
    try:
        with open(input_path, 'r', encoding='utf-8') as f:
            # Note: This loads the entire file into memory.
            # For extremely large files (many GBs), a streaming parser like ijson would be better,
            # but this should work for a file of ~23MB if you have sufficient RAM.
            data = json.load(f)

        if not isinstance(data, list):
            print("Error: The JSON file does not contain a list of objects.")
            return

        total_jobs = len(data)
        print(f"Found {total_jobs} job offers to process.")

        for i, job in enumerate(data):
            cleaned_job = {}
            for field in fields_to_keep:
                if field in job and job[field] is not None:
                    cleaned_job[field] = job[field]
            cleaned_jobs.append(cleaned_job)
            
            # Print progress to show that the script is working
            if (i + 1) % 1000 == 0 or (i + 1) == total_jobs:
                print(f"Processed {i + 1}/{total_jobs} jobs...")

        print(f"\nWriting cleaned data to: {output_path}")
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(cleaned_jobs, f, indent=2, ensure_ascii=False)

        print("\nCleaning complete!")
        print(f"Cleaned file saved at: {os.path.abspath(output_path)}")

    except FileNotFoundError:
        print(f"Error: The file was not found at {input_path}")
    except json.JSONDecodeError:
        print(f"Error: Could not decode JSON from the file. Please check if it's a valid JSON file.")
    except MemoryError:
        print("Error: Ran out of memory. The file is too large to process with available RAM.")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")

if __name__ == "__main__":
    # This makes the script runnable from the project root directory
    project_root = os.getcwd()
    
    # Default file paths relative to the project root
    input_file = os.path.join(project_root, 'full_job_scrapper_data.json')
    output_file = os.path.join(project_root, 'cleaned_job_data.json')

    # Allow overriding file paths via command-line arguments
    if len(sys.argv) > 1:
        input_file = sys.argv[1]
    if len(sys.argv) > 2:
        output_file = sys.argv[2]
        
    clean_job_data(input_file, output_file)
