
from pydantic import BaseModel, Field
from typing import Any, Dict

class Feedback(BaseModel):
    """
    Schema for storing feedback data.
    """
    original_input: Dict[str, Any] = Field(..., description="The original input given to the agent (e.g., {'cv_text': '...'})")
    agent_output: Dict[str, Any] = Field(..., description="The original JSON output from the agent")
    corrected_output: Dict[str, Any] = Field(..., description="The user-corrected JSON output")
    agent_name: str = Field(..., description="Name of the agent that produced the output (e.g., 'cv_parser')")

