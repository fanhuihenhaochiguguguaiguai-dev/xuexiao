import { cp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const project = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(project, '..');
const require = createRequire(path.join(root, 'exhibition/package.json'));
const { PNG } = require('pngjs');
const output = path.join(project, 'assets');
await mkdir(output, { recursive: true });
await mkdir(path.join(project, 'acquisition'), { recursive: true });
await writeFile(path.join(project, 'acquisition/.gdignore'), '');
const manifest = [];
async function copy(source, relative) {
  const bytes = await readFile(source);
  const dest = path.join(output, relative);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(source, dest);
  manifest.push({ path: relative, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
}
for (const name of ['cathedral.glb', 'marine-playable.glb']) {
  await copy(path.join(root, 'exhibition/assets', name), 'models/' + name);
}
await copy(path.join(root, 'upstream/generic-assets/site/studio/public/models/warrior-base-rigged.glb'), 'models/warrior.glb');
await copy(path.join(root, 'upstream/generic-assets/site/studio/public/animations/quaternius-retargeted.json'), 'motions.json');
for (const name of ['masonry-diff.jpg', 'masonry-nor_gl.jpg', 'masonry-rough.jpg', 'paving-diff.jpg', 'paving-nor_gl.jpg', 'paving-rough.jpg', 'courtyard-sky.hdr']) {
  await copy(path.join(root, 'exhibition/public/exhibits', name), 'environment/' + name);
}
for (const name of await readdir(path.join(root, 'exhibition/assets/ui-audio'))) {
  if (name.endsWith('.wav')) await copy(path.join(root, 'exhibition/assets/ui-audio', name), 'audio/' + name);
}
// Godot's native Vorbis decoder uses original music transcoded for playback.
const baseAudio = 'https://raw.githubusercontent.com/Burned-Games/W40K-TLM/d78a98b3c06891b161398a053e99c3fc1c6fabab/Wwise%20Project/Originals/SFX/';
for (const [name, hash] of [['mainMenu_music','5169401ec8176f44e6cbde2a84bcb1a43c07d99b'], ['ExploringMusic','3948e9012b4e22847d4f919ffb1904c668784d40']]) {
  const bytes = execFileSync('curl', ['-fsSL', '--retry', '2', baseAudio + name + '.wav'], { maxBuffer: 64 * 1024 * 1024 });
  const gitHash = createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + bytes.length + '\0'), bytes])).digest('hex');
  if (gitHash !== hash) throw new Error('Music source changed');
  const temp = path.join(project, 'acquisition');
  await mkdir(temp, { recursive: true });
  const wav = path.join(temp, name + '.wav');
  await writeFile(wav, bytes);
  execFileSync('ffmpeg', ['-y', '-nostdin', '-v', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '6', path.join(output, 'audio', name + '.ogg')]);
}
const uiRoot = path.join(root, 'ui-upstream/W40K-TLM/ui');
const uiFiles = ['Default/spritesheet_purityseal.png', 'Default/spritesheet_Title_in_out.png',
  'Default/Boton_seleccionado2.png', 'Default/spritesheet_ButtonSelectedInOut2.png', 'Pause/Pause_Scene.png',
  'Pause/Controls(1).png', 'Settings default/Screen_Settings (1).png', 'Settings default/Return_Icon.png',
  'Settings default/Thumb_Settings.png', 'Settings default/Fullscreen_False.png', 'Settings default/Fullscreen_True.png',
  'Loading/loadingScreen.png', 'Loading/spritesheetloadingpuntos.png', 'New_HUD/Barra.png',
  'New_HUD/Weapon_Box.png', 'New_HUD/NotificationNewZone.png', 'New_HUD/Dialog.png'];
for (const name of uiFiles) {
  if (name.startsWith('Default/spritesheet_') && !name.includes('Button')) continue;
  await copy(path.join(uiRoot, name), 'ui/' + name);
}
await mkdir(path.join(output, 'ui/cells'), { recursive: true });
for (const [name, file, x, y, w, h] of [
  ['Base', 'Default/spritesheet_purityseal.png', 3474, 5400, 579, 1080],
  ['Logo', 'Default/spritesheet_Title_in_out.png', 0, 0, 1154, 508]
]) {
  const image = PNG.sync.read(await readFile(path.join(uiRoot, file)));
  const frame = new PNG({ width: w, height: h });
  PNG.bitblt(image, frame, x, y, w, h, 0, 0);
  await writeFile(path.join(output, 'ui/cells', name + '.png'), PNG.sync.write(frame));
}
// Preserve source texel resolution while keeping every GPU page below 4096px.
const animationSource = JSON.parse(await readFile(path.join(root, 'pipeline-sources/40k_lobby_source_pipeline_v2/animations.json'), 'utf8'));
const atlasPages = new Map();
const lobbyClips = {};
const bands = [[350, 416], [435, 518], [535, 620], [635, 720], [735, 819], [834, 918], [920, 1080]];
function localizeParchment(frame) {
  for (const [top, bottom] of bands) {
    for (let y = top; y < Math.min(bottom, frame.height); y++) {
      for (let x = 65; x < frame.width - 45; x++) {
        const i = (y * frame.width + x) * 4;
        const sample = ((top - 3) * frame.width + x) * 4;
        const last = ((Math.min(bottom + 2, frame.height - 1)) * frame.width + x) * 4;
        if (frame.data[i + 3] < 230 || frame.data[sample + 3] < 230) continue;
        const alpha = Math.min(1, Math.max(0, (frame.data[sample + 1] - frame.data[i + 1] - 5) / 15));
        const feather = Math.max(0, Math.min(1, (x - 65) / 12, (frame.width - 46 - x) / 12, (y - top) / 3, (bottom - 1 - y) / 3));
        const blend = (y - top) / (bottom - top);
        const end = frame.data[last + 3] < 230 || frame.data[last + 1] < frame.data[sample + 1] - 28 ? sample : last;
        for (let c = 0; c < 3; c++) {
          const paper = frame.data[sample + c] * (1 - blend) + frame.data[end + c] * blend;
          frame.data[i + c] += (paper - frame.data[i + c]) * Math.max(alpha, feather);
        }
      }
    }
  }
}
await mkdir(path.join(output, 'ui/animation'), { recursive: true });
for (const clip of animationSource.animations) {
  const [width, height] = clip.frame;
  let pages = atlasPages.get(clip.texture);
  const columns = Math.floor(4096 / width);
  const rows = Math.floor(4096 / height);
  const capacity = columns * rows;
  if (!pages) {
    const sheet = PNG.sync.read(await readFile(path.join(root, 'ui-upstream/W40K-TLM', clip.texture)));
    const count = clip.grid[0] * clip.grid[1];
    pages = [];
    for (let start = 0; start < count; start += capacity) {
      const page = new PNG({ width: columns * width, height: Math.min(rows, Math.ceil((count - start) / columns)) * height });
      for (let i = start; i < Math.min(start + capacity, count); i++) {
        const frame = new PNG({ width, height });
        PNG.bitblt(sheet, frame, (i % clip.grid[0]) * width, Math.floor(i / clip.grid[0]) * height, width, height, 0, 0);
        if (clip.name.startsWith('parchment')) localizeParchment(frame);
        const cell = i - start;
        PNG.bitblt(frame, page, 0, 0, width, height, (cell % columns) * width, Math.floor(cell / columns) * height);
      }
      const file = 'ui/animation/' + path.basename(clip.texture, '.png') + '-' + start + '.png';
      await writeFile(path.join(output, file), PNG.sync.write(page));
      pages.push('res://assets/' + file);
    }
    atlasPages.set(clip.texture, pages);
  }
  lobbyClips[clip.name] = { frame: clip.frame, indices: clip.indices, fps: clip.fps,
    delay: clip.delay_seconds ?? 0, columns, capacity, pages };
}
await writeFile(path.join(output, 'lobby-animation.json'), JSON.stringify(lobbyClips));
const chineseFont = execFileSync('curl', ['-fsSL', '--retry', '2', 'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-Regular.otf'], { maxBuffer: 40 * 1024 * 1024 });
await writeFile(path.join(output, 'Chinese.otf'), chineseFont);
await copy(path.join(root, 'exhibition/public/ui-font/LICENSE.txt'), 'licenses/FONT.txt');
await copy(path.join(root, 'ui-upstream/LICENSE'), 'licenses/BURNED-GAMES.txt');
await copy(path.join(root, 'upstream/astartes/docs/THIRD-PARTY.md'), 'licenses/ASTARTES.md');
await copy(path.join(root, 'upstream/astartes/LICENSE'), 'licenses/ASTARTES-LICENSE.txt');
await copy(path.join(root, 'upstream/castle/LICENSE'), 'licenses/CASTLE.txt');
await copy(path.join(root, 'upstream/generic-assets/licenses/UAL1-License.txt'), 'licenses/UAL1.txt');
await copy(path.join(root, 'upstream/generic-assets/LICENSE'), 'licenses/HOLOKAT.txt');

const acquired = process.argv[2] ?? path.join(project, 'acquisition/world');
if (!process.argv[2]) execFileSync('python', [path.join(root, 'pipeline-sources/40k_world_pipeline_v1/fetch.py'), '--output', acquired, '--only', 'last-marine-world'], { stdio: 'inherit' });
const upstream = path.join(acquired, 'upstream/last-marine-world');
const levels = [
  ['巢都', 'W40K-TLM/assetDressing/nivel1/cleanGLTF_final/LEVEL1GLTF.gltf'],
  ['工业区', 'W40K-TLM/assetDressing/nivel2/cleanGLTF_final_final/AssetDressingLevel2GLTFPREPPED.gltf'],
  ['要塞', 'W40K-TLM/assetDressing/nivel3/cleanGLTF_final/LEVEL3_FINAL_GLTF.gltf']
];
const propRoot = path.join(upstream, 'W40K-TLM/models');
const propEntries = await readdir(propRoot, { recursive: true, withFileTypes: true });
const props = propEntries.filter(entry => entry.isFile() && entry.name.endsWith('.gltf'))
  .map(entry => path.relative(upstream, path.join(entry.parentPath, entry.name))).sort();
for (const file of [...levels.map(([, file]) => file), ...props]) {
  const model = JSON.parse(await readFile(path.join(upstream, file), 'utf8'));
  const dependencies = [...model.buffers ?? [], ...model.images ?? []].map(item => item.uri).filter(uri => uri && !uri.startsWith('data:'));
  for (const dep of [file, ...dependencies.map(uri => path.posix.join(path.posix.dirname(file), decodeURIComponent(uri)))]) {
    if (!path.resolve(upstream, dep).startsWith(upstream + path.sep)) throw new Error('Invalid dependency path');
    await copy(path.join(upstream, dep), 'world/' + dep);
  }
}
const exhibitEntries = props.map(file => ({
  name: path.basename(file, '.gltf'), path: 'res://assets/world/' + file
}));
const armorRoot = path.join(root, 'upstream/generic-assets/site/collections/armor/models');
for (const name of (await readdir(armorRoot)).filter(file => file.endsWith('.glb')).sort()) {
  await copy(path.join(armorRoot, name), 'armor/' + name);
  exhibitEntries.push({ name: path.basename(name, '.glb'), path: 'res://assets/armor/' + name });
}
await writeFile(path.join(output, 'props.json'), JSON.stringify(exhibitEntries));
const worldEntries = levels.map(([name, file], index) => ({ name, path: 'res://assets/world/' + file, x: (index + 1) * 340 }));
await readFile(path.join(project, 'art/palace/palace.gltf'));
worldEntries.push({ name: '宫殿', path: 'res://art/palace/palace.gltf', x: 1360 });
await writeFile(path.join(output, 'world.json'), JSON.stringify(worldEntries));
// Include generated music, sprite cells and the font in the final audit too.
const allFiles = await readdir(output, { recursive: true, withFileTypes: true });
const inventory = [];
for (const entry of allFiles) {
  if (!entry.isFile() || entry.name.endsWith('.import') || entry.name === 'MANIFEST.json') continue;
  const file = path.join(entry.parentPath, entry.name);
  const bytes = await readFile(file);
  inventory.push({ path: path.relative(output, file), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
}
await writeFile(path.join(output, 'MANIFEST.json'), JSON.stringify({
  source: 'W40K-TLM Gold d78a98b3c06891b161398a053e99c3fc1c6fabab',
  originals: manifest, runtime: inventory
}, null, 2));
console.log('Staged original models, complete glTF dependencies, UI and licenses.');
