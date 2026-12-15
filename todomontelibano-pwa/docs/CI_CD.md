# CI/CD del frontend (`web`)

El workflow está en `.github/workflows/ci-cd.yml`. La rama de producción es **`main`**. El sitio publicado es **https://chever.co** (Hostinger, carpeta pública del dominio).

`test` no despliega. Un push a `test` no ejecuta este workflow. El despliegue ocurre solo al llegar un push a `main`, o al lanzar el workflow a mano con la casilla **Desplegar a producción**.

## Qué hace

1. **CI** (pull request hacia `main`, push a `main`, o ejecución manual):
   - `npm ci` con caché del lockfile.
   - `npm run lint`.
   - `npm run build`, que ya incluye `tsc -b`, Vite, el prerender y `verify-prerender.mjs`.
2. Si cualquiera de esos pasos falla, el job de despliegue no arranca.
3. **CD** (solo `main`, o ejecución manual con deploy activado):
   - Vuelve a compilar con las variables de producción.
   - Sube `todomontelibano-pwa/dist/` por FTP.
   - Comprueba que `https://…/` responde 200 con la app y que `/build.txt` coincide con el commit.

No hay suite de tests unitarios en `package.json`. La verificación de build es el prerender (`postbuild`).

## Secretos (Settings → Secrets and variables → Actions)

| Nombre | Tipo | Uso |
|---|---|---|
| `FTP_SERVER` | Secret | Host FTP de Hostinger, sin `ftp://` |
| `FTP_USERNAME` | Secret | Usuario FTP |
| `FTP_PASSWORD` | Secret | Contraseña FTP |
| `VITE_IMGBB_API_KEY` | Secret | Clave de subida de imágenes. Si no está, el build sigue; las fotos por ImgBB no funcionan |

## Variables

| Nombre | Ejemplo | Uso |
|---|---|---|
| `FTP_SERVER_DIR` | `domains/chever.co/public_html/` | Carpeta remota. Debe terminar en `/`. Confírmala en hPanel antes del primer deploy |
| `FTP_PORT` | `21` | Opcional. Por defecto 21 |
| `FTP_PROTOCOL` | `ftp` | Opcional. `ftp` o `ftps` |
| `PRODUCTION_URL` | `https://chever.co` | URL del smoke check |
| `VITE_API_URL` | `https://missingdigitalback.onrender.com/api/v1` | API que queda embebida en el bundle |
| `VITE_SITE_URL` | `https://chever.co` | Canonical y sitemap |
| `VITE_TENANT_SLUG` | `conectando-empleo` | Opcional. Si falta, el código usa `conectando-empleo` |
| `VITE_OG_IMAGE` | URL HTTPS | Opcional |
| `VITE_MERCADOPAGO_PUBLIC_KEY` | Public key | Opcional. El checkout toma la public key del backend |

Crea también el environment **`production`** en GitHub y, si quieres un freno extra, exige un revisor antes de desplegar.

No pegues contraseñas en el YAML ni en el chat. Vite mete `VITE_*` en el JavaScript público: no pongas ahí secretos de servidor.

## Probarlo sin tocar producción

1. Abre un pull request hacia `main`. Solo corre CI. No hay FTP.
2. O en Actions → CI/CD → Run workflow, deja **desmarcada** la casilla de desplegar. También es solo CI.
3. Cuando CI esté verde y los secretos existan, merge a `main` (o Run workflow con la casilla marcada).

Si faltan secretos, el deploy se detiene **antes** de subir archivos.

El primer deploy real no borra el sitio (`dangerous-clean-slate` está en false). Los assets viejos con hash se quedan en el servidor; se pueden limpiar a mano cuando el sitio nuevo ya respondió.
