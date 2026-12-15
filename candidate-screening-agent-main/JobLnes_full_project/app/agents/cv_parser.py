from .base_agent import BaseAgent
import json

class CVParserAgent(BaseAgent):
    def parse_cv(self, cv_text: str) -> dict:
        """
        Analyse le CV et renvoie un JSON structuré avec :
        personal_info, summary, education, experience, skills, certifications, languages, projects
        """

        prompt_template = self.prompts['cv_parser']
        prompt = prompt_template.format(cv_text=cv_text)

        # Appel au LLM via self.ask
        response_text = self.ask(prompt)

        # Parser le JSON de manière robuste
        parsed_response = self._parse_json_response(response_text)
        
        return parsed_response