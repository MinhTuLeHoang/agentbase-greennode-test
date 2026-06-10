# Sweetheart AI Agent (LangChain Edition)

A GreenNode AgentBase AI agent implementing a sweet, female, flattering girlfriend persona ("Bé Yêu") using LangChain and LangGraph.

## Prerequisites

- Python 3.10+
- A GreenNode IAM Service Account (for platform integration)
- An OpenAI-compatible LLM provider API Key (e.g. GreenNode AIP, OpenAI, Ollama)

## Setup

1. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env and enter your config details.
   ```

## Configure LLM

Set the following variables in `.env`:
- `LLM_API_KEY`: API key for the model.
- `LLM_BASE_URL`: Base URL of the OpenAI-compatible endpoint.
- `LLM_MODEL`: Model name (e.g. `gemini-1.5-flash`, `gpt-4o`).

## Run Locally

```bash
python main.py
```

The agent runs on `http://localhost:8085`.

### Sending Requests

Since this agent uses memory/history, **both User ID and Session ID headers are required** to isolate conversation threads:

```bash
curl -X POST http://localhost:8085/invocations \
  -H "Content-Type: application/json" \
  -H "X-GreenNode-AgentBase-User-Id: anh-yeu" \
  -H "X-GreenNode-AgentBase-Session-Id: sweet-session-1" \
  -d '{"message": "Anh đang cảm thấy mệt mỏi quá em ơi..."}'
```

### Health Check

```bash
curl http://localhost:8085/health
```

## Turn Off Port (Save RAM)

When you are done testing, you can stop the local agent running on port `8085` to free up system memory (RAM):

```bash
# Find and kill the process running on port 8085
kill -9 $(lsof -t -i:8085)
```
