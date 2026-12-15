import { Config } from '@oclif/core';
import { vi } from 'vitest';

// Normalize env so tests don't inherit real linking values
delete process.env.INSTANCE_ID;
delete process.env.ORG_ID;
delete process.env.PROJECT_ID;

export const MOCK_CLOUD_IDS = {
  instanceId: '699f191ade6e1187bd89815b',
  orgId: '4ffabc821ea10f9b2a000001',
  projectId: '699ef9c371c56d0007320543'
} as const;

export const MOCK_CLOUD_CONFIG: routes.InstanceConfigResponse = {
  config: {
    region: 'us',
    replication: {
      connections: [
        {
          type: ConnectionType.MONGODB,
          uri: 'mongodb://user:pass@host/db'
        }
      ]
    }
  },
  id: MOCK_CLOUD_IDS.instanceId,
  name: 'test-instance',
  org_id: MOCK_CLOUD_IDS.orgId,
  program_version: {
    channel: 'stable'
  },
  project_id: MOCK_CLOUD_IDS.projectId
} as const;

export const managementClientMock = {
  compact: vi.fn(),
  createInstance: vi.fn(),
  deactivateInstance: vi.fn(),
  deployInstance: vi.fn(),
  destroyInstance: vi.fn(),
  generateDevToken: vi.fn(),
  getInstance: vi.fn(),
  getInstanceConfig: vi.fn(),
  getInstanceDiagnostics: vi.fn(),
  getInstanceStatus: vi.fn(),
  listRegions: vi.fn(),
  testConnection: vi.fn(),
  validateSyncRules: vi.fn(),
  validateToken: vi.fn()
};

export function resetManagementClientMocks(): void {
  for (const mockFn of Object.values(managementClientMock)) {
    mockFn.mockReset();
  }

  managementClientMock.compact.mockRejectedValue(new Error('mock compact failure'));
  managementClientMock.createInstance.mockResolvedValue({ id: MOCK_CLOUD_IDS.instanceId });
  managementClientMock.getInstance.mockResolvedValue({
    app_id: MOCK_CLOUD_IDS.projectId,
    id: MOCK_CLOUD_IDS.instanceId,
    name: 'test-instance',
    org_id: MOCK_CLOUD_IDS.orgId
  });
  managementClientMock.destroyInstance.mockRejectedValue(new Error('mock destroy failure'));
  managementClientMock.deactivateInstance.mockRejectedValue(new Error('mock deactivate failure'));
  managementClientMock.deployInstance.mockRejectedValue(new Error('mock deploy failure'));
  managementClientMock.generateDevToken.mockRejectedValue(new Error('mock generateDevToken failure'));
  managementClientMock.getInstanceConfig.mockRejectedValue(new Error('mock getInstanceConfig failure'));
  managementClientMock.getInstanceStatus.mockRejectedValue(new Error('mock getInstanceStatus failure'));
  managementClientMock.listRegions.mockResolvedValue({ regions: [{ name: 'us' }] });
  managementClientMock.testConnection.mockResolvedValue({
    configuration: { success: true },
    connection: { reachable: true, success: true },
    success: true
  });
  managementClientMock.validateSyncRules.mockResolvedValue({ errors: [] });
  managementClientMock.validateToken.mockRejectedValue(new Error('mock validateToken failure'));
}

resetManagementClientMocks();

class MockPowerSyncManagementClient {
  constructor() {
    // eslint-disable-next-line no-constructor-return
    return managementClientMock;
  }
}

// Mocked for core-api usages
vi.mock('../../packages/cli-core/dist/clients/create-cloud-client.js', async () => ({
  createCloudClient: () => managementClientMock
}));

// Mocked for usages in this package's imports.
vi.mock('@powersync/cli-core', async () => {
  const actual = await vi.importActual('@powersync/cli-core');
  return {
    ...actual,
    createCloudClient: () => managementClientMock
  };
});
vi.mock('@powersync/management-client', () => ({
  PowerSyncManagementClient: MockPowerSyncManagementClient
}));

import { ConnectionType, routes } from '@powersync/management-types';

import { root } from './helpers/root.js';

/**
 * Load Config from package root so runCommand uses the correct root.
 * Fails fast if config cannot be loaded.
 */
await Config.load({ root });
