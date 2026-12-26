// Ajusta los materiales del GLB que exporta KiCad antes de comprimirlo para la web.
//
// Cómo se generó public/models/cubesat-eps.glb (repo TPP, hardware/power sistem/PowerSis V8.0.zip):
//   1. En una copia de TPP.kicad_pcb: borrar Q5, Q6, U1 y U2 (quedaron fuera del contorno de la placa)
//      y cambiar .wrl por .step en los modelos de ${KICAD8_3DMODEL_DIR} (KiCad 10 sólo trae STEP).
//   2. kicad-cli pcb export glb --include-tracks --include-pads --include-zones \
//        --include-silkscreen --include-soldermask -o placa.glb copia.kicad_pcb
//   3. node board-materials.mjs placa.glb ajustada.glb      (requiere @gltf-transform/core)
//   4. gltf-transform optimize ajustada.glb cubesat-eps.glb --compress meshopt \
//        --simplify false --instance false --palette false
import { NodeIO } from '@gltf-transform/core';

const [input, output] = process.argv.slice(2);
const doc = await new NodeIO().read(input);
const root = doc.getRoot();

// Capas de la placa: KiCad escribe colores sRGB como si fueran lineales y se ven lavados.
const layers = {
  copper: { color: [0.45, 0.33, 0.05, 1], metallic: 1, roughness: 0.4 },
  via: { color: [0.45, 0.33, 0.05, 1], metallic: 1, roughness: 0.4 },
  pad: { color: [0.6, 0.6, 0.58, 1], metallic: 0.9, roughness: 0.35 },
  // Opaca: si las dos fueran translúcidas, la máscara podría dibujarse encima del texto.
  silkscreen: { color: [0.9, 0.9, 0.9, 1], metallic: 0, roughness: 0.9, alpha: 'OPAQUE' },
  soldermask: { color: [0.005, 0.1, 0.035, 0.85], metallic: 0, roughness: 0.45, alpha: 'BLEND' },
  PCB: { color: [0.15, 0.17, 0.07, 1], metallic: 0, roughness: 0.8 },
};

const cell = doc.createMaterial('cell').setBaseColorFactor([0.55, 0.57, 0.6, 1]).setMetallicFactor(0.2).setRoughnessFactor(0.45);
const done = new Set();
for (const mesh of root.listMeshes()) {
  const layer = layers[Object.keys(layers).find((k) => mesh.getName().endsWith(`_${k}`))];
  for (const prim of mesh.listPrimitives()) {
    const mat = prim.getMaterial();
    if (!mat) {
      prim.setMaterial(cell);
    } else if (layer && !done.has(mat)) {
      mat.setBaseColorFactor(layer.color).setMetallicFactor(layer.metallic).setRoughnessFactor(layer.roughness);
      if (layer.alpha) mat.setAlphaMode(layer.alpha);
      done.add(mat);
    } else if (!done.has(mat)) {
      // Los componentes vienen sin factor metálico y glTF asume 1: el plástico se ve negro.
      const [r, g, b] = mat.getBaseColorFactor();
      const gold = r > 0.6 && b < 0.3;
      mat.setMetallicFactor(gold ? 0.9 : 0).setRoughnessFactor(gold ? 0.35 : 0.55);
      if (Math.max(r, g, b) < 0.03) mat.setBaseColorFactor([0.03, 0.03, 0.032, 1]);
      done.add(mat);
    }
  }
}
await new NodeIO().write(output, doc);
