import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const project = fileURLToPath(new URL('../', import.meta.url));
const assets = path.resolve(project, '../upstream');
const manifest = JSON.parse(await readFile(path.resolve(project, '../SOURCE-MANIFEST.json'), 'utf8'));
const selected = [
  ['astartes', 'model/SM_tex270k.glb', 'space-marine.glb'],
  ['generic-assets', 'site/studio/public/models/warrior-base-rigged.glb', 'warrior-rig.glb'],
  ['generic-assets', 'site/collections/armor/models/chain_chest-male.glb', 'chain-chest.glb'],
  ['astartes', 'docs/THIRD-PARTY.md', 'space-marine-credits.md'],
  ['astartes', 'LICENSE', 'astartes-license.txt'],
  ['generic-assets', 'LICENSE', 'holokat-license.txt'],
  ['generic-assets', 'licenses/UAL1-License.txt', 'quaternius-credits.txt'],
  ['generic-assets', 'site/studio/public/animations/quaternius-retargeted.json', 'motion.json']
];
const out = path.join(project, 'public/exhibits');
await mkdir(out, { recursive: true });

for (const [source, file, name] of selected) {
  const entry = manifest[source].files.find(row => row.path === file);
  if (!entry) throw new Error('Missing asset manifest entry: ' + source + '/' + file);
  const bytes = await readFile(path.join(assets, source, file));
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== entry.sha256) throw new Error('Asset hash changed: ' + name);
  if (name === 'motion.json') {
    const names = new Set(['Idle_Loop', 'Walk_Loop', 'Jog_Fwd_Loop', 'Jump_Start']);
    const { clips } = JSON.parse(bytes);
    const locomotion = clips.filter(clip => names.has(clip.name));
    if (locomotion.length !== names.size) throw new Error('Missing locomotion clips');
    await writeFile(path.join(out, name), JSON.stringify(locomotion));
  } else {
    await writeFile(path.join(out, name), bytes);
  }
}

const runtimeAssets = JSON.parse(await readFile(path.join(project, 'assets/SOURCES.json'), 'utf8'));
for (const { file, sha256 } of runtimeAssets) {
  const bytes = await readFile(path.join(project, 'assets', file));
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) {
    throw new Error('Runtime asset hash changed: ' + file);
  }
  await writeFile(path.join(out, file), bytes);
}
const helpers = JSON.parse(await readFile(path.join(project, 'public/engine/SOURCES.json'), 'utf8'));
for (const { file, sha256 } of helpers) {
  const bytes = await readFile(path.join(project, 'public/engine', file));
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) {
    throw new Error('Engine helper hash changed: ' + file);
  }
}
const engineDir = path.join(project, 'node_modules/playcanvas');
await copyFile(path.join(engineDir, 'build/playcanvas.min.mjs'), path.join(project, 'public/engine/playcanvas.min.mjs'));
await copyFile(path.join(engineDir, 'LICENSE'), path.join(project, 'public/engine/LICENSE'));
console.log('Verified original archive assets and staged the complete PlayCanvas release.');
await import('./stage-ui.mjs');
