from app.agents.base_agent import BaseAgent
import yaml
import os

def get_prompt(prompt_name):
    prompt_path = os.path.join(os.path.dirname(__file__), '../definitions/prompt.yml')
    with open(prompt_path, 'r', encoding='utf-8') as f:
        prompts = yaml.safe_load(f)
    return prompts[prompt_name]

class MarketTrendsAgent(BaseAgent):
    def analyze(self, aspirations):
        prompt = get_prompt('market_trends_analyze')
        prompt_filled = prompt.format(aspirations=aspirations)
        # Ici, tu dois appeler ton LLM ou API avec prompt_filled et parser la réponse JSON
        # Exemple fictif:
        return {"skills": ["Python", "Cloud"], "roles": ["Data Scientist", "Cloud Engineer"]}