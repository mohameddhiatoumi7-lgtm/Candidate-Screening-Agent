from app.agents.base_agent import BaseAgent
import yaml
import os

def get_prompt(prompt_name):
    prompt_path = os.path.join(os.path.dirname(__file__), '../definitions/prompt.yml')
    with open(prompt_path, 'r', encoding='utf-8') as f:
        prompts = yaml.safe_load(f)
    return prompts[prompt_name]

class LearningPathAgent(BaseAgent):
    def recommend(self, gaps):
        prompt = get_prompt('learning_path_recommend')
        prompt_filled = prompt.format(gaps=gaps)
        # Ici, tu dois appeler ton LLM ou API avec prompt_filled et parser la réponse JSON
        # Exemple fictif:
        return [f"Formation recommandée pour : {gap}" for gap in gaps]