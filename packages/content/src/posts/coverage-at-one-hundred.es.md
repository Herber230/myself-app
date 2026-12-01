:::lead
Cada proyecto de este sitio, y cada paquete de entifix, falla sus pruebas por debajo de 100% de cobertura: sentencias, ramas, funciones y líneas. La exigencia no es lo interesante. Lo interesante es dónde corre, y lo que le hace a la forma de escribir código.
:::

## En la máquina que escribió el código

La cobertura se mide en cada corrida de pruebas, no solo en CI. Un umbral que solo revisa CI falla en un pull request, una hora después de escribir el código, frente a quien lo revisa. Aquí falla en la terminal de quien acaba de guardar el archivo, mientras todavía tiene la razón en la cabeza.

Cuesta un segundo o dos por corrida. Ese es todo el precio.

## Lo que encuentra el último 2%

El primer 98% es el código que querías probar. El último 2% es la rama en la que no pensaste, y ahí es donde la exigencia se gana su lugar. Mientras escribía la búsqueda de este sitio, la cobertura del diálogo se quedó a una rama de distancia. Cubrirla pidió una prueba que abría la búsqueda tres veces seguidas antes de que su índice cargara, y el índice se pedía tres veces. Una guarda lo corrigió. Nada más lo habría encontrado antes que un visitante.

:::note
Una línea sin cubrir es una pregunta: ¿qué entrada llega aquí? A veces la respuesta es «ninguna», y la línea se va. Un parámetro por defecto que ningún llamador omite, una revisión de nulo sobre una referencia que siempre existe dentro de su efecto: la exigencia sigue encontrando código que existe solo para parecer cuidadoso.
:::

## Lo que cambia

- **El código se escribe para ser alcanzable.** Un comando recibe un contexto con su proceso, su salida y su reloj, para que una prueba le pase versiones falsas. Es la misma costura que necesitaría una segunda implementación real.
- **La cobertura de un componente sale de su propia prueba**, nunca de una página que lo renderiza de paso. Cada componente, plantilla y página se renderiza en una prueba a su lado, o la exigencia falla.
- **Las excepciones tienen nombre, un archivo a la vez, con la razón al lado.** Aquí hay uno excluido: llama a `next/font/local`, que solo existe dentro del compilador de Next.

## Lo que no promete

Una línea cubierta es una línea que corrió, no una línea correcta. La exigencia no dice nada sobre si un filtro devuelve los artículos correctos. Para eso están las aserciones, y encima de ellas las pruebas de punta a punta, que corren la exportación como la sirve el bucket. La cobertura solo se asegura de que nada se esconda de ellas.
