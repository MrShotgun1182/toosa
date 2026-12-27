# Toosa

## Local development with Docker

Install Docker Desktop or Docker Engine 25+ with Compose v2.20.2+ and BuildKit.
From the repository root run:

```sh
docker compose up --build --wait
docker compose logs -f
```

Open http://127.0.0.1:8000/ (set `TOOSA_PORT` in `.env` to change the host port).
The web service applies migrations before starting Django. It uses the project's
existing `db.sqlite3` on the host. Back it up before migrating valuable data.
The assets service copies Three.js and watches templates and CSS with Tailwind.
Edit files locally. Django reloads Python changes. Rebuild after dependency or
vendor script changes. No local Python or Node installation is required.

```sh
docker compose exec web python manage.py createsuperuser
docker compose exec web python manage.py check
docker compose exec web python manage.py test
docker compose run --rm assets npm run build
docker compose down
```

Stopping the stack preserves SQLite and generated static files. This setup uses
Django's development server and debug mode. Keep it local.

## Without Docker

Local development uses Python 3.12, Node.js 24 with npm, and SQLite.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend run build
python manage.py migrate
python manage.py runserver
```

Open http://127.0.0.1:8000/ and run `npm --prefix frontend run watch` in a second terminal while editing templates.

Verify with `python manage.py check`, `python manage.py test`, and `npm --prefix frontend run build`.

Defaults are for local development. For deployment set DJANGO_DEBUG=0, provide a unique DJANGO_SECRET_KEY and set DJANGO_ALLOWED_HOSTS to a comma-separated list of hostnames.

## Animation orders

After migrations, run `python manage.py createsuperuser` for the first administrator.
Customers submit requests at `/order/`. Open `/admin/home/animationorder/` to search and review them.
Staff need the view permission for AnimationOrder and the change permission to mark requests reviewed.

## Single-host deployment with Docker

For the isolated TLS proxy on port 8443, follow the [Docker nginx guide](deploy/nginx/README.md).

Use Docker Engine 25+ and Compose v2.24+ with BuildKit. From the repository root, create a private
environment file once (requires OpenSSL). Keep the key stable across upgrades.
Replace localhost with your public hostname when deploying. Separate multiple
hosts with commas and omit schemes and ports.

```sh
(umask 077; set -C; printf 'DJANGO_SECRET_KEY=%s\nDJANGO_ALLOWED_HOSTS=localhost\nTOOSA_PORT=8000\n' "$(openssl rand -hex 48)" > .env.production)
export COMPOSE_FILE=compose.production.yaml COMPOSE_ENV_FILES=.env.production
docker compose up --build --wait
docker compose ps
docker compose exec web python manage.py check
docker compose exec web python manage.py test
docker compose logs -f web
```

Repeat the export in new shells. Use a different TOOSA_PORT if development
is running. The app listens on the host at http://127.0.0.1:8000 by default.
For public access, terminate TLS at a reverse proxy on the same host, preserve
the Host header and configure Django's trusted proxy and secure cookie settings
for that proxy before accepting public traffic.

The image includes compiled Tailwind CSS, Three.js and Django admin assets.
WhiteNoise serves collected files. Gunicorn runs as an unprivileged user with
debug disabled. Rebuild after code changes. Startup applies migrations to
/data/db.sqlite3 in the toosa-production_database volume. This starts with an
empty database independent of the development database. Use one replica.
Back up the volume before upgrades. `docker compose down` preserves it.
Adding `-v` deletes the database.
