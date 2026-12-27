"""HTTPS-only origin. Only the project proxy can reach Gunicorn externally."""
from .production import *

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# TLS terminates at nginx. Keep the container's local HTTP health check working.
SECURE_SSL_REDIRECT = False
