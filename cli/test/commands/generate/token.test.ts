import { Config } from '@oclif/core';
import { captureOutput } from '@oclif/test';
import { CLI_FILENAME, SERVICE_FILENAME } from '@powersync/cli-core';
import * as jose from 'jose';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import GenerateToken from '../../../src/commands/generate/token.js';
import { root } from '../../helpers/root.js';
import { managementClientMock, MOCK_CLOUD_IDS, resetManagementClientMocks } from '../../setup.js';

const SELF_HOSTED_SERVICE_YAML = `_type: self-hosted
storage:
  type: mongodb
  uri: mongodb://localhost:27017/powersync
client_auth:
  jwks:
    keys:
      - kty: oct
        alg: HS256
        kid: test-key
        k: dGVzdC1zZWNyZXQtdGhhdC1pcy1sb25nLWVub3VnaC0zMmJ5dGVz
`;

describe('generate token', () => {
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
    tmpDir = mkdtempSync(join(tmpdir(), 'generate-token-test-'));
    process.chdir(tmpDir);
    projectDir = join(tmpDir, 'powersync');
    mkdirSync(projectDir);
  });

  afterEach(() => {
    process.chdir(origCwd);
    rmSync(tmpDir, { recursive: true });
  });

  function generateToken(args: string[]) {
    return captureOutput(() => new GenerateToken(args, oclifConfig).run());
  }

  it('signs --claim values into a self-hosted token, as JSON when they parse', async () => {
    writeFileSync(join(projectDir, SERVICE_FILENAME), SELF_HOSTED_SERVICE_YAML);
    writeFileSync(
      join(projectDir, CLI_FILENAME),
      'type: self-hosted\napi_url: https://powersync.example.com\napi_key: test-api-key\n'
    );

    const result = await generateToken(['--subject=alice', '--claim=tenant_id=acme', '--claim=roles=["admin"]']);

    expect(jose.decodeJwt(result.stdout.trim())).toMatchObject({ roles: ['admin'], sub: 'alice', tenant_id: 'acme' });
  });

  it('passes --claim values to the Cloud development token API', async () => {
    writeFileSync(
      join(projectDir, CLI_FILENAME),
      `type: cloud\ninstance_id: ${MOCK_CLOUD_IDS.instanceId}\norg_id: ${MOCK_CLOUD_IDS.orgId}\nproject_id: ${MOCK_CLOUD_IDS.projectId}\n`
    );
    managementClientMock.getInstanceConfig.mockResolvedValue({
      config: { client_auth: { allow_temporary_tokens: true } }
    });
    managementClientMock.generateDevToken.mockResolvedValue({ token: 'dev-token' });

    await generateToken(['--subject=alice', '--claim=tenant_id=acme']);

    expect(managementClientMock.generateDevToken).toHaveBeenCalledWith(
      expect.objectContaining({ claims: { tenant_id: 'acme' }, subject: 'alice' })
    );
  });

  it('refuses a --claim for a claim the token sets itself', async () => {
    const result = await generateToken(['--subject=alice', '--claim=sub=bob']);

    expect(result.error?.message).toContain('--claim cannot set "sub"');
  });

  it('refuses the same --claim name twice', async () => {
    const result = await generateToken(['--subject=alice', '--claim=tenant_id=acme', '--claim=tenant_id=other']);

    expect(result.error?.message).toContain('--claim "tenant_id" is set more than once');
  });
});
