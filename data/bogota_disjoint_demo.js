window.BOGOTA_DISJOINT_DEMO = {
  "type": "FeatureCollection",
  "name": "bogota_disjoint_demo",
  "crs": {
    "type": "name",
    "properties": {
      "name": "EPSG:4326"
    }
  },
  "metadata": {
    "title": "Muestra local para visualizar ST_Disjoint en Bogotá D.C.",
    "purpose": "Datos locales livianos para una página HTML estática. No consume APIs en tiempo de ejecución.",
    "official_reference": "Datos Abiertos Bogotá - Localidad. Bogotá D.C. Recurso GeoJSON loca.json.",
    "official_download_url": "https://datosabiertos.bogota.gov.co/dataset/856cb657-8ca3-4ee8-857f-37211173b1f8/resource/497b8756-0927-4aee-8da9-ca4e32ca3a8a/download/loca.json",
    "note": "Las geometrías incluidas fueron generalizadas para fines didácticos y de rendimiento en GitHub Pages. Para un análisis oficial, sustituir este archivo por el GeoJSON oficial descargado o por una tabla PostGIS proveniente de IDECA/Datos Abiertos Bogotá."
  },
  "features": [
    {
      "type": "Feature",
      "id": "bogota_outline",
      "properties": {
        "nombre": "Bogotá D.C. - contorno de referencia",
        "tipo": "contexto",
        "role": "context",
        "descripcion": "Contorno esquemático de la ciudad utilizado como referencia visual."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.235,
              4.46
            ],
            [
              -74.19,
              4.5
            ],
            [
              -74.168,
              4.6
            ],
            [
              -74.185,
              4.7
            ],
            [
              -74.155,
              4.82
            ],
            [
              -74.02,
              4.86
            ],
            [
              -73.965,
              4.8
            ],
            [
              -73.955,
              4.67
            ],
            [
              -73.985,
              4.55
            ],
            [
              -74.04,
              4.47
            ],
            [
              -74.12,
              4.42
            ],
            [
              -74.235,
              4.46
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_chapinero",
      "properties": {
        "nombre": "Chapinero simplificado",
        "tipo": "localidad",
        "role": "base",
        "descripcion": "Geometría A del ejemplo. Representa una localidad del borde oriental de Bogotá."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.08,
              4.6
            ],
            [
              -74.03,
              4.598
            ],
            [
              -74.018,
              4.64
            ],
            [
              -74.02,
              4.71
            ],
            [
              -74.05,
              4.752
            ],
            [
              -74.076,
              4.72
            ],
            [
              -74.088,
              4.66
            ],
            [
              -74.08,
              4.6
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_usaquen",
      "properties": {
        "nombre": "Usaquén simplificado",
        "tipo": "localidad",
        "role": "target",
        "case": "touching_or_overlapping",
        "descripcion": "Polígono vecino al norte-oriente. En la geometría simplificada toca o comparte zona con Chapinero; por tanto no es disjunto."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.058,
              4.703
            ],
            [
              -74.0,
              4.704
            ],
            [
              -73.98,
              4.78
            ],
            [
              -74.01,
              4.84
            ],
            [
              -74.08,
              4.83
            ],
            [
              -74.076,
              4.72
            ],
            [
              -74.058,
              4.703
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_teusaquillo",
      "properties": {
        "nombre": "Teusaquillo simplificado",
        "tipo": "localidad",
        "role": "context",
        "descripcion": "Localidad de referencia al occidente-sur de Chapinero."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.105,
              4.61
            ],
            [
              -74.082,
              4.6
            ],
            [
              -74.088,
              4.66
            ],
            [
              -74.076,
              4.72
            ],
            [
              -74.125,
              4.71
            ],
            [
              -74.145,
              4.655
            ],
            [
              -74.13,
              4.615
            ],
            [
              -74.105,
              4.61
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_kennedy",
      "properties": {
        "nombre": "Kennedy simplificado",
        "tipo": "localidad",
        "role": "target",
        "case": "far_polygon",
        "descripcion": "Polígono al suroccidente de Bogotá. No comparte puntos con Chapinero en esta muestra."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.185,
              4.585
            ],
            [
              -74.135,
              4.585
            ],
            [
              -74.12,
              4.63
            ],
            [
              -74.145,
              4.665
            ],
            [
              -74.19,
              4.65
            ],
            [
              -74.205,
              4.61
            ],
            [
              -74.185,
              4.585
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_suba",
      "properties": {
        "nombre": "Suba simplificado",
        "tipo": "localidad",
        "role": "context",
        "descripcion": "Localidad de referencia al noroccidente."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.155,
              4.705
            ],
            [
              -74.076,
              4.72
            ],
            [
              -74.08,
              4.83
            ],
            [
              -74.155,
              4.815
            ],
            [
              -74.195,
              4.76
            ],
            [
              -74.155,
              4.705
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "localidad_bosa",
      "properties": {
        "nombre": "Bosa simplificado",
        "tipo": "localidad",
        "role": "target",
        "case": "bosa_far",
        "descripcion": "Polígono al sur-occidente, claramente separado de Chapinero."
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -74.22,
              4.52
            ],
            [
              -74.168,
              4.51
            ],
            [
              -74.148,
              4.56
            ],
            [
              -74.178,
              4.59
            ],
            [
              -74.23,
              4.565
            ],
            [
              -74.22,
              4.52
            ]
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "linea_calle_72",
      "properties": {
        "nombre": "Eje vial Calle 72 simplificado",
        "tipo": "línea",
        "role": "target",
        "case": "crossing_line",
        "descripcion": "Línea de referencia que cruza el sector de Chapinero; por tanto ST_Disjoint debe ser falso."
      },
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [
            -74.125,
            4.659
          ],
          [
            -74.09,
            4.663
          ],
          [
            -74.06,
            4.665
          ],
          [
            -74.028,
            4.666
          ],
          [
            -73.998,
            4.668
          ]
        ]
      }
    },
    {
      "type": "Feature",
      "id": "punto_parque_93",
      "properties": {
        "nombre": "Punto Parque de la 93 aprox.",
        "tipo": "punto",
        "role": "target",
        "case": "inside_point",
        "descripcion": "Punto aproximado localizado dentro del polígono didáctico de Chapinero. No es disjunto."
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -74.047,
          4.676
        ]
      }
    },
    {
      "type": "Feature",
      "id": "punto_el_dorado",
      "properties": {
        "nombre": "Punto Aeropuerto El Dorado aprox.",
        "tipo": "punto",
        "role": "target",
        "case": "outside_point",
        "descripcion": "Punto aproximado al occidente de Bogotá. Está separado de Chapinero; por tanto es disjunto."
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -74.146,
          4.701
        ]
      }
    },
    {
      "type": "Feature",
      "id": "punto_plaza_bolivar",
      "properties": {
        "nombre": "Punto Plaza de Bolívar aprox.",
        "tipo": "punto",
        "role": "context",
        "descripcion": "Punto de referencia del centro histórico."
      },
      "geometry": {
        "type": "Point",
        "coordinates": [
          -74.076,
          4.598
        ]
      }
    }
  ]
};
