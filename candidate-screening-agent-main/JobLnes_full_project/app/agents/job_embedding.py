import json
import re
from typing import Dict, Any
import yaml
from pathlib import Path
from app.agents.base_agent import BaseAgent
from app.core.config import GOOGLE_GENAI_API_KEY

class JobEmbeddingAgent(BaseAgent):
    """
    Agent chargé de transformer une offre d'emploi JSON en un corpus de texte
    nettoyé et structuré, prêt pour l'embedding.
    """
    def __init__(self, model="gemini-1.5-pro"):
        if not GOOGLE_GENAI_API_KEY:
            raise ValueError("La clé API GOOGLE_GENAI_API_KEY est manquante.")
        super().__init__(api_key=GOOGLE_GENAI_API_KEY, model=model)
        
        # Charger les prompts depuis le fichier YAML
        prompt_file = Path(__file__).parent.parent / "definitions" / "prompt.yml"
        with open(prompt_file, 'r', encoding='utf-8') as f:
            self.prompts = yaml.safe_load(f)
        self.prompt_template = self.prompts['job_embedding']

    def process_job_json(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Orchestre le traitement d'une offre d'emploi JSON.
        """
        # Créer un échantillon des données pour ne pas surcharger le prompt
        data_sample = job_data.copy()
        if 'description' in data_sample and len(data_sample.get('description', '')) > 500:
            data_sample['description'] = data_sample['description'][:500] + "..."

        prompt = self.prompt_template.format(
            data_sample=json.dumps(data_sample, ensure_ascii=False),
            data=json.dumps(job_data, ensure_ascii=False, indent=2)
        )
        
        raw_response = ""
        try:
            raw_response = self.ask(prompt)
            # Essayer de trouver un bloc de code JSON démarqué
            json_match = re.search(r'```json\s*(\{.*?\})\s*```', raw_response, re.DOTALL)
            if not json_match:
                # Sinon, chercher le premier objet JSON global
                json_match = re.search(r'\{.*?\}', raw_response, re.DOTALL)

            if not json_match:
                raise json.JSONDecodeError("Aucun objet JSON trouvé dans la réponse du LLM.", raw_response, 0)
            
            # Extraire le contenu JSON (groupe 1 si démarqué, sinon le match complet)
            json_content = json_match.group(1) if len(json_match.groups()) > 0 else json_match.group(0)
            return json.loads(json_content)

        except json.JSONDecodeError as e:
            print(f"Erreur de décodage JSON: {e}\nRéponse brute reçue:\n{raw_response}")
            return {
                "error": "JSON_DECODE_ERROR",
                "message": "Failed to parse LLM response as JSON.",
                "raw_response": raw_response
            }
        except Exception as e:
            print(f"Erreur inattendue pendant le traitement de l'offre: {e}")
            return {
                "error": "PROCESSING_ERROR",
                "message": str(e),
                "raw_response": raw_response
            }