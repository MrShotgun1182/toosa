# Toosa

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
