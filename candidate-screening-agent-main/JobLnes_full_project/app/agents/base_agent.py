try:
    from google import genai
    from google.genai import types
except Exception as e:
    raise ImportError(
        "The package 'google-genai' is required but could not be imported. "
        "Install it in your virtual environment (pip install google-genai) "
        "or ensure no local module named 'google' is shadowing the package. "
        f"Original error: {e}"
    )
# Use compatibility shim for langchain imports
from .langchain_compat import PromptTemplate
import yaml
from pathlib import Path
import re
import json

class BaseAgent:
    def __init__(self, api_key: str, model: str = "gemini-2.5-pro"):
        if not api_key:
            raise ValueError("L'api_key ne peut pas être vide.")
        
        self.client = genai.Client(api_key=api_key)
        self.model = model
        self.prompts = self._load_prompts()

    def _load_prompts(self):
        # Construct the path to the prompt.yml file relative to this file
        prompt_path = Path(__file__).parent.parent / "definitions" / "prompt.yml"
        with open(prompt_path, 'r', encoding="utf-8") as f:
            return yaml.safe_load(f)

    def _parse_json_response(self, text: str) -> dict:
        """
        Extracts a JSON object from a string, cleaning up markdown fences.
        """
        text = re.sub(r"```json\n", "", text)
        text = re.sub(r"```", "", text)
        text = text.strip()

        try:
            return json.loads(text)
        except json.JSONDecodeError:
            try:
                start = text.find("{")
                end = text.rfind("}") + 1
                if start != -1 and end != 0:
                    json_text = text[start:end]
                    return json.loads(json_text)
                else:
                    return {"error": "No JSON object found in response", "raw_response": text}
            except json.JSONDecodeError:
                return {"error": "Failed to parse JSON from response", "raw_response": text}

    def ask(self, prompt: str) -> str:
        contents = [types.Content(role="user", parts=[types.Part.from_text(text=prompt)])]
        config = types.GenerateContentConfig()
        response = self.client.models.generate_content(model=self.model, contents=contents, config=config)
        return response.text or ""