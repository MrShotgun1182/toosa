# Dedicated Toosa HTTPS origin

Use this variant instead of the standalone production commands above.
It requires Compose v2.24.4+ and uses the same production database volume.
The overlay removes the web port mapping. Only nginx publishes a port.
It uses the project network and leaves the host's ports 80 and 443 alone.

Keep the existing production secret. Set these entries in the private
`.env.production` file, replacing any duplicate entries.

```dotenv
DJANGO_ALLOWED_HOSTS=toosamedia.com,www.toosamedia.com
TOOSA_TLS_DIR=/etc/toosa/tls
TOOSA_ORIGIN_IP=127.0.0.1
TOOSA_HTTPS_PORT=8443
```

Provision a trusted certificate for both names using DNS-01. Install
`fullchain.pem` and `privkey.pem` as real files in the dedicated directory
outside the checkout. Restrict key access to root. Do not mount another
site's certificate store. Check that the selected port is free.

Run from the repository root in each deployment shell. Always include both
files for this variant, including during updates and maintenance.

```sh
export COMPOSE_FILE=compose.production.yaml:compose.nginx.yaml
export COMPOSE_ENV_FILES=.env.production
docker compose config --quiet
docker compose up -d --build --wait
docker compose exec nginx nginx -t
docker compose ps
for host in toosamedia.com www.toosamedia.com; do
  curl --noproxy '*' --connect-to "$host:443:127.0.0.1:8443" -fsS "https://$host/" -o /dev/null
done
```

The default bind is local only. Before publishing, confirm the CDN supports
HTTPS to a custom origin port. Restrict inbound TCP 8443 to the CDN's
verified source ranges using a Docker-aware firewall or provider firewall.
Set TOOSA_ORIGIN_IP to the server's reachable interface address and run
`docker compose up -d --no-deps nginx`. Repeat the checks using that address
from an allowed source. Configure the CDN to preserve Host and SNI for
each hostname, verify origin TLS strictly and redirect public HTTP to HTTPS.
Bypass CDN caching for admin, orders, sessions and non-GET requests.
Verify both public names before considering the deployment complete.

After each certificate renewal replace both files in the mounted directory
and run the following in the deployment shell as a renewal hook.

```sh
docker compose exec -T nginx nginx -t && docker compose exec -T nginx nginx -s reload
```
