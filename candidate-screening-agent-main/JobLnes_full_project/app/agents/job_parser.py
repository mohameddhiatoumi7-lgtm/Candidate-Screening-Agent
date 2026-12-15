from .base_agent import BaseAgent
import json
from typing import List, Dict, Union


class JobParserAgent(BaseAgent):
    def parse_job(self, job_text: str) -> Dict[str, Union[str, List[str]]]:
        """
        Analyse un texte de description de job et renvoie un JSON structuré avec :
        title, company, location, employment_type, experience_required, education_required,
        skills_required, responsibilities, benefits, description, domain
        """
        prompt_template = self.prompts['job_parser']
        prompt = prompt_template.format(job_text=job_text)

        response_text = self.ask(prompt)
        parsed_job = self._parse_json_response(response_text)

        if "error" in parsed_job:
            # If parsing fails, return the error
            return parsed_job

        # Assurer la présence de tous les champs même si LLM ne les fournit pas
        defaults = {
            "title": "",
            "company": "",
            "location": "",
            "employment_type": "",
            "experience_required": "",
            "education_required": "",
            "skills_required": [],
            "responsibilities": [],
            "benefits": [],
            "description": job_text,
            "domain": "Unknown"
        }

        for key, default in defaults.items():
            if key not in parsed_job or parsed_job[key] is None:
                parsed_job[key] = default
            # Transformer les champs censés être des listes
            if key in ["skills_required", "responsibilities", "benefits"] and not isinstance(parsed_job[key], list):
                parsed_job[key] = [parsed_job[key]]

        return parsed_job

    def parse_jobs_from_file_content(self, jobs: List[Dict]) -> List[Dict]:
        """
        Parse une liste de jobs depuis une liste de dictionnaires JSON et retourne une liste de jobs structurés
        """
        parsed_jobs = []
        for job in jobs:
            description = job.get("description", "")
            parsed_job = self.parse_job(description)

            # Compléter les informations manquantes avec celles du fichier original
            parsed_job["title"] = parsed_job.get("title") or job.get("title", "")
            parsed_job["company"] = parsed_job.get("company") or job.get("companyName", "")
            parsed_job["location"] = parsed_job.get("location") or job.get("location", "")
            parsed_job["domain"] = parsed_job.get("domain") or job.get("sector", "Unknown")
            parsed_job["employment_type"] = parsed_job.get("employment_type") or job.get("contractType", "")
            parsed_job["experience_required"] = parsed_job.get("experience_required") or job.get("experienceLevel", "")
            parsed_job["description"] = parsed_job.get("description") or description
            parsed_job["benefits"] = parsed_job.get("benefits") or job.get("benefits", [])

            # Assurer que les champs de type liste sont bien des listes
            for list_field in ["skills_required", "responsibilities", "benefits"]:
                if list_field in parsed_job and not isinstance(parsed_job[list_field], list):
                    parsed_job[list_field] = [parsed_job[list_field]]

            parsed_jobs.append(parsed_job)

        return parsed_jobs

    def parse_jobs_from_file(self, file_path: str) -> List[Dict]:
        """
        Parse une liste de jobs depuis un fichier JSON
        """
        with open(file_path, "r", encoding="utf-8") as f:
            jobs = json.load(f)

        if not isinstance(jobs, list):
            raise ValueError("Le fichier JSON doit contenir une liste de jobs.")

        return self.parse_jobs_from_file_content(jobs)