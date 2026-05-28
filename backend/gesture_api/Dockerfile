FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/gesture_api/ backend/gesture_api/
COPY backend/core/ backend/core/

EXPOSE 8001

CMD ["python", "-m", "backend.gesture_api.main"]
