import { Config } from '@oclif/core';
import { captureOutput } from '@oclif/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DockerStart from '../../../plugins/docker/src/commands/docker/start.js';
import {
  formatPublishedAddressUrl,
  resolveStackDashboardUrl
} from '../../../plugins/docker/src/dashboard/resolve-stack-dashboard-url.js';
import { root } from '../helpers/root.js';

vi.mock('node:child_process', async (importOriginal) => ({
  ...(await importOriginal<typeof import('node:child_process')>()),
  execFileSync: vi.fn(),
  execSync: vi.fn(() => '')
}));

const MANAGED_DASHBOARD_COMPOSE = `services:
  powersync:
    image: journeyapps/powersync-service:latest
  dashboard:
    image: powersync/powersync-dashboard:latest
    x-powersync-dashboard: true
    ports:
      - 127.0.0.1:\${PS_DASHBOARD_PORT:-8090}:8080
`;

const NO_DASHBOARD_COMPOSE = `services:
  powersync:
    image: journeyapps/powersync-service:latest
`;

const UNMANAGED_DASHBOARD_COMPOSE = `services:
  powersync:
    image: journeyapps/powersync-service:latest
  dashboard:
    image: grafana/grafana
    ports:
      - 3000:3000
`;

/** Mock docker so `compose port` returns the given output; every other docker call succeeds silently. */
function mockDocker(portOutput: Error | string) {
  vi.mocked(execFileSync).mockImplementation(((_file: string, args: readonly string[]) => {
    if (args.includes('port')) {
      if (portOutput instanceof Error) throw portOutput;
      return portOutput;
    }

    return '';
  }) as typeof execFileSync);
}

async function start(directory: string) {
  const config = await Config.load({ root });
  return captureOutput(() => new DockerStart(['--directory', directory], config).run());
}

const portCalls = () => vi.mocked(execFileSync).mock.calls.filter(([, args]) => args?.includes('port'));

describe('docker start dashboard URL', () => {
  let dir: string;

  const writeCompose = (content: string) => writeFileSync(join(dir, 'docker', 'docker-compose.yaml'), content);

  beforeEach(() => {
    vi.mocked(execFileSync).mockReset();
    dir = mkdtempSync(join(tmpdir(), 'docker-start-dashboard-'));
    mkdirSync(join(dir, 'docker'));
    writeFileSync(join(dir, 'service.yaml'), '_type: self-hosted\n');
    writeFileSync(
      join(dir, 'cli.yaml'),
      'type: self-hosted\napi_url: http://localhost:8080\napi_key: fixture\nplugins:\n  docker:\n    project_name: myproject\n'
    );
  });

  afterEach(() => {
    rmSync(dir, { force: true, recursive: true });
  });

  describe('formatPublishedAddressUrl', () => {
    it.each([
      ['127.0.0.1:8090', 'http://127.0.0.1:8090'],
      ['0.0.0.0:9000', 'http://localhost:9000'],
      ['[::]:8090', 'http://localhost:8090'],
      ['[::1]:8090', 'http://[::1]:8090'],
      ['not-an-address', undefined]
    ])('formats %s', (address, expected) => {
      expect(formatPublishedAddressUrl(address)).toBe(expected);
    });
  });

  describe('resolveStackDashboardUrl', () => {
    it('resolves the published port of the CLI-managed dashboard', () => {
      writeCompose(MANAGED_DASHBOARD_COMPOSE);
      mockDocker('127.0.0.1:9123\n');
      expect(resolveStackDashboardUrl({ projectDirectory: dir, projectName: 'myproject' })).toBe(
        'http://127.0.0.1:9123'
      );
      expect(portCalls()).toHaveLength(1);
      expect(portCalls()[0]![1]).toEqual([
        'compose',
        '-p',
        'myproject',
        '-f',
        join(dir, 'docker', 'docker-compose.yaml'),
        'port',
        'dashboard',
        '8080'
      ]);
    });

    it('uses the first address when several bindings are published', () => {
      writeCompose(MANAGED_DASHBOARD_COMPOSE);
      mockDocker('0.0.0.0:8090\n[::]:8090\n');
      expect(resolveStackDashboardUrl({ projectDirectory: dir })).toBe('http://localhost:8090');
    });

    it.each([
      ['no dashboard service', NO_DASHBOARD_COMPOSE],
      ['a dashboard service the CLI does not manage', UNMANAGED_DASHBOARD_COMPOSE]
    ])('returns undefined without querying docker for %s', (_name, compose) => {
      writeCompose(compose);
      mockDocker('127.0.0.1:8090');
      expect(resolveStackDashboardUrl({ projectDirectory: dir })).toBeUndefined();
      expect(portCalls()).toHaveLength(0);
    });

    it('returns undefined when the port lookup fails', () => {
      writeCompose(MANAGED_DASHBOARD_COMPOSE);
      mockDocker(new Error('no container found for dashboard'));
      expect(resolveStackDashboardUrl({ projectDirectory: dir })).toBeUndefined();
    });
  });

  describe('command output', () => {
    it('prints the dashboard URL after starting a stack with the dashboard', async () => {
      writeCompose(MANAGED_DASHBOARD_COMPOSE);
      mockDocker('127.0.0.1:8090\n');
      const { error, stdout } = await start(dir);
      expect(error).toBeUndefined();
      expect(stdout).toContain('Dashboard is running at');
      expect(stdout).toContain('http://127.0.0.1:8090');
      expect(stdout.indexOf('http://127.0.0.1:8090')).toBeLessThan(stdout.indexOf('powersync status'));
    });

    it('does not mention the dashboard when the stack has none', async () => {
      writeCompose(NO_DASHBOARD_COMPOSE);
      mockDocker('');
      const { error, stdout } = await start(dir);
      expect(error).toBeUndefined();
      expect(stdout).not.toContain('Dashboard');
      expect(stdout).toContain('powersync status');
    });
  });
});
