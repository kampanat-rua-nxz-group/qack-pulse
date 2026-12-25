import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { checkGh, createGh, runToFile } from '../src/gh.ts';
import type { Download, Exec } from '../src/gh.ts';
import { ARTIFACT, REPO, fixture, fixtureText } from './helpers.ts';
import { makeZip } from './zip.ts';

// Records every call and answers with the given handler.
const recorder = (handler: (args: string[]) => Promise<string> | string) => {
  const calls: string[][] = [];
  const exec: Exec = async (args) => {
    calls.push(args);
    return handler(args);
  };
  return { calls, exec };
};

const REPORT = 'test-results/test-results.json';

// Answers the artifact lookup, and fails a full extraction the way gh does when two names clash.
const lookup = (args: string[]): string => {
  if (args[0] === 'run') throw new Error('error extracting zip archive: file exists');
  return fixtureText('artifacts.json');
};

const downloader = (content: Buffer) => {
  const calls: { args: string[]; path: string }[] = [];
  const download: Download = async (args, path) => {
    calls.push({ args, path });
    await writeFile(path, content);
  };
  return { calls, download };
};

const statsFrom = (content: Buffer): Promise<unknown> =>
  createGh('main', recorder(lookup).exec, downloader(content).download).downloadStats(REPO, 102, ARTIFACT.name);

test('listRuns asks gh for the branch runs of one workflow and maps the fields', async () => {
  const { calls, exec } = recorder(() => fixtureText('runs.json'));
  const runs = await createGh('main', exec).listRuns(REPO, 'regression.yaml');
  assert.deepEqual(calls[0], [
    'run', 'list',
    '--repo', REPO,
    '--workflow', 'regression.yaml',
    '--branch', 'main',
    '--limit', '50',
    '--json', 'databaseId,attempt,conclusion,event,createdAt,url',
  ]);
  assert.deepEqual(runs[1], {
    id: 102,
    attempt: 1,
    conclusion: 'success',
    event: 'schedule',
    createdAt: '2026-10-12T03:33:42Z',
    url: `https://github.com/${REPO}/actions/runs/102`,
  });
});

test('listArtifacts reads the run artifacts and maps the fields', async () => {
  const { calls, exec } = recorder(() => fixtureText('artifacts.json'));
  const artifacts = await createGh('main', exec).listArtifacts(REPO, 102);
  assert.deepEqual(calls[0], ['api', `repos/${REPO}/actions/runs/102/artifacts?per_page=100`]);
  assert.deepEqual(artifacts, [
    { id: 9001, name: 'report-merchant-102-418-1', expired: false, createdAt: '2026-10-12T03:35:52Z' },
    { id: 9003, name: 'report-onboard-102-418-1', expired: true, createdAt: '2026-10-12T03:36:43Z' },
  ]);
});

test('downloadStats finds the artifact by name, reads its stats block, and deletes the temporary folder', async () => {
  const { calls, exec } = recorder(lookup);
  const zip = downloader(makeZip([[REPORT, fixtureText('test-results.json')]]));
  const stats = await createGh('main', exec, zip.download).downloadStats(REPO, 102, ARTIFACT.name);
  assert.deepEqual(calls, [['api', `repos/${REPO}/actions/runs/102/artifacts?per_page=100&name=${ARTIFACT.name}`]]);
  assert.deepEqual(zip.calls[0].args, ['api', `repos/${REPO}/actions/artifacts/9001/zip`]);
  assert.deepEqual(stats, fixture('test-results.json').stats);
  assert.equal(existsSync(dirname(zip.calls[0].path)), false);
});

test('downloadStats reads the report when other files differ only by letter case', async () => {
  const stats = await statsFrom(
    makeZip([
      ['test-results/evidence/address-LOCA/01.txt', 'a'],
      ['test-results/evidence/address-loca/01.txt', 'b'],
      [REPORT, fixtureText('test-results.json')],
    ]),
  );
  assert.deepEqual(stats, fixture('test-results.json').stats);
});

test('downloadStats returns null when the report is absent, unreadable, or has no stats', async () => {
  assert.equal(await statsFrom(makeZip([['other.txt', '']])), null);
  assert.equal(await statsFrom(makeZip([[REPORT, '{ not json']])), null);
  assert.equal(await statsFrom(makeZip([[REPORT, '{"suites":[]}']])), null);
});

test('downloadStats fails when the zip is damaged', async () => {
  await assert.rejects(statsFrom(Buffer.from('not a zip')), /Could not read report-merchant-102-418-1/);
});

test('downloadStats fails when the run has no artifact with that name', async () => {
  const gh = createGh('main', recorder(lookup).exec, downloader(Buffer.alloc(0)).download);
  await assert.rejects(gh.downloadStats(REPO, 102, 'missing'), /Artifact not found: missing/);
});

test('downloadStats fails when the download fails and still deletes the temporary folder', async () => {
  let folder = '';
  const download: Download = async (_args, path) => {
    folder = dirname(path);
    throw new Error('HTTP 502');
  };
  await assert.rejects(createGh('main', recorder(lookup).exec, download).downloadStats(REPO, 102, ARTIFACT.name), /HTTP 502/);
  assert.notEqual(folder, '');
  assert.equal(existsSync(folder), false);
});

test('runToFile writes the raw output bytes to the file', async () => {
  const path = join(mkdtempSync(join(tmpdir(), 'qack-pulse-test-')), 'out.bin');
  await runToFile(process.execPath, ['-e', 'process.stdout.write(Buffer.from([0, 255, 128, 10]))'], path);
  assert.deepEqual([...readFileSync(path)], [0, 255, 128, 10]);
});

test('runToFile fails with the message from stderr, or when the command is missing', async () => {
  const path = join(mkdtempSync(join(tmpdir(), 'qack-pulse-test-')), 'out.bin');
  await assert.rejects(runToFile(process.execPath, ['-e', 'process.stderr.write("HTTP 404"); process.exitCode = 1'], path), /HTTP 404/);
  await assert.rejects(runToFile('qack-no-such-command', [], path), /ENOENT/);
});

test('checkGh passes when gh is installed and logged in', async () => {
  const { calls, exec } = recorder(() => '');
  await checkGh(exec);
  assert.deepEqual(calls, [['--version'], ['auth', 'status']]);
});

test('checkGh explains how to install gh when it is missing', async () => {
  const { exec } = recorder(() => {
    throw new Error('spawn gh ENOENT');
  });
  await assert.rejects(checkGh(exec), /was not found\. Install it with: brew install gh/);
});

test('checkGh explains how to log in when gh has no session', async () => {
  const { exec } = recorder((args) => {
    if (args[0] === 'auth') throw new Error('not logged in');
    return '';
  });
  await assert.rejects(checkGh(exec), /is not logged in\. Run: gh auth login/);
});
