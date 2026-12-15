from app.agents.base_agent import BaseAgent
import yaml
import os

def get_prompt(prompt_name):
    prompt_path = os.path.join(os.path.dirname(__file__), '../definitions/prompt.yml')
    with open(prompt_path, 'r', encoding='utf-8') as f:
        prompts = yaml.safe_load(f)
    return prompts[prompt_name]

class MotivationAgent(BaseAgent):
    def generate(self, parsed_cv, aspirations):
        prompt = get_prompt('motivation_generate')
        prompt_filled = prompt.format(cv_json=parsed_cv, aspirations=aspirations)
        # Ici, tu dois appeler ton LLM ou API avec prompt_filled et parser la réponse string
        # Exemple avec la méthode ask() de la classe de base
        return self.ask(prompt_filled)