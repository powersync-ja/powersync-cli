import { Config } from '@oclif/core';
import { captureOutput } from '@oclif/test';
import { CLI_FILENAME } from '@powersync/cli-core';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import ValidateToken from '../../../src/commands/validate/token.js';
import { root } from '../../helpers/root.js';
import { managementClientMock, MOCK_CLOUD_IDS, resetManagementClientMocks } from '../../setup.js';

describe('validate token', () => {
  let oclifConfig: Config;
  let origCwd: string;
  let projectDir: string;
  let tmpDir: string;

  beforeAll(async () => {
    oclifConfig = await Config.load({ root });
  });

  beforeEach(() => {
    resetManagementClientMocks();
    origCwd = process.cwd();
    tmpDir = mkdtempSync(join(tmpdir(), 'validate-token-test-'));
    process.chdir(tmpDir);
    projectDir = join(tmpDir, 'powersync');
    mkdirSync(projectDir);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.chdir(origCwd);
    rmSync(tmpDir, { recursive: true });
  });

  function validateToken(args: string[]) {
    return captureOutput(() => new ValidateToken(args, oclifConfig).run());
  }

  it('prints why the Cloud instance rejects a token and exits with 1', async () => {
    writeFileSync(
      join(projectDir, CLI_FILENAME),
      `type: cloud\ninstance_id: ${MOCK_CLOUD_IDS.instanceId}\norg_id: ${MOCK_CLOUD_IDS.orgId}\nproject_id: ${MOCK_CLOUD_IDS.projectId}\n`
    );
    managementClientMock.getInstanceStatus.mockResolvedValue({ provisioned: true });
    managementClientMock.validateToken.mockResolvedValue({
      error: { code: 'PSYNC_S2101', description: 'Could not find an appropriate key in the keystore' },
      valid: false
    });

    const result = await validateToken(['--token=Bearer header.payload.signature']);

    expect(managementClientMock.validateToken).toHaveBeenCalledWith(
      expect.objectContaining({ id: MOCK_CLOUD_IDS.instanceId, token: 'header.payload.signature' })
    );
    expect(result.stdout).toContain('PSYNC_S2101: Could not find an appropriate key in the keystore');
    expect(result.error?.oclif?.exit).toBe(1);
  });

  it('says a self-hosted PowerSync Service is too old when it has no route to validate tokens', async () => {
    writeFileSync(
      join(projectDir, CLI_FILENAME),
      'type: self-hosted\napi_url: https://powersync.example.com\napi_key: test-api-key\n'
    );
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      Response.json(
        { error: { code: 'PSYNC_S2002', description: 'The path does not exist on this server', status: 404 } },
        { status: 404 }
      )
    );

    const result = await validateToken(['--token=header.payload.signature']);

    expect(result.error?.message).toContain('too old to validate tokens');
  });
});
