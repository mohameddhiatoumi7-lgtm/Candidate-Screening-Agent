import json
import re
from typing import Dict, Any
import yaml
from pathlib import Path
from app.agents.base_agent import BaseAgent
from app.core.config import GOOGLE_GENAI_API_KEY
from bson import ObjectId

def clean_mongo_ids(data):
    if isinstance(data, dict):
        return {k: clean_mongo_ids(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [clean_mongo_ids(i) for i in data]
    elif isinstance(data, ObjectId):
        return str(data)
    else:
        return data

class CvEmbeddingAgent(BaseAgent):
    """
    Agent chargé de transformer un CV JSON en un corpus de texte
    nettoyé et structuré, prêt pour l'embedding.
    """
    def __init__(self, model_name: str = "gemini-2.5-pro"):
        """
        Initialise l'agent avec la clé API et le modèle spécifié.
        """
        if not GOOGLE_GENAI_API_KEY:
            raise ValueError("La clé API GOOGLE_GENAI_API_KEY est manquante.")
        super().__init__(api_key=GOOGLE_GENAI_API_KEY, model=model_name)
        
        # Charger les prompts depuis le fichier YAML
        prompt_file = Path(__file__).parent.parent / "definitions" / "prompt.yml"
        with open(prompt_file, 'r', encoding='utf-8') as f:
            self.prompts = yaml.safe_load(f)
        self.prompt_template = self.prompts['cv_embedding']


    def process_cv_json(self, cv_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Orchestre le traitement d'un CV JSON.

        Args:
            cv_data (Dict[str, Any]): Le contenu du CV parsé au format JSON.

        Returns:
            Dict[str, Any]: Un dictionnaire contenant les données extraites
                            et le corpus prêt pour l'embedding.
        """
        
        data_sample = clean_mongo_ids(cv_data.copy())
        # Tronquer les champs potentiellement longs pour l'exemple dans le prompt
        if 'experience' in data_sample:
            exp_str = json.dumps(data_sample['experience'])
            if len(exp_str) > 500:
                data_sample['experience'] = exp_str[:500] + "..."

        prompt = self.prompt_template.format(
            data_sample=json.dumps(data_sample, ensure_ascii=False),
            data=json.dumps(clean_mongo_ids(cv_data), ensure_ascii=False, indent=2)
        )
        
        raw_response = ""
        try:
            raw_response = self.ask(prompt)
            # Essayer de trouver un bloc de code JSON démarqué
            json_match = re.search(r'```json\s*(\{.*\})\s*```', raw_response, re.DOTALL)
            if not json_match:
                # Sinon, chercher le premier objet JSON global
                json_match = re.search(r'\{.*\}', raw_response, re.DOTALL)

            if not json_match:
                raise json.JSONDecodeError("Aucun objet JSON trouvé dans la réponse du LLM.", raw_response, 0)
            
            # Extraire le contenu JSON (groupe 1 si démarqué, sinon le match complet)
            json_content = json_match.group(1) if len(json_match.groups()) > 0 else json_match.group(0)
            return json.loads(json_content)

        except json.JSONDecodeError as e:
            print(f"Erreur de décaodage JSON: {e}\nRéponse brute reçue:\n{raw_response}")
            return {
                "error": "JSON_DECODE_ERROR",
                "message": "Failed to parse LLM response as JSON.",
                "raw_response": raw_response
            }
        except Exception as e:
            print(f"Erreur inattendue pendant le traitement du CV: {e}")
            return {
                "error": "PROCESSING_ERROR",
                "message": str(e),
                "raw_response": raw_response
            }

    def get_cv_embedding(self, cv_json):
        try:
            if not cv_json or not isinstance(cv_json, dict):
                return None, "Le CV fourni est vide ou mal formé."
            corpus = self.process_cv_json(cv_json)
            if not corpus:
                return None, "Le corpus du CV est vide ou mal formé."
            embedding = self.embed_text(corpus)
            if embedding is None:
                return None, "Embedding du CV introuvable."
            return embedding, None
        except Exception as e:
            if "404" in str(e) or "NOT_FOUND" in str(e):
                return None, f"Modèle d'embedding non trouvé ou non supporté : {self.model_name}"
            return None, f"Erreur inattendue lors de l'embedding du CV : {str(e)}"