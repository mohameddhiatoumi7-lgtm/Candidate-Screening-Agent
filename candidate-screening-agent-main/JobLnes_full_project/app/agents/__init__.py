# app/agents/__init__.py

from .base_agent import BaseAgent
from .career_path import CareerPathAgent
from .cover_letter import CoverLetterAgent
from .cv_embedding import CvEmbeddingAgent
from .cv_parser import CVParserAgent
# from .interview import InterviewAgent
from .job_embedding import JobEmbeddingAgent
from .job_parser import JobParserAgent

# This makes the agent classes available under the 'app.agents' namespace,
# which allows the factory to dynamically load them from the string name in the YAML file.
