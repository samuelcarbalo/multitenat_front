# Chéver

Aplicación web de Chéver (https://chever.co): deportes, empleos, eventos, bienes raíces y tienda para Córdoba. React 19, Vite 7, TypeScript y Tailwind 4. Se instala como PWA.

## Qué ve quien entra

Sin cuenta se recorren la portada, los torneos, las vacantes, los eventos, los inmuebles y el catálogo. El carrito se puede armar; postularse, escribir, pagar o publicar pide iniciar sesión.

| Módulo | Ruta | Qué permite |
| --- | --- | --- |
| Inicio | `/` | Carrusel y acceso a los cinco servicios |
| Deportes | `/deportes` | Torneos, calendario, tabla, equipos y partido |
| Empleos | `/empleos` | Vacantes, detalle y postulación |
| Eventos | `/eventos` | Agenda y ficha del evento |
| Bienes raíces | `/bienes-raices` | Avisos, mapa y contacto |
| Tienda | `/tienda` | Catálogo, carrito, pago y pedidos |
| Créditos | `/creditos` | Paquetes y pago con Mercado Pago |
| Cuenta | `/login`, `/register`, `/profile` | Ingreso, registro y perfil |
| Mensajes | `/messages` | Chat en vivo |
| Panel | `/dashboard` | Resumen y accesos para publicar |

Las rutas viejas en inglés (`/jobs`, `/sports`, `/real-estate`) redirigen a las de arriba.

## Así se ve

Capturas de [chever.co](https://chever.co).

<p>
<img src="docs/capturas/inicio.jpg" alt="Portada de Chéver, carrusel de deportes" width="280">
<img src="docs/capturas/servicios.jpg" alt="Tarjetas de los cinco servicios" width="280">
<img src="docs/capturas/torneos.jpg" alt="Listado de torneos" width="280">
<img src="docs/capturas/empleos.jpg" alt="Portal de empleos" width="280">
<img src="docs/capturas/eventos.jpg" alt="Agenda de eventos" width="280">
<img src="docs/capturas/inmuebles.jpg" alt="Aviso de bienes raíces" width="280">
<img src="docs/capturas/tienda.jpg" alt="Catálogo de la tienda" width="280">
<img src="docs/capturas/creditos.jpg" alt="Paquetes de créditos" width="280">
<img src="docs/capturas/registro.jpg" alt="Registro con mil créditos de regalo" width="280">
</p>

Persona y empresa reciben **1.000 créditos** al registrarse. Publicar una vacante, un inmueble o un evento cuesta 5. Un producto de la tienda cuesta 10. El mes de tienda ilimitada cuesta 250 y el mes de administración deportiva, 200. Los paquetes van de Básico (20 créditos, $20.000) a Diamante (450 créditos, $350.000). El checkout muestra la comisión de Mercado Pago antes de pagar.

## Arranque

```bash
cd todomontelibano-pwa
npm install
npm run dev
```

http://localhost:3000

```bash
npm run build    # TypeScript, Vite, prerender y sitemap
npm run lint
npm run preview
```

## Variables (`.env`)

`.env` no se sube al repositorio.

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_TENANT_SLUG=conectando-empleo
VITE_SITE_URL=https://chever.co
VITE_MERCADOPAGO_PUBLIC_KEY=APP_USR-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | API Django |
| `VITE_TENANT_SLUG` | Organización que viaja en `X-Tenant` |
| `VITE_SITE_URL` | URL canónica, SEO y sitemap |
| `VITE_MERCADOPAGO_PUBLIC_KEY` | Llave pública de Mercado Pago |

## Publicación

Lint y build corren en el pull request hacia `main`. El sitio se sube a Hostinger solo con un push a `main`, o al lanzar el workflow a mano con la casilla de despliegue. Secretos y comprobación: [docs/CI_CD.md](docs/CI_CD.md).

Presentación de funcionalidades para el cliente: [docs/PRESENTACION_CLIENTE.md](docs/PRESENTACION_CLIENTE.md).
