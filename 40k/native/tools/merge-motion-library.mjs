import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';

export default async function mergeMotionLibrary(root, output, copy) {
  const folder = path.join(root, 'upstream/kinemiq/release-downloads/v1.0/KinemIQ_Free_Animations_CC0_GLB');
  function unpack(buffer) {
    const length = buffer.readUInt32LE(12);
    return { json: JSON.parse(buffer.subarray(20, 20 + length)), bin: buffer.subarray(28 + length) };
  }
  const base = unpack(await readFile(path.join(folder, 'KinemIQ_Mannequin.glb')));
  const model = base.json, chunks = [base.bin];
  const nodeNames = new Map(model.nodes.map((node, i) => [node.name, i]));
  let offset = base.bin.length;
  for (const file of (await readdir(path.join(folder, 'GLB'))).filter(file => file.endsWith('.glb')).sort()) {
    const clip = unpack(await readFile(path.join(folder, 'GLB', file)));
    const viewOffset = model.bufferViews.length, accessorOffset = model.accessors.length;
    for (const view of clip.json.bufferViews) {
      assert.equal(view.buffer, 0);
      model.bufferViews.push({ ...view, buffer: 0, byteOffset: offset + (view.byteOffset ?? 0) });
    }
    for (const accessor of clip.json.accessors) {
      assert(!accessor.sparse, 'Unsupported sparse motion accessor');
      model.accessors.push({ ...accessor, bufferView: accessor.bufferView + viewOffset });
    }
    for (const animation of clip.json.animations) model.animations.push({
      ...animation,
      samplers: animation.samplers.map(sampler => ({ ...sampler, input: sampler.input + accessorOffset, output: sampler.output + accessorOffset })),
      channels: animation.channels.map(channel => {
        const target = nodeNames.get(clip.json.nodes[channel.target.node].name);
        assert.notEqual(target, undefined, 'Motion bone absent in original mannequin');
        return { ...channel, target: { ...channel.target, node: target } };
      }),
    });
    chunks.push(clip.bin);
    offset += clip.bin.length;
  }
  // Geometry, skins and source animation sample bytes are carried unchanged.
  model.buffers = [{ byteLength: offset }];
  const encoded = Buffer.from(JSON.stringify(model));
  const jsonBytes = Buffer.concat([encoded, Buffer.alloc((4 - encoded.length % 4) % 4, 0x20)]);
  const binary = Buffer.concat(chunks);
  const header = Buffer.alloc(20), binHeader = Buffer.alloc(8);
  header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + jsonBytes.length + binary.length, 8);
  header.writeUInt32LE(jsonBytes.length, 12); header.writeUInt32LE(0x4e4f534a, 16);
  binHeader.writeUInt32LE(binary.length, 0); binHeader.writeUInt32LE(0x004e4942, 4);
  await mkdir(path.join(output, 'models/kinemiq'), { recursive: true });
  await writeFile(path.join(output, 'models/kinemiq/library.glb'), Buffer.concat([header, jsonBytes, binHeader, binary]));
  await copy(path.join(root, 'upstream/kinemiq/README.md'), 'licenses/KINEMIQ.md');
  await copy(path.join(root, 'upstream/kinemiq/LICENSE'), 'licenses/KINEMIQ-LICENSE.txt');
  await copy(path.join(folder, 'README.txt'), 'licenses/KINEMIQ-ANIMATIONS.txt');
  return model.animations.length - 1;
}
