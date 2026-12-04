import { readFile, writeFile, mkdir, readdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import exportWebArchitecture from './export-web-architecture.mjs';
import mergeMotionLibrary from './merge-motion-library.mjs';
import modelBounds from './model-bounds.mjs';

export default async function stageIntegrations({ root, project, output, copy, PNG, acquired, worldEntries }) {
  await exportWebArchitecture(root, output);
  const lock = JSON.parse(await readFile(path.join(project, 'SOURCE-INTEGRATIONS.json'), 'utf8'));
  for (const source of lock) for (const file of source.files) {
    const data = await readFile(path.join(root, source.root, file.path));
    if (createHash('sha256').update(data).digest('hex') !== file.sha256) throw new Error('Archived original changed: ' + file.path);
  }
  const characterRoot = path.join(root, 'upstream/last-marine-character/W40K-TLM/models/FinalPlayer/player_ultramarine');
  const additionalMotions = await mergeMotionLibrary(root, output, copy);
  const character = JSON.parse(await readFile(path.join(characterRoot, 'player_ultramarine.gltf')));
  for (const file of ['player_ultramarine.gltf', ...[...character.buffers, ...character.images].map(item => item.uri)]) {
    await copy(path.join(characterRoot, decodeURIComponent(file)), 'models/last-marine/' + file);
  }
  await copy(path.join(root, 'upstream/native-touch-joystick/LICENSE'), 'licenses/VIRTUAL-JOYSTICK.txt');
  const joystick = path.join(root, 'upstream/native-touch-joystick/addons/virtual_joystick');
  const destination = path.join(project, 'addons/virtual_joystick');
  for (const entry of await readdir(joystick, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name.endsWith('.import')) continue;
    const original = path.join(entry.parentPath, entry.name);
    const dest = path.join(destination, path.relative(joystick, original));
    await mkdir(path.dirname(dest), { recursive: true });
    if (entry.name.endsWith('.gd')) {
      // Godot 4.7 added a native class with the upstream addon's original name.
      const script = (await readFile(original, 'utf8')).replaceAll('VirtualJoystick', 'SourceVirtualJoystick');
      await writeFile(dest, script);
    } else if (entry.name.endsWith('.tscn')) {
      await writeFile(dest, (await readFile(original, 'utf8')).replace(/ uid="uid:\/\/[^"]+"/g, ''));
    } else await cp(original, dest);
  }
  const breakables = 'W40K-TLM/assetDressing/nivel1/cleanDestructiblesGLTF/AssetDressingLevel1_breakables.gltf';
  const upstream = path.join(acquired, 'upstream/last-marine-world');
  const original = JSON.parse(await readFile(path.join(upstream, breakables), 'utf8'));
  for (const file of [breakables, ...[...original.buffers ?? [], ...original.images ?? []].map(item => path.posix.join(path.posix.dirname(breakables), decodeURIComponent(item.uri)))]) {
    await copy(path.join(upstream, file), 'world/' + file);
  }
  worldEntries[0].attachments = ['res://assets/world/' + breakables];
  for (let i = 0; i < 3; i++) {
    const sceneText = await readFile(path.join(root, `upstream/last-marine-scenes/level${i + 1}.TeaScene`), 'utf8');
    // The original serializer wrote non-finite values in unrelated components.
    const scene = JSON.parse(sceneText.replace(/:\s*(?:NaN|-?Infinity)(?=\s*[,}])/g, ':null')).value0;
    const entries = Object.entries(scene);
    const playerIndex = entries.findIndex(([, value]) => value?.Tag === 'Player');
    const entity = entries[playerIndex - 1][1];
    const transformIndex = entries.findIndex(([, value], index) => value?.Position && entries[index - 1][1] === entity);
    if (playerIndex < 0 || transformIndex < 0) throw new Error('Original scene spawn missing');
    const position = entries[transformIndex][1].Position;
    if (![position.x, position.y, position.z].every(Number.isFinite)) throw new Error('Non-finite original player spawn');
    worldEntries[i].spawn = [position.x, position.y, position.z];
    const floorIndex = entries.findIndex(([, value]) => value?.Tag === 'FloorCollider');
    if (floorIndex >= 0) {
      const floorId = entries[floorIndex - 1][1];
      const body = entries.find(([, value], index) => value?.RigidBodyData && entries[index - 1][1] === floorId)?.[1];
      const transform = entries.find(([, value], index) => value?.Position && entries[index - 1][1] === floorId)?.[1];
      const shape = body?.RigidBodyData.ptr_wrapper.data.m_Collider.ptr_wrapper.data.value0;
      if (shape?.ShapeType === 0) worldEntries[i].floor = { ...shape, transform };
    }
  }
  const interiors = path.join(root, 'upstream/interiors/examples/godot_tilemap_demo/level');
  for (const name of ['demo', 'ink']) {
    const metadata = JSON.parse(await readFile(path.join(interiors, name + '.json')));
    const model = await readFile(path.join(interiors, name + '.glb'));
    const document = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)).toString());
    for (const file of [name + '.glb', name + '.json', ...(document.images ?? []).map(item => item.uri).filter(Boolean)]) {
      await copy(path.join(interiors, file), 'interiors/' + file);
    }
    worldEntries.push({ name: name === 'demo' ? '原版多层建筑' : '原版墨色建筑', path: `res://assets/interiors/${name}.glb`, x: worldEntries.length * 340 + 340, spawn: metadata.entrance.pos });
  }
  const uiRoot = path.join(root, 'ui-upstream/W40K-TLM/ui');
  const ui = [];
  const clips = JSON.parse(await readFile(path.join(output, 'lobby-animation.json')));
  const animated = new Map([
    ['Default/spritesheet_purityseal.png', clips.parchment_enter],
    ['Default/spritesheetPuritysealOut.png', clips.parchment_exit],
    ['Default/spritesheet_Title_in_out.png', clips.upstream_title_enter_reference],
    ['Default/spritesheet_ButtonSelectedInOut2.png', clips.button_select],
  ]);
  for (const file of (await readdir(uiRoot, { recursive: true })).filter(file => file.endsWith('.png')).sort()) {
    if (animated.has(file)) {
      const clip = animated.get(file);
      ui.push({ name: file, pages: clip.pages.map(file => ({ path: file })), animated: true });
      continue;
    }
    const data = await readFile(path.join(uiRoot, file));
    const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
    const pages = [];
    if (width <= 4096 && height <= 4096) {
      await copy(path.join(uiRoot, file), 'ui/' + file);
      pages.push({ path: 'res://assets/ui/' + file, x: 0, y: 0, width, height });
    } else {
      const image = PNG.sync.read(data);
      for (let y = 0; y < height; y += 4096) for (let x = 0; x < width; x += 4096) {
        const tile = new PNG({ width: Math.min(4096, width - x), height: Math.min(4096, height - y) });
        PNG.bitblt(image, tile, x, y, tile.width, tile.height, 0, 0);
        const dest = `ui/tiles/${file.replaceAll('/', '_')}-${x}-${y}.png`;
        await mkdir(path.dirname(path.join(output, dest)), { recursive: true });
        await writeFile(path.join(output, dest), PNG.sync.write(tile));
        pages.push({ path: 'res://assets/' + dest, x, y, width: tile.width, height: tile.height });
      }
    }
    ui.push({ name: file, width, height, pages });
  }
  await writeFile(path.join(output, 'ui-catalog.json'), JSON.stringify(ui));
  let cursor = 220;
  for (const entry of worldEntries) {
    const bounds = await modelBounds(path.join(project, entry.path.replace('res://', '')), root);
    for (const attachment of entry.attachments ?? []) {
      const other = await modelBounds(path.join(project, attachment.replace('res://', '')), root);
      for (let axis = 0; axis < 3; axis++) {
        bounds.min[axis] = Math.min(bounds.min[axis], other.min[axis]);
        bounds.max[axis] = Math.max(bounds.max[axis], other.max[axis]);
      }
    }
    entry.geometry_bounds = bounds;
    const width = bounds.max[0] - bounds.min[0];
    entry.x = cursor + width / 2;
    cursor += Math.max(width, 80) + 140;
  }
  await writeFile(path.join(output, 'integration-sources.json'), JSON.stringify([
    { name: '原版人物 · 原骨骼与32段动作', status: '运行接入', url: 'https://github.com/Burned-Games/W40K-TLM/tree/d78a98b3c06891b161398a053e99c3fc1c6fabab/W40K-TLM/models/FinalPlayer/player_ultramarine' },
    { name: '原版世界 · 三套建筑与附属构件', status: '运行接入', url: 'https://github.com/Burned-Games/W40K-TLM/tree/d78a98b3c06891b161398a053e99c3fc1c6fabab/W40K-TLM/assetDressing' },
    { name: '原版界面 · 所有图像可预览', status: '菜单、设置、加载、HUD运行；战斗专用界面为预览', url: 'https://github.com/Burned-Games/W40K-TLM/tree/d78a98b3c06891b161398a053e99c3fc1c6fabab/W40K-TLM/ui' },
    { name: '原生触屏摇杆 · 官方实现', status: '运行接入', url: 'https://github.com/MarcoFazioRandom/Virtual-Joystick-Godot/tree/b90891ee990881757105883677adbb619f4c319c' },
    { name: `KinemIQ · ${additionalMotions}段原始动作`, status: '在原配骨骼模型上播放，不替换战锤人物', url: 'https://github.com/Kinemiq/free-game-animations/releases/tag/v1.0' },
    { name: '原版多层建筑 · 两套实例', status: '运行接入', url: 'https://github.com/dottyboy/BlenderLevelArchitect/tree/660e2113a2987a172f001a95d305e303b6a2aad9/examples/godot_tilemap_demo' },
    ...Object.entries(JSON.parse(await readFile(path.join(root, 'SOURCE-MANIFEST.json')))).map(([id, item]) => ({ name: ({ astartes: '阿斯塔特人物与圣堂', 'generic-assets': '人类战士、动作与护甲', interiors: '建筑室内源工程', castle: '城堡源工程', ruins: '废墟源工程', architecture: '建筑工具源工程', world: '世界生成源工程', armor: '护甲工具源工程' })[id], status: ['astartes', 'generic-assets', 'interiors'].includes(id) ? '已接入已有模型和动作；保留作者工程' : '保留原始创作源码；不是可直接运行的游戏模型', url: `https://github.com/${item.repo}/tree/${item.commit}` })),
    { name: 'GDQuest 第三人称候选', status: '候选参考：不与现有控制器重复启用', url: 'https://github.com/gdquest-demos/godot-4-3d-third-person-controller/tree/b3bd6e81084f568be8aa44a69a0c2b1e52e806b3' },
    { name: 'Phantom Camera 镜头候选', status: '候选参考：保留既有镜头，避免两套跟随互相覆盖', url: 'https://github.com/ramokz/phantom-camera/tree/eca3b05b2124e6936b284b170eacd981b57da414' },
  ], null, 2));
  console.log(`INTEGRATIONS_STAGED originalCharacterAnimations=${character.animations.length} UI=${ui.length} regions=${worldEntries.length}`);
}
