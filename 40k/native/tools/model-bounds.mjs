import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Use the existing PlayCanvas math library only at build time, not in Android.
export default async function modelBounds(file, root) {
  const require = createRequire(path.join(root, 'exhibition/package.json'));
  const core = path.join(path.dirname(require.resolve('playcanvas')), 'playcanvas/src/core');
  const [{ Mat4 }, { Vec3 }, { Quat }, { BoundingBox }] = await Promise.all([
    'math/mat4.js', 'math/vec3.js', 'math/quat.js', 'shape/bounding-box.js',
  ].map(file => import(pathToFileURL(path.join(core, file)).href)));
  const bytes = await readFile(file);
  const document = file.endsWith('.glb') ? JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12))) : JSON.parse(bytes);
  let bounds = null;
  function visit(index, parent) {
    const node = document.nodes[index], local = new Mat4();
    if (node.matrix) local.set(node.matrix);
    else local.setTRS(new Vec3(...node.translation ?? [0, 0, 0]), new Quat(...node.rotation ?? [0, 0, 0, 1]), new Vec3(...node.scale ?? [1, 1, 1]));
    const world = new Mat4().mul2(parent, local);
    if (node.mesh !== undefined) for (const primitive of document.meshes[node.mesh].primitives) {
      const accessor = document.accessors[primitive.attributes.POSITION];
      if (!accessor.min || !accessor.max) throw new Error('Original model lacks position bounds');
      const min = new Vec3(...accessor.min), max = new Vec3(...accessor.max);
      const box = new BoundingBox(new Vec3().add2(min, max).mulScalar(0.5), new Vec3().sub2(max, min).mulScalar(0.5));
      const transformed = new BoundingBox();
      transformed.setFromTransformedAabb(box, world);
      if (bounds) bounds.add(transformed); else bounds = transformed;
    }
    for (const child of node.children ?? []) visit(child, world);
  }
  for (const node of document.scenes[document.scene ?? 0].nodes) visit(node, new Mat4());
  if (!bounds) throw new Error('Empty map');
  const min = bounds.getMin(), max = bounds.getMax();
  return { min: [min.x, min.y, min.z], max: [max.x, max.y, max.z] };
}
