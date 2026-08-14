# Lavadero Los Aromos — sitio web

## Archivos
- `index.html` — estructura y contenido
- `style.css` — estilos (colores centralizados en `:root` al inicio del archivo)
- `script.js` — menú mobile, scroll suave, selector paso a paso → WhatsApp, comparador antes/después
- `serve.ps1` — servidor local mínimo para previsualizar el sitio (`powershell -ExecutionPolicy Bypass -File serve.ps1`, abre en `http://localhost:8090`)
- `assets/img/logo.png` / `logo-icon.png` — isotipo original (negro + celeste), fondo transparente. Pensados para usarse sobre fondos claros (redes sociales, impresos).
- `assets/img/logo-dark.png` / `logo-icon-dark.png` — misma marca con el negro convertido a blanco, para verse bien sobre el fondo oscuro del sitio. Son los que usan el header, el footer y el favicon.
- `assets/img/trabajos/` — fotos reales de antes/después (Nissan Frontier, Honda HR-V, llanta de F-150 Raptor).

## Reemplazar el logo
1. Reemplazar `assets/img/logo-icon-dark.png` (header/footer/favicon) por el archivo definitivo con fondo transparente. Si además querés una versión clara para usos fuera del sitio (redes, impresos), reemplazá también `logo-icon.png` / `logo.png`.
2. Si cambian los nombres de archivo, actualizar las referencias en `index.html`: `<link rel="icon">`, el `<img>` del header, el del footer, `og:image` y el `"image"` del JSON-LD.

## Reemplazar colores (a partir del logo)
Editar solo el bloque `:root { ... }` al inicio de `style.css`. Todo el sitio usa esas variables (fondo, texto, botones, acentos, bordes), así que cambiando esos valores se actualiza automáticamente. La paleta actual (negro + celeste) se tomó directamente del logo real.

## Reemplazar fotos de trabajos (antes/después)
En `assets/img/trabajos/` reemplazar cada foto (mismo encuadre y ángulo en el "antes" y el "después" de un mismo trabajo da mejor resultado en el comparador). Solo hay que actualizar el `src` correspondiente en `index.html` dentro de la sección `#trabajos` (además de las que se reutilizan en el Hero, en las cards de Servicios y en Nosotros).

## Agregar un trabajo nuevo (antes/después)
Copiar un bloque `<article class="work-card">...</article>` dentro de `.works-grid` en `index.html` y actualizar imágenes y textos.

## El selector de servicio (wizard)
Es un flujo de 5 pasos (Vehículo → Servicio → Fecha → Necesidad → Revisión) dentro de `#configurador`. Cada paso es un `<section class="wizard-step" data-step="N">`. Para agregar o quitar una opción dentro de un paso, alcanza con copiar/editar los `<button class="option-card">` — el JS (`initConfigurator` en `script.js`) lee las opciones automáticamente por `data-group` y `data-value`, no hace falta tocar lógica.

## Modificar el número de WhatsApp
Editar `CONTACT.whatsappNumber` al inicio de `script.js` (formato internacional, sin `+` ni espacios).

## Modificar textos, precios de referencia o servicios
Todo el contenido está directamente en `index.html`, ordenado por sección (`Servicios`, `Servicios especiales`, `Trabajos`, `Nosotros`, `Ubicación`).

## Notas
- No se muestran precios públicos en la web, tal como se pidió; solo referencias tipo "Consultá el precio según tu vehículo y su estado."
- El selector (vehículo → servicio → fecha → necesidad) arma automáticamente el mensaje de WhatsApp; no reserva turnos ni guarda datos en ningún servidor.
- El mapa usa un embed público de Google Maps con la dirección provista (no requiere API key).
