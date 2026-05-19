# Visualizador ST_Disjoint — PostGIS + Bogotá D.C.

Página web estática para explicar la función espacial `ST_Disjoint` de PostGIS con una interfaz HTML, CSS y JavaScript.

## Estructura

```text
index.html
css/styles.css
js/app.js
data/bogota_disjoint_demo.js
data/bogota_disjoint_demo.geojson
sql/st_disjoint_bogota.sql
```

## Cómo abrirla

Puedes abrir `index.html` directamente en el navegador. También puedes ejecutar un servidor local:

```bash
python -m http.server 8000
```

Luego abre:

```text
http://localhost:8000
```

## Datos

La página no consume APIs en tiempo de ejecución. Carga un archivo local de datos ubicado en `data/bogota_disjoint_demo.js` y deja el GeoJSON equivalente en `data/bogota_disjoint_demo.geojson`.

La muestra incluida es liviana y didáctica. Para un análisis oficial, reemplaza el archivo de datos con el GeoJSON oficial de `Localidad. Bogotá D.C.` de Datos Abiertos Bogotá/IDECA.

Fuente oficial recomendada:
https://datosabiertos.bogota.gov.co/dataset/localidad-bogota-d-c

## Función explicada

`ST_Disjoint(A, B)` retorna `TRUE` cuando las geometrías A y B no tienen ningún punto en común.

Equivalencia lógica:

```text
ST_Disjoint(A, B) = NOT ST_Intersects(A, B)
```

Para consultas masivas en PostGIS, normalmente conviene usar `NOT ST_Intersects` porque `ST_Intersects` puede aprovechar índices espaciales GiST.
# ST_DISJOINT
