import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const archive = fileURLToPath(new URL('../../ui-upstream/', import.meta.url));
const output = fileURLToPath(new URL('../public/interface/', import.meta.url));
const { files } = JSON.parse(await readFile(path.join(archive, 'SOURCE-MANIFEST.json'), 'utf8'));
const root = 'W40K-TLM/';
const parse = bytes => JSON.parse(bytes.toString().replace(/(:\s*)(\d{16,})(?=\s*[,}])/g, '$1"$2"'));
const inputs = new Map();
for (const entry of files) {
  const bytes = await readFile(path.join(archive, entry.path));
  if (createHash('sha256').update(bytes).digest('hex') !== entry.sha256) {
    throw new Error('Original UI asset hash changed: ' + entry.path);
  }
  inputs.set(entry.path, bytes);
}

async function stage(file, bytes) {
  const destination = path.join(output, file);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}

const textures = new Map();
for (const [file, bytes] of inputs) {
  if (!file.startsWith(root + 'ui/')) continue;
  if (file.endsWith('.import')) {
    const source = parse(bytes).importData.ptr_wrapper.data.value0;
    textures.set(source.uuid.value0, source.originalPath.value0.replaceAll('\\', '/'));
  } else {
    await stage(file.slice(root.length), bytes);
  }
}
await stage('LICENSE.txt', inputs.get('LICENSE'));

const scenes = {
  menu: ['scenes/mainMenu.TeaScene', ['Base', 'Logo', 'Botones', 'Salida', 'LogoSalida', 'NuevoJuego',
    'Continuar', 'Ajuste', 'Crdts', 'Salir', 'Settings', 'FullScreen', 'Volume', 'FX']],
  settings: ['scenes/settings.TeaScene', ['Settings', 'VolumeText', 'FXText', 'Volume', 'FX']],
  loading: ['scenes/loading.TeaScene', ['Background', 'LoadingGif', 'TextImage']],
  credits: ['scenes/credits.TeaScene', ['EntityCredits', 'Fondo']],
  dialog: ['prefabs/DialogManager.prefab', ['DialogIMG', 'DialogText', 'DialogName']],
  popup: ['prefabs/PopUpManager.prefab', ['PopUpNewZoneIMG', 'PopUpText']]
};
const layout = {};
for (const [name, [file, names]] of Object.entries(scenes)) {
  const scene = parse(inputs.get(root + file));
  const entries = Object.entries(scene.value0).filter(([key]) => key.startsWith('value')).map(([, value]) => value);
  const tags = new Map(entries.flatMap((value, i) => value?.Tag ? [[entries[i - 1], value.Tag]] : []));
  const nodes = {};
  for (let i = 0; i < entries.length; i++) {
    const node = entries[i];
    const tag = tags.get(entries[i - 1]);
    if (!node?.Anchor || !names.includes(tag)) continue;
    const { AnchorMin, AnchorMax, OffsetMin, OffsetMax } = node.Anchor;
    const uid = node.TextureUUID ?? node.HoverTextureUUID ?? node.BackgroundTextureUUID;
    nodes[tag] = {
      texture: textures.get(uid?.value0),
      anchor: [AnchorMin.x, AnchorMin.y, AnchorMax.x, AnchorMax.y],
      offsets: [OffsetMin.x, OffsetMin.y, OffsetMax.x, OffsetMax.y],
      layer: node.Layer,
      fontSize: node.FontSize,
      rect: node.UVRect && [node.UVRect.x, node.UVRect.y, node.UVRect.z, node.UVRect.w]
    };
  }
  for (const tag of names) if (!nodes[tag]) throw new Error('Missing UI node: ' + file + '/' + tag);
  layout[name] = nodes;
}

// Stage the two large atlas cells used by the localized title screen. This
// crops their exact source pixels for the browser and keeps the atlases intact.
for (const [tag, x, y, width, height] of [
  ['Base', 3474, 5400, 579, 1080],
  ['Logo', 0, 0, 1154, 508]
]) {
  const node = layout.menu[tag];
  const atlas = PNG.sync.read(inputs.get(root + node.texture));
  const frame = new PNG({ width, height });
  PNG.bitblt(atlas, frame, x, y, width, height, 0, 0);
  node.cell = 'cells/' + tag + '.png';
  await stage(node.cell, PNG.sync.write(frame));
}

await stage('layout.json', JSON.stringify(layout));
const localized = fileURLToPath(new URL('../assets/ui-audio/', import.meta.url));
for (const file of await readdir(localized)) {
  await stage('audio/' + file, await readFile(path.join(localized, file)));
}
console.log('Verified original UI bytes and exported PlayCanvas layout data.');
