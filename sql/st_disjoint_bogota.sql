-- Script conceptual para replicar el ejemplo de ST_Disjoint en PostGIS.
-- Ajusta rutas y nombres de tabla según tu base de datos.

CREATE SCHEMA IF NOT EXISTS bogota;

-- 1) Habilitar PostGIS.
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2) Tabla sugerida para localidades oficiales descargadas desde Datos Abiertos Bogotá.
--    La fuente reporta EPSG:4686 MAGNA-SIRGAS geographic 2D. Para web se puede transformar a EPSG:4326.
CREATE TABLE IF NOT EXISTS bogota.localidades (
    id serial PRIMARY KEY,
    nombre text NOT NULL,
    geom geometry(MultiPolygon, 4686)
);

-- 3) Índice espacial.
CREATE INDEX IF NOT EXISTS localidades_geom_gix
ON bogota.localidades
USING gist (geom);

-- 4) Tabla de elementos de comparación.
CREATE TABLE IF NOT EXISTS bogota.elementos_demo (
    id serial PRIMARY KEY,
    nombre text NOT NULL,
    tipo text NOT NULL,
    geom geometry(Geometry, 4686)
);

CREATE INDEX IF NOT EXISTS elementos_demo_geom_gix
ON bogota.elementos_demo
USING gist (geom);

-- 5) Consulta directa con ST_Disjoint.
SELECT
    a.nombre AS geometria_a,
    b.nombre AS geometria_b,
    ST_Disjoint(a.geom, b.geom) AS st_disjoint
FROM bogota.localidades AS a
CROSS JOIN bogota.elementos_demo AS b
WHERE a.nombre = 'Chapinero';

-- 6) Patrón recomendado para listar elementos disjuntos usando índice espacial.
SELECT
    b.nombre,
    b.tipo
FROM bogota.elementos_demo AS b
JOIN bogota.localidades AS a
  ON a.nombre = 'Chapinero'
WHERE NOT ST_Intersects(a.geom, b.geom);
