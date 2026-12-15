from .base_agent import BaseAgent
from .langchain_compat import PromptTemplate
import json

class CoverLetterAgent(BaseAgent):
    def generate_letter(self, cv_json: dict, job_json: dict) -> str:
        """
        Generate a professional, concise cover letter (body only, no metadata),
        based strictly on the candidate's CV and the target job description.
        """
        prompt_template = """
You are a professional HR assistant. Write a professional cover letter ONLY — do not include explanations or commentary.

Format the letter as follows:
1️⃣ At the top: the candidate’s full name, email, phone, and LinkedIn (if available).
2️⃣ Then, the actual cover letter body.
3️⃣ End with the candidate’s name again in the signature.

Use the following data:
Candidate CV (JSON):
{cv_json}

Job Offer (JSON):
{job_json}

⚠️ Do not invent information. If any field is missing (e.g., LinkedIn), skip it.
"""

        prompt = PromptTemplate(
            input_variables=["cv_json", "job_json"],
            template=prompt_template
        )

        formatted_prompt = prompt.format(
            cv_json=json.dumps(cv_json, ensure_ascii=False, indent=2),
            job_json=json.dumps(job_json, ensure_ascii=False, indent=2)
        )

        response = self.ask(formatted_prompt)
        return response.strip()
