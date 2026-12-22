FROM node:24-slim AS assets
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN --mount=type=secret,id=ca_bundle \
    if [ -f /run/secrets/ca_bundle ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca_bundle; fi && \
    npm ci --no-audit --no-fund
COPY frontend/vendor.mjs ./
COPY frontend/src ./src
COPY templates /app/templates
COPY apps /app/apps
RUN npm run build
CMD ["npm", "run", "watch"]

FROM python:3.12-slim AS web
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt ./
RUN --mount=type=secret,id=ca_bundle \
    if [ -f /run/secrets/ca_bundle ]; then export PIP_CERT=/run/secrets/ca_bundle; fi && \
    pip install --no-cache-dir -r requirements.txt
COPY manage.py ./
COPY apps ./apps
COPY core ./core
COPY templates ./templates
COPY static ./static
COPY --from=assets /app/static/ ./static/
EXPOSE 8000
CMD ["sh", "-c", "python manage.py migrate --noinput && exec python manage.py runserver 0.0.0.0:8000"]
