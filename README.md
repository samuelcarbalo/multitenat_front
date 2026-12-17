# Chéver — frontend

Chéver es la plataforma comunitaria de Córdoba. En [chever.co](https://chever.co) una persona consulta torneos, empleo, eventos, inmuebles y la tienda local. Funciona en el navegador y se puede instalar en el celular.

La interfaz vive en `todomontelibano-pwa/`. Ese nombre de carpeta es el del proyecto; el producto se llama **Chéver**.

## Qué hace la app

Cinco vitrinas, una sola cuenta:

- **Deportes.** Torneos de fútbol, softbol, baloncesto y voleibol, con calendario, tabla, planteles y marcador.
- **Empleos.** Vacantes, postulaciones y conversación con la empresa.
- **Eventos.** Ferias, conciertos y activaciones.
- **Bienes raíces.** Venta y arriendo, con fotos, mapa y contacto.
- **Tienda.** Catálogo, carrito y pago con Mercado Pago.

Al registrarse, como persona o como empresa, la cuenta recibe 1.000 créditos. Publicar consume créditos; si faltan, se compran en paquetes. El saldo se ve en la barra, junto al icono de regalo. También hay mensajes en vivo, notificaciones, modo claro/oscuro y un panel según el tipo de cuenta.

La guía para presentar esto al cliente está en [todomontelibano-pwa/docs/PRESENTACION_CLIENTE.md](todomontelibano-pwa/docs/PRESENTACION_CLIENTE.md).

## Arranque local

```bash
cd todomontelibano-pwa
npm install
npm run dev
```

Queda en http://localhost:3000. La API se configura con `VITE_API_URL` en `.env`.

## Publicación

`test` es la rama de trabajo. `main` es producción y se publica en https://chever.co por el workflow de GitHub Actions. El detalle de secretos y del despliegue está en [todomontelibano-pwa/docs/CI_CD.md](todomontelibano-pwa/docs/CI_CD.md).
