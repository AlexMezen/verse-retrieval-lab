import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

const root = resolve(import.meta.dirname, '..', '..');

export const projectPath = (path: string): string => resolve(root, path);

export const sha256 = (content: Uint8Array): string =>
  createHash('sha256').update(content).digest('hex');

export async function readBytes(path: string): Promise<Uint8Array> {
  return new Uint8Array(await readFile(projectPath(path)));
}

export async function readText(path: string): Promise<string> {
  return readFile(projectPath(path), 'utf8');
}

export async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readText(path));
}

export async function readGzipText(path: string): Promise<string> {
  return gunzipSync(await readBytes(path)).toString('utf8');
}

export async function writeOutput(path: string, content: string | Uint8Array): Promise<void> {
  await mkdir(dirname(projectPath(path)), { recursive: true });
  await writeFile(projectPath(path), content);
}

export const toJsonFile = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
