FROM python:3.10-slim

WORKDIR /app

COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/admin_api/ backend/admin_api/

EXPOSE 8005

CMD ["python", "-m", "backend.admin_api.main"]
