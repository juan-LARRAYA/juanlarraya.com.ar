// Prepara el GLB que exporta KiCad para la web: colores del visor 3D de KiCad y sin geometría oculta.
//
// Cómo se generó public/models/cubesat-eps.glb (repo TPP, hardware/power sistem/PowerSis V8.0.zip):
//   1. En una copia de TPP.kicad_pcb: borrar Q5, Q6, U1 y U2 (quedaron fuera del contorno de la placa)
//      y cambiar .wrl por .step en los modelos de ${KICAD8_3DMODEL_DIR} (KiCad 10 sólo trae STEP).
//      Agregar en cada vía un gr_circle relleno en F.Mask y B.Mask con el diámetro del agujero: si no,
//      la máscara tapa los agujeros de montaje, que en este diseño son vías de 3 mm.
//   2. kicad-cli pcb export glb --cut-vias-in-body --include-tracks --include-pads --include-zones \
//        --include-silkscreen --include-soldermask -o placa.glb copia.kicad_pcb
//   3. node board-materials.mjs placa.glb ajustada.glb      (requiere @gltf-transform/{core,extensions})
//   4. gltf-transform optimize ajustada.glb cubesat-eps.glb --compress meshopt --meshopt-level high \
//        --simplify-error 0.0005 --instance false --palette false
import { NodeIO } from '@gltf-transform/core';
import { KHRMaterialsUnlit } from '@gltf-transform/extensions';

const [input, output] = process.argv.slice(2);
const io = new NodeIO().registerExtensions([KHRMaterialsUnlit]);
const doc = await io.read(input);
const root = doc.getRoot();
const unlit = doc.createExtension(KHRMaterialsUnlit).createUnlit();

const linear = (hex) =>
  [16, 8, 0].map((s) => ((hex >> s) & 255) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

// Sin iluminación, para que la placa tenga siempre los tonos medidos en el render de KiCad.
const flat = (name, hex, alpha = 1) =>
  doc
    .createMaterial(name)
    .setBaseColorFactor([...linear(hex), alpha])
    .setAlphaMode(alpha < 1 ? 'BLEND' : 'OPAQUE')
    .setExtension('KHR_materials_unlit', unlit);

const gold = flat('gold', 0xf3d523);
const goldWall = flat('gold-wall', 0xa6943f);
const tin = flat('tin', 0xb8b8b4);
const silk = flat('silkscreen', 0xffffff);
const pcb = flat('pcb', 0x504b28);
const track = flat('track', 0xf47f40); // bajo la máscara da #4C5137
const mask = flat('soldermask', 0x144234, 0.75); // sobre la placa da #234431

function readTriangles(mesh) {
  const pos = [];
  for (const prim of mesh.listPrimitives()) {
    const p = prim.getAttribute('POSITION');
    const idx = prim.getIndices();
    for (let i = 0; i < idx.getCount(); i++) pos.push(p.getElement(idx.getScalar(i), []));
  }
  return pos;
}

function writeTriangles(mesh, groups) {
  const buffer = root.listBuffers()[0];
  mesh.listPrimitives().forEach((prim) => mesh.removePrimitive(prim));
  for (const [material, points] of groups) {
    if (!points.length) continue;
    const position = doc.createAccessor().setType('VEC3').setArray(new Float32Array(points.flat())).setBuffer(buffer);
    mesh.addPrimitive(doc.createPrimitive().setAttribute('POSITION', position).setMaterial(material));
  }
}

// Une triángulos que comparten vértices; devuelve, por triángulo, el alto de la pieza a la que pertenece.
function pieceHeights(pos) {
  const key = (p) => p.map((c) => Math.round(c * 1e6)).join();
  const ids = new Map();
  const parent = [];
  const find = (i) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const vert = pos.map((p) => {
    const k = key(p);
    if (!ids.has(k)) ids.set(k, parent.push(parent.length) - 1);
    return ids.get(k);
  });
  for (let i = 0; i < vert.length; i += 3) {
    parent[find(vert[i + 1])] = find(vert[i]);
    parent[find(vert[i + 2])] = find(vert[i]);
  }
  const range = new Map();
  pos.forEach((p, i) => {
    const r = find(vert[i]);
    const [lo, hi] = range.get(r) ?? [Infinity, -Infinity];
    range.set(r, [Math.min(lo, p[1]), Math.max(hi, p[1])]);
  });
  return (tri) => {
    const [lo, hi] = range.get(find(vert[tri * 3]));
    return hi - lo;
  };
}

const MIDDLE = 0.00076; // mitad del espesor de la placa, en metros

// Del cobre sólo se ven las caras exteriores y, en los agujeros pasantes, las paredes.
function outerFaces(pos) {
  const height = pieceHeights(pos);
  const out = { smd: [], through: [], wall: [] };
  for (let i = 0; i < pos.length; i += 3) {
    const [a, b, c] = [pos[i], pos[i + 1], pos[i + 2]];
    const u = b.map((v, k) => v - a[k]);
    const w = c.map((v, k) => v - a[k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const ny = n[1] / (Math.hypot(...n) || 1);
    const tall = height(i / 3) > 0.001;
    if (Math.abs(ny) > 0.5) {
      if (Math.sign(ny) === Math.sign(a[1] - MIDDLE)) out[tall ? 'through' : 'smd'].push(a, b, c);
    } else if (tall) out.wall.push(a, b, c);
  }
  return out;
}

const cell = doc.createMaterial('cell').setBaseColorFactor([...linear(0xb4b4b4), 1]).setMetallicFactor(0).setRoughnessFactor(0.6);
const done = new Set();
const dimmed = new Set();
for (const mesh of new Set(root.listNodes().map((n) => n.getMesh()).filter(Boolean))) {
  const layer = mesh.getName().match(/_(copper|via|pad|silkscreen|soldermask|PCB)$/)?.[1];
  if (layer) {
    const pos = readTriangles(mesh);
    if (layer === 'silkscreen') writeTriangles(mesh, [[silk, pos]]);
    else if (layer === 'soldermask') writeTriangles(mesh, [[mask, pos]]);
    else if (layer === 'PCB') writeTriangles(mesh, [[pcb, pos]]);
    else {
      const f = outerFaces(pos);
      if (layer === 'copper') writeTriangles(mesh, [[track, [...f.smd, ...f.through]]]);
      if (layer === 'via') writeTriangles(mesh, [[gold, [...f.smd, ...f.through]], [goldWall, f.wall]]);
      if (layer === 'pad') writeTriangles(mesh, [[tin, f.smd], [gold, f.through], [goldWall, f.wall]]);
    }
    continue;
  }
  for (const prim of mesh.listPrimitives()) {
    const mat = prim.getMaterial();
    if (!mat) prim.setMaterial(cell);
    else if (!done.has(mat)) {
      // Los componentes vienen sin factor metálico y glTF asume 1: el plástico se ve negro.
      mat.setMetallicFactor(0).setRoughnessFactor(0.6);
      done.add(mat);
    }
    // El entorno «legacy» del visor ilumina de más; sin tone mapping, el exceso satura los claros.
    const lit = prim.getMaterial();
    if (!dimmed.has(lit)) {
      const [r, g, b, a] = lit.getBaseColorFactor();
      lit.setBaseColorFactor([r * 0.6, g * 0.6, b * 0.6, a]);
      dimmed.add(lit);
    }
  }
}
await io.write(output, doc);
