from .base_agent import BaseAgent
import json

class CareerPathAgent(BaseAgent):
    def generate_career_path(self, cv_json: dict, difficulty: str = "moyen") -> dict:
        """
        Analyze a candidate's CV and generate personalized career path suggestions
        based on skills, experience, and education.
        """
        # Charger les groupes de difficulté depuis les prompts
        difficulty_groups = self.prompts.get("career_path_difficulty_groups", [])
        # Sélectionner le groupe selon le paramètre difficulty
        selected_group = next((g for g in difficulty_groups if g["name"] == difficulty), difficulty_groups[1] if len(difficulty_groups) > 1 else None)
        top_p = selected_group["top_p"] if selected_group else 0.5

        prompt_template = self.prompts['career_path']
        prompt = prompt_template.format(cv_json=json.dumps(cv_json, indent=2))

        response_text = self.ask(prompt, top_p=top_p)
        parsed_response = self._parse_json_response(response_text)

        # Template JSON empty structure
        career_paths_template = {
            "career_paths": [
                {
                    "horizon": "short-term (2 years)",
                    "target_role": "",
                    "description": "",
                    "skills_to_develop": [],
                    "recommended_training": [],
                    "sector": "",
                    "career_growth": ""
                },
                {
                    "horizon": "medium-term (5 years)",
                    "target_role": "",
                    "description": "",
                    "skills_to_develop": [],
                    "recommended_training": [],
                    "sector": "",
                    "career_growth": ""
                },
                {
                    "horizon": "long-term (10 years)",
                    "target_role": "",
                    "description": "",
                    "skills_to_develop": [],
                    "recommended_training": [],
                    "sector": "",
                    "career_growth": ""
                }
            ]
        }

        if "error" in parsed_response:
            # If parsing fails, return the error and the empty template
            parsed_response["career_paths"] = career_paths_template["career_paths"]
            return parsed_response

        # Update template with AI-provided values
        # Ensure career_paths exists and is a list
        ai_paths = parsed_response.get("career_paths", [])
        if isinstance(ai_paths, list):
            for i, path in enumerate(ai_paths):
                if i < len(career_paths_template["career_paths"]):
                    # Ensure path is a dictionary
                    if isinstance(path, dict):
                        career_paths_template["career_paths"][i].update({
                            "target_role": path.get("target_role", ""),
                            "description": path.get("description", ""),
                            "skills_to_develop": path.get("skills_to_develop", []),
                            "recommended_training": path.get("recommended_training", []),
                            "sector": path.get("sector", ""),
                            "career_growth": path.get("career_growth", "")
                        })

        return career_paths_template