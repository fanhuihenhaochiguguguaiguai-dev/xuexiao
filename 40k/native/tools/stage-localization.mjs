import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export default async function stageLocalization({ output }) {
  execFileSync('python', [fileURLToPath(new URL('./localize-ui.py', import.meta.url)), output], { stdio: 'inherit' });
}
