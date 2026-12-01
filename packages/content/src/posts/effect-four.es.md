:::lead
entifix corre sobre Effect, y pasó a Effect 4 en su línea 0.2. En un servidor eso es una cuestión de APIs. En el navegador de un sitio estático es una cuestión de kilobytes, y la respuesta honesta resultó ser menos sobre la versión que sobre qué páginas llevan Effect.
:::

## Lo que cambió

Effect 4 renombró y rehízo buena parte de aquello sobre lo que está construido entifix: los servicios son clases declaradas con `Context.Service`, `Schema` cambió su superficie, y un fallo es un valor tipado con una familia y una categoría, no un error lanzado. entifix lo tomó todo en una sola versión con cambios incompatibles, y sus consumidores lo siguieron: los servicios de r10c, y este sitio.

:::note
Un cambio incompatible en un framework que todavía está en `0.x` sube la versión menor. La migración fue de 0.1 a 0.2, y todos los paquetes se movieron juntos.
:::

## Lo que le costó a este sitio

El sitio lee su contenido con entifix durante el build, así que la mayoría de páginas nunca necesitó Effect en el navegador. Dos lugares sí:

- **Las páginas que filtran.** El radar y el blog corren el caso de uso `load` de entifix en el navegador. Con entifix 0.23 los fallos de un repositorio pasaron a ser valores tipados sobre el `Schema` de Effect, y el repositorio estático los produce ahí: +39 KB comprimidos en cada página.
- **Todas las páginas, por accidente.** El proveedor de temas de entifix copiaba cada elección de tema a un almacén de preferencias cuya implementación por defecto importa Effect. Nadie leía nunca esa copia, pero cada página la pagaba: unos 100 KB comprimidos en una página que, por lo demás, no lleva nada de entifix.

Por un tiempo, un parche fijado mantuvo fuera lo segundo. El 30 de noviembre de 2026 la corrección llegó a entifix: el tema ahora escribe a una función simple que solo existe si hay un proveedor de preferencias montado, y una prueba en entifix recorre el grafo de módulos de la entrada de primitivas y falla ante cualquier importación de `effect`.

| Página | Con la fuga | Sin ella |
| ------ | ----------- | -------- |
| `/en/` | 306.8 KB    | 206.3 KB |

:::warning
`optimizePackageImports` no te salva de los efectos secundarios de un barrel. Un solo `Stack` importado desde un barrel llegó a poner en la página todos los módulos de cliente de ese barrel, y Effect con ellos. Importa los controles de cliente desde un módulo que también sea de cliente.
:::

## Lo que falta medir

Este artículo es un borrador, y su última sección es la que debía ser el tema: cuánto ahorra Effect 4 frente a Effect 3 en el paquete del navegador, medido como todas las demás cifras de aquí: los scripts que una página de verdad carga, comprimidos y sumados. Eso necesita un build de las mismas páginas en las dos versiones, que ya no existen lado a lado.
