FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/user_api/ backend/user_api/
COPY backend/core/ backend/core/

EXPOSE 8004

CMD ["python", "-m", "backend.user_api.main"]
