from app.agents.base_agent import BaseAgent
import yaml
import os

def get_prompt(prompt_name):
    prompt_path = os.path.join(os.path.dirname(__file__), '../definitions/prompt.yml')
    with open(prompt_path, 'r', encoding='utf-8') as f:
        prompts = yaml.safe_load(f)
    return prompts[prompt_name]

class CareerBoosterAgent(BaseAgent):
    def gap_analysis(self, cv_json, aspirations, market_info):
        prompt = get_prompt('career_booster_gap_analysis')
        prompt_filled = prompt.format(cv_json=cv_json, aspirations=aspirations, market_info=market_info)
        # Ici, tu dois appeler ton LLM ou API avec prompt_filled et parser la réponse JSON
        # Exemple fictif:
        return ["Python", "Leadership", "Certification PMP"]

    def generate_plan(self, cv_json, aspirations, market_info, gaps):
        prompt = get_prompt('career_booster_plan')
        prompt_filled = prompt.format(cv_json=cv_json, aspirations=aspirations, market_info=market_info, gaps=gaps)
        # Ici, tu dois appeler ton LLM ou API avec prompt_filled et parser la réponse JSON
        # Exemple fictif:
        return {
            "skills_to_develop": ["Python", "Leadership"],
            "recommended_training": ["Formation Python avancée"],
            "experiences_to_acquire": ["Gestion de projet"],
            "networking_advice": "Participe à des meetups tech.",
            "motivational_message": "Tu es sur la bonne voie !"
        }