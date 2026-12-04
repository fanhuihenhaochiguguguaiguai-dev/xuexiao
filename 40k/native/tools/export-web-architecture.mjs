// Record the existing game's architecture without redesigning its meshes/layout.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import path from 'node:path';

export default async function exportWebArchitecture(root, output) {
  const require = createRequire(path.join(root, 'exhibition/package.json'));
  const ts = require('typescript');
  const source = await readFile(path.join(root, 'exhibition/src/world.ts'), 'utf8');
  const entities = [], materials = [];
  class Vector {
    constructor(...values) { this.values = values; }
    mulScalar(factor) { this.values = this.values.map(value => value * factor); return this; }
  }
  class Material {
    constructor() { this.id = materials.length; materials.push(this); }
    update() {}
  }
  class Entity {
    constructor(name) { this.name = name; this.position = [0, 0, 0]; this.scale = [1, 1, 1]; this.rotation = [0, 0, 0]; entities.push(this); }
    setPosition(...value) { this.position = value; }
    setLocalPosition(...value) { this.position = value; }
    setLocalScale(...value) { this.scale = value; }
    setEulerAngles(...value) { this.rotation = value; }
    setLocalEulerAngles(...value) { this.rotation = value; }
    addComponent(kind, data) { this[kind] = data; }
    addChild() {}
    forEach() {}
  }
  const api = { Entity, StandardMaterial: Material, Color: Vector, Vec2: Vector, Vec3: Vector, Curve: Vector, CurveSet: Vector };
  const exports = {};
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  new Function('require', 'exports', code)(name => { if (name !== 'playcanvas') throw new Error(name); return api; }, exports);
  const maps = prefix => ({ diffuse: prefix + '-diff.jpg', normal: prefix + '-nor_gl.jpg', rough: prefix + '-rough.jpg' });
  exports.buildWorld({ root: new Entity('root'), batcher: { addGroup: () => ({ id: 0 }) }, scene: { fog: {} } }, new Entity('cathedral'), null, maps('masonry'), maps('paving'));
  await writeFile(path.join(output, 'architecture.json'), JSON.stringify({ source: '40k/exhibition/src/world.ts', sha256: createHash('sha256').update(source).digest('hex'), materials, entities: entities.filter(entity => entity.render || entity.collision || entity.light).map(entity => ({ ...entity, render: entity.render ? { ...entity.render, material: entity.render.material.id } : undefined })) }));
}
