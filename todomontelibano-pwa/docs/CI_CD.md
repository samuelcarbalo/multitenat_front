# CI del frontend (`web`)

El workflow está en `.github/workflows/ci-cd.yml`. Corre en pull requests y en pushes a **`test`** y **`main`**.

Hoy GitHub no sube el sitio. El job de FTP está desacoplado: no arranca y no pide secretos mientras la variable `FTP_DEPLOY` no sea `true`.

## Qué hace la CI

En `todomontelibano-pwa`, con Node.js 22:

- `npm ci`
- `npm run lint`
- `npx tsc -b` (TypeScript)
- `npm run build` (`tsc -b`, Vite, prerender y `verify-prerender.mjs`)

El build de CI usa una API de relleno (`https://example.invalid/api/v1`). Ese artefacto no se publica.

No hay suite de tests unitarios en `package.json`.

## Activar la subida automática a producción

Cuando quieras que un push a `main` publique https://chever.co, crea estos valores en Settings → Secrets and variables → Actions (repositorio o environment `production`):

| Nombre | Tipo | Valor |
|---|---|---|
| `FTP_DEPLOY` | Variable | `true`. Es el interruptor. Sin ella el deploy no corre |
| `FTP_SERVER` | Secret | Host FTP de Hostinger, sin `ftp://` |
| `FTP_USERNAME` | Secret | Usuario FTP |
| `FTP_PASSWORD` | Secret | Contraseña FTP |
| `FTP_SERVER_DIR` | Variable | Carpeta remota, por ejemplo `domains/chever.co/public_html/`. Debe terminar en `/` |
| `VITE_API_URL` | Variable | `https://missingdigitalback.onrender.com/api/v1` |
| `VITE_SITE_URL` | Variable | `https://chever.co` |
| `PRODUCTION_URL` | Variable | `https://chever.co` |

Opcionales: `FTP_PORT` (`21`), `FTP_PROTOCOL` (`ftp` o `ftps`), `VITE_TENANT_SLUG`, `VITE_OG_IMAGE`, `VITE_MERCADOPAGO_PUBLIC_KEY`, y el secreto `VITE_IMGBB_API_KEY`.

El environment `production` no debe exigir revisores si el merge a `main` tiene que subir solo. En «Deployment branches» incluye `main`.

Con `FTP_DEPLOY=true`, el deploy corre al hacer push a `main`, o con Actions → Run workflow y la casilla de desplegar marcada. Vuelve a compilar con las variables reales, sube `todomontelibano-pwa/dist/` y comprueba que el sitio responde 200 y que `/build.txt` coincide con el commit. No borra el sitio (`dangerous-clean-slate` está en false).

No pegues contraseñas en el YAML. Vite mete `VITE_*` en el JavaScript público: no pongas ahí secretos de servidor.
