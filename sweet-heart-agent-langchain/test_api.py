import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

api_key = os.environ.get("LLM_API_KEY")
base_url = os.environ.get("LLM_BASE_URL")
model = os.environ.get("LLM_MODEL")

print("LLM Configuration:")
print("- API Key exists:", bool(api_key))
print("- Base URL:", base_url)
print("- Model:", model)

try:
    print("\n--- Testing GreenNode MAAS Endpoint ---")
    client = OpenAI(
        api_key=api_key,
        base_url=base_url
    )
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": "Hi!"}]
    )
    print("Success:", response.choices[0].message.content)
except Exception as e:
    print("Failed:", type(e), e)
