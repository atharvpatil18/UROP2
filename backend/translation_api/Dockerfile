FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/translation_api/ backend/translation_api/
COPY backend/core/ backend/core/

EXPOSE 8002

CMD ["python", "-m", "backend.translation_api.main"]
