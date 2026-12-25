import { execFile, spawn } from 'node:child_process';
import { mkdtemp, open, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Artifact, Run } from './select.ts';

export type Exec = (args: string[]) => Promise<string>;
export type Download = (args: string[], path: string) => Promise<void>;

export type Gh = {
  listRuns(repo: string, workflow: string): Promise<Run[]>;
  listArtifacts(repo: string, runId: number): Promise<Artifact[]>;
  downloadStats(repo: string, runId: number, artifactName: string): Promise<unknown>;
};

type GhRun = { databaseId: number; attempt: number; conclusion: string; event: string; createdAt: string; url: string };
type GhArtifact = { id: number; name: string; expired: boolean; created_at: string };

const RUN_LIMIT = '50';
const REPORT_PATH = 'test-results/test-results.json';
const UNZIP_NO_MATCH = 11;

export const ghExec: Exec = (args) =>
  new Promise((resolve, reject) => {
    execFile('gh', args, { maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout);
    });
  });

// Sends the output straight to a file. Artifact zips are binary and can be larger than the buffer in ghExec.
export async function runToFile(command: string, args: string[], path: string): Promise<void> {
  const file = await open(path, 'w');
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(command, args, { stdio: ['ignore', file.fd, 'pipe'] });
      let stderr = '';
      child.stderr!.setEncoding('utf8').on('data', (chunk: string) => {
        stderr += chunk;
      });
      child.on('error', reject);
      child.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(stderr.trim() || `${command} stopped with exit code ${code}`));
      });
    });
  } finally {
    await file.close();
  }
}

export const ghDownload: Download = (args, path) => runToFile('gh', args, path);

// Takes only the report out of the zip. Extracting everything fails on macOS when two names differ only by letter case.
// Returns false when the zip has no report.
const extractReport = (zip: string, dir: string, artifactName: string): Promise<boolean> =>
  new Promise((resolve, reject) => {
    execFile('unzip', ['-qq', '-o', zip, REPORT_PATH, '-d', dir], (error, _stdout, stderr) => {
      if (!error) resolve(true);
      else if (error.code === UNZIP_NO_MATCH) resolve(false);
      else reject(new Error(`Could not read ${artifactName}: ${stderr.trim() || error.message}`));
    });
  });

// `repo` is always "owner/name". `exec` is replaceable so tests never call the real gh.
export function createGh(branch: string, exec: Exec = ghExec, download: Download = ghDownload): Gh {
  const artifactsOf = async (repo: string, runId: number, filter = ''): Promise<GhArtifact[]> =>
    (JSON.parse(await exec(['api', `repos/${repo}/actions/runs/${runId}/artifacts?per_page=100${filter}`])) as { artifacts: GhArtifact[] }).artifacts;

  return {
    async listRuns(repo, workflow) {
      const out = await exec([
        'run', 'list',
        '--repo', repo,
        '--workflow', workflow,
        '--branch', branch,
        '--limit', RUN_LIMIT,
        '--json', 'databaseId,attempt,conclusion,event,createdAt,url',
      ]);
      return (JSON.parse(out) as GhRun[]).map((run) => ({
        id: run.databaseId,
        attempt: run.attempt,
        conclusion: run.conclusion,
        event: run.event,
        createdAt: run.createdAt,
        url: run.url,
      }));
    },

    async listArtifacts(repo, runId) {
      return (await artifactsOf(repo, runId)).map((artifact) => ({
        id: artifact.id,
        name: artifact.name,
        expired: artifact.expired,
        createdAt: artifact.created_at,
      }));
    },

    // Returns the report's `stats` block, or null when the report or the block is absent.
    async downloadStats(repo, runId, artifactName) {
      const found = (await artifactsOf(repo, runId, `&name=${encodeURIComponent(artifactName)}`)).find((item) => item.name === artifactName);
      if (!found) throw new Error(`Artifact not found: ${artifactName}`);
      const dir = await mkdtemp(join(tmpdir(), 'qack-pulse-'));
      try {
        const zip = join(dir, 'artifact.zip');
        await download(['api', `repos/${repo}/actions/artifacts/${found.id}/zip`], zip);
        if (!(await extractReport(zip, dir, artifactName))) return null;
        try {
          const report = JSON.parse(await readFile(join(dir, REPORT_PATH), 'utf8'));
          return report?.stats ?? null;
        } catch {
          return null;
        }
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
  };
}

export async function checkGh(exec: Exec = ghExec): Promise<void> {
  try {
    await exec(['--version']);
  } catch {
    throw new Error('GitHub CLI (gh) was not found. Install it with: brew install gh');
  }
  try {
    await exec(['auth', 'status']);
  } catch {
    throw new Error('GitHub CLI (gh) is not logged in. Run: gh auth login');
  }
}
