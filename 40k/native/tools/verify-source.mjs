import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const project = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(project, '..');
const { PNG } = createRequire(path.join(root, 'exhibition/package.json'))('pngjs');
const bytes = file => readFile(path.join(root, file));
const json = async file => JSON.parse(await bytes(file));
const hash = data => createHash('sha256').update(data).digest('hex');
const upstream = 'ui-upstream/W40K-TLM/';
const source = await json('pipeline-sources/40k_lobby_source_pipeline_v2/animations.json');
const runtime = await json('native/assets/lobby-animation.json');
const verified = new Set();
let frameCount = 0;
for (const clip of source.animations) {
  const target = runtime[clip.name];
  assert.deepEqual(target.indices, clip.indices, clip.name + ': frame order');
  assert.equal(target.fps, clip.fps, clip.name + ': playback speed');
  assert.equal(target.delay, clip.delay_seconds ?? 0, clip.name + ': start delay');
  assert.deepEqual(target.frame, clip.frame, clip.name + ': source resolution');
  if (verified.has(clip.texture)) continue;
  verified.add(clip.texture);
  const original = PNG.sync.read(await bytes(upstream + clip.texture));
  const [width, height] = clip.frame;
  const capacity = target.capacity;
  for (let pageIndex = 0; pageIndex < target.pages.length; pageIndex++) {
    const page = PNG.sync.read(await bytes('native/' + target.pages[pageIndex].replace('res://', '')));
    assert(page.width <= 4096 && page.height <= 4096);
    const start = pageIndex * capacity;
    const end = Math.min(start + capacity, clip.grid[0] * clip.grid[1]);
    for (let frame = start; frame < end; frame++) {
      const cell = frame - start;
      for (let row = 0; row < height; row++) {
        const from = ((Math.floor(frame / clip.grid[0]) * height + row) * original.width + frame % clip.grid[0] * width) * 4;
        const to = ((Math.floor(cell / target.columns) * height + row) * page.width + cell % target.columns * width) * 4;
        assert(original.data.subarray(from, from + width * 4).equals(page.data.subarray(to, to + width * 4)), `${clip.texture}: frame ${frame}, row ${row} changed`);
      }
      frameCount++;
    }
  }
}
const inventory = await json('native/assets/MANIFEST.json');
let copied = 0;
for (const entry of inventory.originals.filter(entry => entry.path.startsWith('ui/'))) {
  assert.equal(hash(await bytes(upstream + entry.path)), hash(await bytes('native/assets/' + entry.path)), entry.path);
  copied++;
}
for (const [name, texture, x, y, width, height] of [
  ['Base', 'ui/Default/spritesheet_purityseal.png', 3474, 5400, 579, 1080],
  ['Logo', 'ui/Default/spritesheet_Title_in_out.png', 0, 0, 1154, 508],
]) {
  const original = PNG.sync.read(await bytes(upstream + texture));
  const cell = PNG.sync.read(await bytes(`native/assets/ui/cells/${name}.png`));
  assert.equal(cell.width, width);
  assert.equal(cell.height, height);
  for (let row = 0; row < height; row++) {
    const offset = ((y + row) * original.width + x) * 4;
    assert(original.data.subarray(offset, offset + width * 4).equals(cell.data.subarray(row * width * 4, (row + 1) * width * 4)), name + ': source pixels');
  }
}
for (const [from, to] of [
  ['upstream/generic-assets/site/studio/public/models/warrior-base-rigged.glb', 'models/warrior.glb'],
  ['upstream/generic-assets/site/studio/public/animations/quaternius-retargeted.json', 'motions.json'],
  ['exhibition/assets/cathedral.glb', 'models/cathedral.glb'],
  ['exhibition/assets/marine-playable.glb', 'models/marine-playable.glb'],
]) assert.equal(hash(await bytes(from)), hash(await bytes('native/assets/' + to)), to + ': staged file changed');

function glb(buffer) {
  assert.equal(buffer.readUInt32LE(0), 0x46546c67);
  const length = buffer.readUInt32LE(12);
  return { document: JSON.parse(buffer.subarray(20, 20 + length).toString()), bin: buffer.subarray(28 + length) };
}
function imageHashes({ document, bin }) {
  return document.images.map(image => {
    const view = document.bufferViews[image.bufferView];
    return hash(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
  });
}
function triangles({ document }) {
  return document.meshes.flatMap(mesh => mesh.primitives).reduce((total, primitive) => {
    assert.equal(primitive.mode ?? 4, 4);
    return total + document.accessors[primitive.indices ?? primitive.attributes.POSITION].count / 3;
  }, 0);
}
// Exporting the supplemental rig remaps material/texture indices and rounds floats.
function materialSettings(model, images) {
  const replace = value => {
    if (typeof value === 'number') return Math.round(value * 1e6) / 1e6;
    if (Array.isArray(value)) return value.map(replace);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => {
      if (key === 'index') {
        const texture = model.document.textures[value.index];
        return [key, images[texture.source]];
      }
      return [key, replace(value[key])];
    }));
    return value;
  };
  return model.document.materials.map(replace).sort((a, b) => a.name.localeCompare(b.name));
}
const original = glb(await bytes('upstream/astartes/model/SM_tex270k.glb'));
const playable = glb(await bytes('native/assets/models/marine-playable.glb'));
const originalImages = imageHashes(original);
const playableImages = imageHashes(playable);
assert.deepEqual([...originalImages].sort(), [...playableImages].sort(), 'marine: embedded textures changed');
assert.equal(triangles(original), triangles(playable), 'marine: triangle count changed');
assert.deepEqual(materialSettings(original, originalImages), materialSettings(playable, playableImages), 'marine: PBR parameters changed');
const kinemRoot = 'upstream/kinemiq/release-downloads/v1.0/KinemIQ_Free_Animations_CC0_GLB/';
const kinemBase = glb(await bytes(kinemRoot + 'KinemIQ_Mannequin.glb'));
const combined = glb(await bytes('native/assets/models/kinemiq/library.glb'));
assert(combined.bin.subarray(0, kinemBase.bin.length).equals(kinemBase.bin), 'mannequin geometry/material buffers changed');
for (const field of ['nodes', 'meshes', 'skins', 'materials', 'images']) assert.deepEqual(combined.document[field], kinemBase.document[field], 'mannequin ' + field);
function samples(model, index) {
  const accessor = model.document.accessors[index], view = model.document.bufferViews[accessor.bufferView];
  assert.equal(accessor.componentType, 5126);
  const count = { SCALAR: 1, VEC3: 3, VEC4: 4 }[accessor.type];
  assert(count && !view.byteStride);
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  return model.bin.subarray(start, start + accessor.count * count * 4);
}
const motionSource = (await json('native/SOURCE-INTEGRATIONS.json')).find(source => source.root === 'upstream/kinemiq');
let motionCount = 0;
for (const file of motionSource.files.filter(file => /\/GLB\/.*\.glb$/.test(file.path))) {
  const source = glb(await bytes('upstream/kinemiq/' + file.path));
  for (const animation of source.document.animations) {
    const target = combined.document.animations.find(target => target.name === animation.name);
    assert(target, 'Missing original motion ' + animation.name);
    assert.equal(target.channels.length, animation.channels.length);
    for (let i = 0; i < animation.channels.length; i++) {
      const a = animation.channels[i], b = target.channels[i];
      assert.equal(source.document.nodes[a.target.node].name, combined.document.nodes[b.target.node].name);
      assert.equal(a.target.path, b.target.path);
      const from = animation.samplers[a.sampler], to = target.samplers[b.sampler];
      assert.equal(from.interpolation ?? 'LINEAR', to.interpolation ?? 'LINEAR');
      for (const field of ['input', 'output']) assert(samples(source, from[field]).equals(samples(combined, to[field])), animation.name + ': changed ' + field);
    }
    motionCount++;
  }
}
assert.equal(motionCount, 35);
assert(!(await json('native/assets/world.json')).some(entry => entry.path.includes('palace')), 'generated palace must remain archived');
console.log(`SOURCE_FIDELITY_OK animationFrames=${frameCount} copiedUI=${copied} marineTriangles=${triangles(original)} exactEmbeddedTextures=${originalImages.length}`);
console.log(`MOTION_SAMPLES_OK count=${motionCount} exact_timestamps_values_original_skeleton`);
