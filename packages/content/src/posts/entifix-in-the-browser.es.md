:::lead
El [radar tecnológico](/tech-radar/) y este blog filtran en el navegador con el mismo caso de uso de entifix con el que `next build` los renderiza. Ese no era el plan. El plan era dejar entifix fuera del navegador, y la primera medición le dio la razón.
:::

## La primera respuesta fue no

El sitio es una exportación estática: ningún servidor responde a una petición, así que los datos se leen mientras corre `next build` o en el navegador cuando la página ya cargó. La mayoría de páginas solo necesita lo primero. Antes de que alguna usara lo segundo, medí lo que costaría: Effect, `@entifix/core`, `@entifix/business` y un adaptador estático, cargados por un componente de cliente que reconstruía los repositorios desde `/data/*.json` y corría el caso de uso `load`.

| Página            | Sin      | Con      | Cambio   |
| ----------------- | -------- | -------- | -------- |
| `/en/tech-radar/` | 217.2 KB | 295.6 KB | +78.3 KB |

Setenta y ocho kilobytes para filtrar veinte registros que ya estaban en el HTML. El filtro del radar quedó en unas 120 líneas escritas a mano: leer la URL, serializarla, comparar cada punto.

## Luego el blog necesitó el mismo filtro

Los artículos se filtran por etiqueta, tecnología, año y texto. Eso era una segunda copia de esas 120 líneas, y una segunda prueba para mantenerla honesta. Y este sitio existe para mostrar entifix funcionando. Un filtro que le da la vuelta a entifix muestra lo contrario.

Así que la decisión cambió, en las dos páginas que filtran, a favor del mantenimiento sobre los bytes:

- **Un filtro es una petición de carga**, no una función que compara. El build le pregunta a los repositorios del sitio; el navegador, a un repositorio construido con los mismos archivos `/data/<entidad>.json`, que el build escribe con el mismo caso de uso. Los dos no pueden contradecirse.
- **La URL declara sus parámetros**: cada uno nombra los valores que acepta y la condición en que se convierte (`?tag=a&tag=b&q=texto`).
- **El HTML estático sigue siendo la página sin filtrar.** Sin scripts, y para un buscador, la lista completa está ahí.

:::note
Dos reglas de Mongo viven en el adaptador estático, para que un filtro escrito aquí signifique lo mismo contra un backend real después: una propiedad puede ser una ruta con puntos (`name.es`), y `like` ignora mayúsculas y tildes.
:::

## Lo que cuesta ahora

Los scripts de cada página tienen un presupuesto, vigilado por una prueba de punta a punta que comprime lo que la página de verdad carga. El 30 de noviembre de 2026 el radar carga 244.0 KB y el blog 242.3 KB; la página de inicio, que no filtra nada, carga 169.2 KB y no lleva nada de entifix. La prueba falla si algún día lo lleva.

:::aside
Esas cifras bajaron unos 44 KB ese mismo día, y no por nada de esto: el proveedor de temas de entifix dejó de arrastrar Effect a todas las páginas. Esa es otra historia.
:::

La costura que lo hizo barato estuvo desde el principio: los archivos JSON no le cuestan nada al navegador hasta que una página los pide. Cuando este sitio tenga un backend, el repositorio del navegador será un adaptador REST, y el filtro no cambiará.
