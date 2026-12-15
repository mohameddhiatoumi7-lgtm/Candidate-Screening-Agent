# app/orchestrator/factory.py

import yaml
import os
from typing import Any

# Import all agent classes from the app.agents module
from app.agents import *
from app.core.config import GOOGLE_GENAI_API_KEY
from app.schemas.agent_schema import AgentConfig

class AgentFactory:
    """
    A factory for creating and managing agents from YAML definitions.
    """
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(AgentFactory, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        
        base_dir = os.path.dirname(os.path.abspath(__file__))
        definitions_dir = os.path.join(os.path.dirname(base_dir), 'definitions')

        with open(os.path.join(definitions_dir, 'agents.yml'), 'r') as f:
            self.agent_configs = yaml.safe_load(f)
            
        self.agents_cache = {}
        self._initialized = True

    def get_agent(self, agent_name: str) -> Any:
        """
        Instantiates and returns an agent based on the YAML configuration.
        Caches agent instances to avoid re-creating them.
        """
        if agent_name in self.agents_cache:
            return self.agents_cache[agent_name]

        agent_info = self.agent_configs.get(agent_name)
        if not agent_info:
            raise ValueError(f"Agent '{agent_name}' not found in agents.yml")

        try:
            agent_class_name = agent_info['class']
            agent_class = getattr(agents, agent_class_name)
            
            # Create AgentConfig from the 'config' block in YAML
            agent_hyperparams = agent_info.get('config', {})
            agent_config = AgentConfig(**agent_hyperparams)

            # Check for API key
            if not GOOGLE_GENAI_API_KEY:
                raise ValueError("GOOGLE_GENAI_API_KEY is not set in the environment.")

            # Instantiate the agent with the API key and the config object
            agent_instance = agent_class(api_key=GOOGLE_GENAI_API_KEY, config=agent_config)
            
            self.agents_cache[agent_name] = agent_instance
            return agent_instance
            
        except (AttributeError, KeyError, TypeError) as e:
            raise ValueError(f"Could not create agent '{agent_name}'. Check configuration and class availability. Error: {e}")

# Create a singleton instance of the factory for the app to use
agent_factory = AgentFactory()