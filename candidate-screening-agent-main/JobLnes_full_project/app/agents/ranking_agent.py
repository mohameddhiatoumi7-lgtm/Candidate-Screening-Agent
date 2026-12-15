from typing import List, Dict
from app.core.config import GOOGLE_GENAI_API_KEY
import google.generativeai as genai


class RankingAgent:
    """Agent utilisant Gemini pour évaluer la correspondance entre CV et jobs
    avec explications qualitatives et scores.
    """

    def __init__(self):
        genai.configure(api_key=GOOGLE_GENAI_API_KEY)
        self.model = genai.GenerativeModel("models/gemini-2.5-pro")
        self.generation_config = {
            "temperature": 0.7,
            "top_p": 1,
            "top_k": 1,
            "max_output_tokens": 2048,
        }

    def _generate_once(self, prompt: str) -> str:
        """Génère du contenu en une seule tentative; lève RuntimeError si quota ou modèle indisponible."""
        try:
            response = self.model.generate_content(
                prompt,
                generation_config=self.generation_config,
            )
            return response.text
        except Exception as e:
            msg = str(e)
            if "ResourceExhausted" in msg or "quota" in msg.lower() or "exceed" in msg.lower():
                raise RuntimeError(f"Quota exceeded or model unavailable: {msg}")
            raise

    def analyze_match(self, cv_data: dict, job_data: dict) -> dict:
        """Évalue la correspondance entre un CV et une offre d'emploi.
        Retourne un score et une explication détaillée.
        """
        cv_skills = ", ".join(cv_data.get("skills", []))
        cv_experience = self._format_experience(cv_data.get("experience", []))
        cv_education = self._format_education(cv_data.get("education", []))
        cv_summary = cv_data.get("personal_info", {}).get("summary", "")

        job_title = job_data.get("title", "")
        job_description = job_data.get("description", "")
        requirements = job_data.get("requirements", [])
        if isinstance(requirements, list):
            job_requirements = "\n".join(f"- {req}" for req in requirements)
        else:
            job_requirements = str(requirements)

        job_skills = []
        if "technical_skills" in job_data:
            job_skills.extend(job_data["technical_skills"])
        if "soft_skills" in job_data:
            job_skills.extend(job_data["soft_skills"])
        if not job_skills and "skills" in job_data:
            job_skills = job_data["skills"]
        job_skills_text = ", ".join(job_skills)

        prompt = f"""Analyze the match between this candidate profile and job position:

CANDIDATE PROFILE:
Summary: {cv_summary}
Skills: {cv_skills}
Experience:
{cv_experience}
Education:
{cv_education}

JOB POSITION:
Title: {job_title}
Description: {job_description}
Required Skills: {job_skills_text}
Requirements:
{job_requirements}

Calculate a match score from 0.0 to 1.0 and explain why this candidate would be a good match.
Focus on:
1. Skills alignment (technical and soft skills)
2. Experience relevance to the position
3. Education fit with requirements
4. Overall potential and career alignment
5. Consider both direct matches and transferable skills

Format your response exactly like this example:
SCORE: 0.85
EXPLANATION: The candidate has 80% of required skills including key technologies. Their 3 years of relevant experience in similar roles shows they can handle the responsibilities. Master's degree exceeds educational requirements. Strong project portfolio demonstrates practical application.

Response:"""

        try:
            content = self._generate_once(prompt)
        except RuntimeError as e:
            return {"score": 0.0, "explanation": f"Analyse non réalisée (quota ou modèle indisponible): {str(e)}"}
        except Exception as e:
            return {"score": 0.0, "explanation": f"Erreur lors de l'analyse: {str(e)}"}

        try:
            score_line = [line for line in content.split('\n') if line.startswith('SCORE:')][0]
            explanation_line = [line for line in content.split('\n') if line.startswith('EXPLANATION:')][0]

            score = float(score_line.replace('SCORE:', '').strip())
            explanation = explanation_line.replace('EXPLANATION:', '').strip()

            return {"score": score, "explanation": explanation}
        except Exception as e:
            return {"score": 0.0, "explanation": f"Error analyzing match: {str(e)}"}

    def rank_candidates(self, job_data: dict, candidates: List[dict], top_n: int = 5) -> List[dict]:
        rankings = []
        for candidate in candidates:
            match = self.analyze_match(candidate, job_data)
            rankings.append({
                "cv_id": str(candidate.get("_id")),
                "name": candidate.get("personal_info", {}).get("name", "Unknown"),
                "similarity_score": match["score"],
                "match_explanation": match["explanation"],
                "candidate_details": candidate,
            })
        rankings.sort(key=lambda x: x["similarity_score"], reverse=True)
        return rankings[:top_n]

    def rank_jobs(self, cv_data: dict, jobs: List[dict], top_n: int = 5) -> List[dict]:
        rankings = []
        for job in jobs:
            match = self.analyze_match(cv_data, job)
            rankings.append({
                "job_id": str(job.get("_id")),
                "title": job.get("title", "Untitled Position"),
                "similarity_score": match["score"],
                "match_explanation": match["explanation"],
                "job_details": job,
            })
        rankings.sort(key=lambda x: x["similarity_score"], reverse=True)
        return rankings[:top_n]

    def _format_experience(self, experience: List[dict]) -> str:
        formatted = []
        for exp in experience:
            title = exp.get("title", "")
            company = exp.get("company", "")
            period = exp.get("period", "")
            location = exp.get("location", "")
            description = exp.get("description", "")
            technologies = ", ".join(exp.get("technologies", []))

            exp_text = [f"- {title}"]
            if company:
                exp_text.append(f" at {company}")
            if period:
                exp_text.append(f" ({period})")
            if location:
                exp_text.append(f" - {location}")
            exp_text.append(f"\n  Description: {description}")
            if technologies:
                exp_text.append(f"\n  Technologies: {technologies}")

            formatted.append("".join(exp_text))
        return "\n".join(formatted)

    def _format_education(self, education: List[dict]) -> str:
        formatted = []
        for edu in education:
            degree = edu.get("degree", "")
            institution = edu.get("institution", "")
            period = edu.get("period", "")
            location = edu.get("location", "")
            field = edu.get("field_of_study", "")

            edu_text = [f"- {degree}"]
            if field:
                edu_text.append(f" in {field}")
            if institution:
                edu_text.append(f" from {institution}")
            if period:
                edu_text.append(f" ({period})")
            if location:
                edu_text.append(f" - {location}")

            formatted.append("".join(edu_text))
        return "\n".join(formatted)