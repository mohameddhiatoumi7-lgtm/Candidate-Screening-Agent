# from .base_agent import BaseAgent
# from .langchain_compat import PromptTemplate
# import json

# class InterviewAgent(BaseAgent):
#     def generate_questions(self, cv_json, job_json) -> dict:
#         prompt_template = self.prompts['interview']
#         prompt = PromptTemplate(
#             input_variables=["cv_json", "job_json"],
#             template=prompt_template
#         )

#         formatted = prompt.format(cv_json=cv_json, job_json=job_json)
#         response_text = self.ask(formatted)

#         parsed_response = self._parse_json_response(response_text)
#         return parsed_response
