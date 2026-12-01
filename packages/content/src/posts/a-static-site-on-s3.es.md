:::lead
Este sitio es una carpeta de archivos. Servir bien una carpeta de archivos —en privado, por HTTPS, con la caché correcta y redirecciones reales— costó una CDN, una pequeña función en el borde, un certificado y unas doscientas líneas de Pulumi. Cada pull request las previsualiza, y cada versión las aplica.
:::

## Por qué no el endpoint de sitio web del bucket

S3 puede servir un sitio estático por sí solo, y por un tiempo ese fue el plan. Tiene dos costos: el bucket tiene que ser público, y habla HTTP sin cifrar. Así que el bucket es privado, y CloudFront lo lee con Origin Access Control: la política del bucket permite leer y listar a una sola distribución, y a nadie más.

:::tip
Concede `s3:ListBucket` además de `s3:GetObject`. Sin listar, una llave que no existe responde 403, y la única forma de mostrar una página 404 es convertir cada 403 en ella, lo que también esconde un error de permisos real.
:::

## Lo que el endpoint de sitio web hacía gratis

Una exportación estática escribe `/es/cv/` como `es/cv/index.html`. El endpoint de sitio web servía ese índice solo; un bucket privado detrás de CloudFront, no. Lo hace una CloudFront Function en la petición del visitante: `ruta/` se sirve como `ruta/index.html`, una ruta sin extensión responde un 301 a `ruta/`, y `www` responde un 301 al dominio raíz.

Las mismas reglas viven en un servidor de Node de cuarenta líneas contra el que corren las pruebas de punta a punta, así que una ruta que solo funciona con un servidor detrás falla en un pull request y no en producción.

## Una caché que nunca sirve una página vieja

Cada objeto recibe su propio `Cache-Control` al subirlo:

- `_next/static/*` lleva un hash de su contenido, así que es inmutable por un año, y un despliegue nunca lo borra: una página HTML que siga en la caché de alguien puede pedirlo.
- Todo lo demás se revalida en el navegador cada vez, y se queda en el borde hasta que el despliegue invalida `/*`.

## Infraestructura como código revisado

La pila es un proyecto de TypeScript en el mismo workspace de Nx, con lint, revisión de tipos y pruebas unitarias con la misma exigencia de 100% de cobertura que el sitio, contra los mocks de Pulumi. El estado vive en un backend de S3 con los secretos bajo KMS, y la pila fija su cuenta de AWS, así que las credenciales de otra cuenta fallan en lugar de desplegar ahí.

- **Cada pull request corre `pulumi preview`** con un rol de solo lectura, por medio del OIDC de GitHub: sin llaves guardadas.
- **Cada merge a `main` puede publicar una versión.** semantic-release lee el commit: un `feat` o un `fix` etiqueta una versión, luego `pulumi up`, y luego la exportación se construye, se sincroniza y se invalida. Un merge de `docs` o `chore` no despliega nada.

:::aside
El dominio y su zona alojada no están en la pila. La pila busca la zona, así que ningún `pulumi destroy` puede llevarse el dominio.
:::
