FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/tts_api/ backend/tts_api/

EXPOSE 8003

CMD ["python", "-m", "backend.tts_api.main"]
