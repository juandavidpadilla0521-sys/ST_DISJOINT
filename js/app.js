(() => {
  "use strict";

  const WIDTH = 940;
  const HEIGHT = 620;
  const MARGIN = 54;
  const DEFAULT_TARGET_ID = "punto_el_dorado";

  const state = {
    data: window.BOGOTA_DISJOINT_DEMO,
    base: null,
    target: null,
    showBbox: false,
    transform: { x: 0, y: 0, k: 1 },
    dragging: false,
    dragStart: null,
    bbox: null
  };

  const els = {
    svg: document.getElementById("map"),
    viewport: document.getElementById("map-viewport"),
    tooltip: document.getElementById("map-tooltip"),
    caseList: document.getElementById("case-list"),
    resultChip: document.getElementById("result-chip"),
    caseDescription: document.getElementById("case-description"),
    geomA: document.getElementById("geom-a-name"),
    geomB: document.getElementById("geom-b-name"),
    logicResult: document.getElementById("logic-result"),
    sqlCode: document.getElementById("sql-code"),
    fitView: document.getElementById("fit-view"),
    toggleBbox: document.getElementById("toggle-bbox"),
    resetCase: document.getElementById("reset-case"),
    copySql: document.getElementById("copy-sql")
  };

  function init() {
    if (!state.data || !Array.isArray(state.data.features)) {
      showFatalError("No se encontró el archivo local de datos de Bogotá.");
      return;
    }

    state.base = getFeature("localidad_chapinero");
    state.target = getFeature(DEFAULT_TARGET_ID);
    state.bbox = getFeatureCollectionBbox(state.data.features);

    buildCaseButtons();
    bindEvents();
    updateView();
  }

  function showFatalError(message) {
    els.resultChip.textContent = "Error de datos";
    els.caseDescription.textContent = message;
  }

  function getFeature(id) {
    return state.data.features.find((feature) => feature.id === id);
  }

  function getTargetFeatures() {
    return state.data.features.filter((feature) => feature.properties.role === "target");
  }

  function buildCaseButtons() {
    els.caseList.innerHTML = "";
    getTargetFeatures().forEach((feature) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "case-button";
      button.dataset.featureId = feature.id;
      button.innerHTML = `<strong>${feature.properties.nombre}</strong><br><span>${feature.properties.tipo}</span>`;
      button.addEventListener("click", () => selectTarget(feature.id));
      els.caseList.appendChild(button);
    });
  }

  function bindEvents() {
    els.fitView.addEventListener("click", () => {
      state.transform = { x: 0, y: 0, k: 1 };
      updateView();
    });

    els.toggleBbox.addEventListener("click", () => {
      state.showBbox = !state.showBbox;
      els.toggleBbox.setAttribute("aria-pressed", String(state.showBbox));
      els.toggleBbox.textContent = state.showBbox ? "Ocultar cajas" : "Mostrar cajas";
      updateView();
    });

    els.resetCase.addEventListener("click", () => selectTarget(DEFAULT_TARGET_ID));
    els.copySql.addEventListener("click", copySqlToClipboard);

    els.svg.addEventListener("pointerdown", startPan);
    els.svg.addEventListener("pointermove", pan);
    els.svg.addEventListener("pointerup", stopPan);
    els.svg.addEventListener("pointerleave", stopPan);
    els.svg.addEventListener("wheel", zoom, { passive: false });
  }

  function selectTarget(id) {
    const feature = getFeature(id);
    if (!feature) return;
    state.target = feature;
    updateView();
  }

  function updateView() {
    renderMap();
    updateCaseButtons();
    updateResult();
    updateSql();
  }

  function renderMap() {
    els.viewport.innerHTML = "";
    els.viewport.setAttribute(
      "transform",
      `translate(${state.transform.x} ${state.transform.y}) scale(${state.transform.k})`
    );

    drawGrid();

    state.data.features.forEach((feature) => {
      const isBase = feature.id === state.base.id;
      const isSelectedTarget = feature.id === state.target.id;
      drawFeature(feature, isBase, isSelectedTarget);
    });

    if (state.showBbox) {
      drawBbox(state.base, "bbox bbox-a");
      drawBbox(state.target, "bbox bbox-b");
    }

    drawLabels();
  }

  function drawGrid() {
    const group = svgEl("g", { class: "grid" });
    for (let x = 80; x < WIDTH; x += 80) {
      group.appendChild(svgEl("line", { class: "grid-line", x1: x, y1: 0, x2: x, y2: HEIGHT }));
    }
    for (let y = 80; y < HEIGHT; y += 80) {
      group.appendChild(svgEl("line", { class: "grid-line", x1: 0, y1: y, x2: WIDTH, y2: y }));
    }
    els.viewport.appendChild(group);
  }

  function drawFeature(feature, isBase, isSelectedTarget) {
    const geometry = feature.geometry;
    const role = feature.properties.role;
    const commonClass = ["feature", role];
    if (isBase) commonClass.push("base");
    if (isSelectedTarget) commonClass.push("selected-target");

    let node;
    if (geometry.type === "Point") {
      const [x, y] = project(geometry.coordinates);
      node = svgEl("circle", {
        cx: x,
        cy: y,
        r: isSelectedTarget ? 8 : 6,
        class: `${commonClass.join(" ")} ${role === "target" ? "point-target" : "point-context"}`
      });
    } else if (geometry.type === "LineString") {
      node = svgEl("path", {
        d: linePath(geometry.coordinates),
        class: `${commonClass.join(" ")} line-target`
      });
    } else if (geometry.type === "Polygon" || geometry.type === "MultiPolygon") {
      node = svgEl("path", {
        d: geometryPath(geometry),
        class: commonClass.join(" ")
      });
    } else {
      return;
    }

    node.dataset.featureId = feature.id;
    node.setAttribute("tabindex", "0");
    node.setAttribute("aria-label", feature.properties.nombre);
    node.addEventListener("mouseenter", (event) => showTooltip(event, feature));
    node.addEventListener("mousemove", (event) => moveTooltip(event));
    node.addEventListener("mouseleave", hideTooltip);
    node.addEventListener("focus", (event) => showTooltip(event, feature));
    node.addEventListener("blur", hideTooltip);
    node.addEventListener("click", () => {
      if (feature.properties.role === "target") selectTarget(feature.id);
    });
    els.viewport.appendChild(node);
  }

  function drawBbox(feature, className) {
    const [minX, minY, maxX, maxY] = getGeometryBbox(feature.geometry);
    const topLeft = project([minX, maxY]);
    const bottomRight = project([maxX, minY]);
    els.viewport.appendChild(svgEl("rect", {
      class: className,
      x: topLeft[0],
      y: topLeft[1],
      width: bottomRight[0] - topLeft[0],
      height: bottomRight[1] - topLeft[1]
    }));
  }

  function drawLabels() {
    [state.base, state.target].forEach((feature) => {
      const center = getGeometryCenter(feature.geometry);
      const [x, y] = project(center);
      const label = svgEl("text", {
        class: "label",
        x,
        y: y - 14,
        "text-anchor": "middle"
      });
      label.textContent = feature.id === state.base.id ? "A: Chapinero" : "B: " + shortName(feature.properties.nombre);
      els.viewport.appendChild(label);
    });
  }

  function updateCaseButtons() {
    document.querySelectorAll(".case-button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.featureId === state.target.id);
    });
  }

  function updateResult() {
    const disjoint = evaluateDisjoint(state.base.geometry, state.target.geometry);
    const resultText = disjoint ? "TRUE · Son disjuntas" : "FALSE · No son disjuntas";

    els.resultChip.textContent = resultText;
    els.resultChip.classList.toggle("is-true", disjoint);
    els.resultChip.classList.toggle("is-false", !disjoint);
    els.geomA.textContent = state.base.properties.nombre;
    els.geomB.textContent = state.target.properties.nombre;
    els.logicResult.textContent = `ST_Disjoint(A, B) = ${disjoint ? "TRUE" : "FALSE"}`;

    const relation = disjoint
      ? "no comparte puntos con Chapinero. En PostGIS, la intersección espacial es vacía."
      : "comparte al menos un punto, borde o tramo con Chapinero. Por eso la relación disjunta no se cumple.";

    els.caseDescription.innerHTML = `<strong>${state.target.properties.nombre}</strong> ${relation} ${state.target.properties.descripcion}`;
  }

  function updateSql() {
    const disjoint = evaluateDisjoint(state.base.geometry, state.target.geometry);
    const targetName = state.target.properties.nombre.replace(/'/g, "''");
    const expected = disjoint ? "TRUE" : "FALSE";

    els.sqlCode.textContent = `-- Caso visual actual: Chapinero vs. ${targetName}\n-- Resultado esperado: ST_Disjoint = ${expected}\n\nSELECT\n    a.nombre AS geometria_a,\n    b.nombre AS geometria_b,\n    ST_Disjoint(a.geom, b.geom) AS st_disjoint\nFROM bogota.localidades AS a\nCROSS JOIN bogota.elementos_demo AS b\nWHERE a.nombre = 'Chapinero'\n  AND b.nombre = '${targetName}';\n\n-- Patrón recomendado para búsquedas masivas con índice espacial GiST:\nSELECT\n    b.nombre\nFROM bogota.elementos_demo AS b\nJOIN bogota.localidades AS a\n  ON a.nombre = 'Chapinero'\nWHERE NOT ST_Intersects(a.geom, b.geom);`;
  }

  async function copySqlToClipboard() {
    try {
      await navigator.clipboard.writeText(els.sqlCode.textContent);
      els.copySql.textContent = "Copiado";
      setTimeout(() => (els.copySql.textContent = "Copiar SQL"), 1400);
    } catch (error) {
      els.copySql.textContent = "No copiado";
      setTimeout(() => (els.copySql.textContent = "Copiar SQL"), 1400);
    }
  }

  function showTooltip(event, feature) {
    els.tooltip.hidden = false;
    els.tooltip.innerHTML = `<strong>${feature.properties.nombre}</strong><br>${feature.properties.descripcion || "Geometría de referencia."}`;
    moveTooltip(event, feature);
  }

  function moveTooltip(event, feature = null) {
    const shell = event.currentTarget.closest(".map-shell") || document.querySelector(".map-shell");
    const rect = shell.getBoundingClientRect();

    if (Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
      const x = Math.min(event.clientX - rect.left + 14, rect.width - 280);
      const y = Math.max(event.clientY - rect.top + 14, 10);
      els.tooltip.style.left = `${x}px`;
      els.tooltip.style.top = `${y}px`;
      return;
    }

    if (feature) {
      const [mapX, mapY] = project(getGeometryCenter(feature.geometry));
      els.tooltip.style.left = `${Math.min(mapX + 14, rect.width - 280)}px`;
      els.tooltip.style.top = `${Math.max(mapY + 14, 10)}px`;
    }
  }

  function hideTooltip() {
    els.tooltip.hidden = true;
  }

  function startPan(event) {
    if (event.target.classList.contains("feature")) return;
    state.dragging = true;
    state.dragStart = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: state.transform.x,
      y: state.transform.y
    };
    els.svg.setPointerCapture(event.pointerId);
  }

  function pan(event) {
    if (!state.dragging || !state.dragStart) return;
    state.transform.x = state.dragStart.x + event.clientX - state.dragStart.pointerX;
    state.transform.y = state.dragStart.y + event.clientY - state.dragStart.pointerY;
    renderMap();
  }

  function stopPan(event) {
    state.dragging = false;
    state.dragStart = null;
    if (event.pointerId && els.svg.hasPointerCapture(event.pointerId)) {
      els.svg.releasePointerCapture(event.pointerId);
    }
  }

  function zoom(event) {
    event.preventDefault();
    const scaleFactor = event.deltaY < 0 ? 1.12 : 0.89;
    const nextK = clamp(state.transform.k * scaleFactor, 0.7, 4.5);
    const rect = els.svg.getBoundingClientRect();
    const mouseX = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const mouseY = ((event.clientY - rect.top) / rect.height) * HEIGHT;

    state.transform.x = mouseX - (mouseX - state.transform.x) * (nextK / state.transform.k);
    state.transform.y = mouseY - (mouseY - state.transform.y) * (nextK / state.transform.k);
    state.transform.k = nextK;
    renderMap();
  }

  function project(coord) {
    const [minX, minY, maxX, maxY] = state.bbox;
    const lon = coord[0];
    const lat = coord[1];
    const x = MARGIN + ((lon - minX) / (maxX - minX)) * (WIDTH - MARGIN * 2);
    const y = HEIGHT - MARGIN - ((lat - minY) / (maxY - minY)) * (HEIGHT - MARGIN * 2);
    return [x, y];
  }

  function geometryPath(geometry) {
    if (geometry.type === "Polygon") {
      return polygonPath(geometry.coordinates);
    }
    return geometry.coordinates.map((polygon) => polygonPath(polygon)).join(" ");
  }

  function polygonPath(rings) {
    return rings.map((ring) => linePath(ring) + " Z").join(" ");
  }

  function linePath(coords) {
    return coords.map((coord, index) => {
      const [x, y] = project(coord);
      return `${index === 0 ? "M" : "L"} ${round(x)} ${round(y)}`;
    }).join(" ");
  }

  function svgEl(name, attrs = {}) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function evaluateDisjoint(geomA, geomB) {
    return !geometriesIntersect(geomA, geomB);
  }

  function geometriesIntersect(a, b) {
    if (a.type === "Point" && b.type === "Point") return samePoint(a.coordinates, b.coordinates);
    if (a.type === "Point") return pointIntersectsGeometry(a.coordinates, b);
    if (b.type === "Point") return pointIntersectsGeometry(b.coordinates, a);

    if (a.type === "LineString" && b.type === "LineString") return linesIntersect(a.coordinates, b.coordinates);
    if (a.type === "LineString") return lineIntersectsGeometry(a.coordinates, b);
    if (b.type === "LineString") return lineIntersectsGeometry(b.coordinates, a);

    const polygonsA = polygonsFromGeometry(a);
    const polygonsB = polygonsFromGeometry(b);
    return polygonsA.some((polyA) => polygonsB.some((polyB) => polygonsIntersect(polyA, polyB)));
  }

  function pointIntersectsGeometry(point, geometry) {
    if (geometry.type === "Point") return samePoint(point, geometry.coordinates);
    if (geometry.type === "LineString") return pointOnLine(point, geometry.coordinates);
    if (geometry.type === "Polygon" || geometry.type === "MultiPolygon") {
      return polygonsFromGeometry(geometry).some((polygon) => pointInPolygon(point, polygon));
    }
    return false;
  }

  function lineIntersectsGeometry(line, geometry) {
    if (geometry.type === "LineString") return linesIntersect(line, geometry.coordinates);
    if (geometry.type === "Polygon" || geometry.type === "MultiPolygon") {
      return polygonsFromGeometry(geometry).some((polygon) => lineIntersectsPolygon(line, polygon));
    }
    return false;
  }

  function polygonsFromGeometry(geometry) {
    if (geometry.type === "Polygon") return [geometry.coordinates];
    if (geometry.type === "MultiPolygon") return geometry.coordinates;
    return [];
  }

  function polygonsIntersect(polyA, polyB) {
    const segmentsA = polygonSegments(polyA);
    const segmentsB = polygonSegments(polyB);
    if (segmentsA.some((segA) => segmentsB.some((segB) => segmentsIntersect(segA[0], segA[1], segB[0], segB[1])))) {
      return true;
    }
    return pointInPolygon(polyA[0][0], polyB) || pointInPolygon(polyB[0][0], polyA);
  }

  function lineIntersectsPolygon(line, polygon) {
    const lineSegments = segmentsFromLine(line);
    const polySegments = polygonSegments(polygon);
    if (lineSegments.some((segA) => polySegments.some((segB) => segmentsIntersect(segA[0], segA[1], segB[0], segB[1])))) {
      return true;
    }
    return line.some((point) => pointInPolygon(point, polygon));
  }

  function linesIntersect(lineA, lineB) {
    return segmentsFromLine(lineA).some((segA) =>
      segmentsFromLine(lineB).some((segB) => segmentsIntersect(segA[0], segA[1], segB[0], segB[1]))
    );
  }

  function pointInPolygon(point, polygon) {
    const [outer, ...holes] = polygon;
    if (!pointInRing(point, outer)) return false;
    return !holes.some((hole) => pointInRing(point, hole));
  }

  function pointInRing(point, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i];
      const b = ring[j];
      if (pointOnSegment(point, a, b)) return true;
      const intersectsRay = (a[1] > point[1]) !== (b[1] > point[1]) &&
        point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0];
      if (intersectsRay) inside = !inside;
    }
    return inside;
  }

  function polygonSegments(polygon) {
    return polygon.flatMap((ring) => segmentsFromLine(ring));
  }

  function segmentsFromLine(coords) {
    const segments = [];
    for (let i = 0; i < coords.length - 1; i++) segments.push([coords[i], coords[i + 1]]);
    return segments;
  }

  function segmentsIntersect(a, b, c, d) {
    const o1 = orientation(a, b, c);
    const o2 = orientation(a, b, d);
    const o3 = orientation(c, d, a);
    const o4 = orientation(c, d, b);

    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && pointOnSegment(c, a, b)) return true;
    if (o2 === 0 && pointOnSegment(d, a, b)) return true;
    if (o3 === 0 && pointOnSegment(a, c, d)) return true;
    if (o4 === 0 && pointOnSegment(b, c, d)) return true;
    return false;
  }

  function orientation(a, b, c) {
    const value = (b[1] - a[1]) * (c[0] - b[0]) - (b[0] - a[0]) * (c[1] - b[1]);
    if (Math.abs(value) < 1e-12) return 0;
    return value > 0 ? 1 : 2;
  }

  function pointOnLine(point, line) {
    return segmentsFromLine(line).some(([a, b]) => pointOnSegment(point, a, b));
  }

  function pointOnSegment(point, a, b) {
    const cross = (point[1] - a[1]) * (b[0] - a[0]) - (point[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(cross) > 1e-10) return false;
    const dot = (point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[1]) * (b[1] - a[1]);
    if (dot < -1e-10) return false;
    const squaredLength = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
    return dot - squaredLength <= 1e-10;
  }

  function samePoint(a, b) {
    return Math.abs(a[0] - b[0]) < 1e-12 && Math.abs(a[1] - b[1]) < 1e-12;
  }

  function getFeatureCollectionBbox(features) {
    const coords = features.flatMap((feature) => flattenCoordinates(feature.geometry.coordinates));
    const xs = coords.map((coord) => coord[0]);
    const ys = coords.map((coord) => coord[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }

  function getGeometryBbox(geometry) {
    const coords = flattenCoordinates(geometry.coordinates);
    const xs = coords.map((coord) => coord[0]);
    const ys = coords.map((coord) => coord[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }

  function getGeometryCenter(geometry) {
    const [minX, minY, maxX, maxY] = getGeometryBbox(geometry);
    return [(minX + maxX) / 2, (minY + maxY) / 2];
  }

  function flattenCoordinates(coords) {
    if (typeof coords[0] === "number") return [coords];
    return coords.flatMap(flattenCoordinates);
  }

  function shortName(name) {
    return name.replace(" simplificado", "").replace(" aprox.", "");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function round(value) {
    return Math.round(value * 100) / 100;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
