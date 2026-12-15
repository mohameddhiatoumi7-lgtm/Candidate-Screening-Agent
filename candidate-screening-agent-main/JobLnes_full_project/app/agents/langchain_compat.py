"""Compatibility shim for PromptTemplate.

We only expose PromptTemplate here. Agents in this project format the
prompt with PromptTemplate and send text directly to the underlying LLM
client (via BaseAgent.ask), so we avoid relying on LLMChain or other
langchain runnables which vary across versions.
"""
from typing import Optional, Type
import importlib

def _find_attr(attr_name: str, modules: list[str]):
    for mod_name in modules:
        try:
            mod = importlib.import_module(mod_name)
        except Exception:
            continue
        if hasattr(mod, attr_name):
            return getattr(mod, attr_name)
    return None


# Candidate module paths to search for PromptTemplate
_prompt_modules = [
    "langchain_core.prompts",
    "langchain.prompts",
    "langchain.prompts.prompt",
    "langchain.prompts.prompt_template",
    "langchain",  # some versions expose symbols at top-level
]

PromptTemplate: Optional[Type] = _find_attr("PromptTemplate", _prompt_modules)

if PromptTemplate is None:
    raise ImportError(
        "Could not locate PromptTemplate in the installed 'langchain' package. "
        "Install a compatible langchain release (for example: pip install 'langchain==1.0.0') "
        "or update the agents to avoid PromptTemplate."
    )

__all__ = ["PromptTemplate"]