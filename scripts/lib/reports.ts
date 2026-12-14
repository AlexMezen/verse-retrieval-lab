import { execFileSync } from 'node:child_process';
import { projectPath, readText, writeOutput } from './files';

export function currentCommit(): string {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: projectPath('.'),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unknown';
  }
}

async function readIfPresent(path: string): Promise<string | undefined> {
  try {
    return await readText(path);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
}

export async function stale(files: ReadonlyMap<string, string>): Promise<readonly string[]> {
  const outdated: string[] = [];
  for (const [path, content] of files) {
    if ((await readIfPresent(path)) !== content) {
      outdated.push(path);
    }
  }
  return outdated;
}

export async function publishReports(
  files: ReadonlyMap<string, string>,
  mode: 'write' | 'check',
): Promise<void> {
  const outdated = await stale(files);
  if (mode === 'check') {
    if (outdated.length > 0) {
      console.error(`Out of date: ${outdated.join(', ')}. Run npm run eval and npm run sweep.`);
      process.exitCode = 1;
    } else {
      console.log('Reports match the code and data.');
    }
    return;
  }
  for (const path of outdated) {
    await writeOutput(path, files.get(path) ?? '');
  }
  console.log(outdated.length > 0 ? `Wrote ${outdated.join(', ')}` : 'Reports unchanged.');
}
