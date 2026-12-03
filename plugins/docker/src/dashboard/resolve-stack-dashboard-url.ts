import { parseYamlDocumentPreserveTags } from '@powersync/cli-core';
import { existsSync, readFileSync } from 'node:fs';

import {
  type DockerComposeOptions,
  getDockerComposePublishedPort,
  getDockerProjectName,
  resolveComposePath
} from '../api/docker.js';
import { DASHBOARD_CONTAINER_PORT, MANAGED_DASHBOARD } from '../constants.js';

/**
 * True when the project's compose file contains the CLI-managed dashboard service.
 */
export function hasStackDashboard(options: DockerComposeOptions): boolean {
  const composePath = resolveComposePath(options);
  if (!existsSync(composePath)) return false;
  try {
    const compose = parseYamlDocumentPreserveTags(readFileSync(composePath, 'utf8'));
    return compose.getIn(['services', 'dashboard', MANAGED_DASHBOARD]) === true;
  } catch {
    return false;
  }
}

/**
 * Convert a `docker compose port` address (e.g. `127.0.0.1:8090`, `0.0.0.0:8090`, `[::]:8090`) to a browsable URL.
 */
export function formatPublishedAddressUrl(address: string): string | undefined {
  const match = /^(?:\[(?<ipv6>[^\]]+)\]|(?<host>[^:]+)):(?<port>\d+)$/.exec(address);
  if (!match?.groups) return undefined;
  const { host, ipv6, port } = match.groups;
  if (ipv6 !== undefined) {
    return ipv6 === '::' ? `http://localhost:${port}` : `http://[${ipv6}]:${port}`;
  }

  return `http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`;
}

/**
 * Resolve the URL of the running CLI-managed dashboard, or undefined if the stack has no dashboard
 * or its port could not be resolved.
 */
export function resolveStackDashboardUrl(options: DockerComposeOptions): string | undefined {
  if (!hasStackDashboard(options)) return undefined;
  const address = getDockerComposePublishedPort(options, 'dashboard', DASHBOARD_CONTAINER_PORT);
  // `docker compose port` can print one address per line (e.g. IPv4 and IPv6 bindings); use the first.
  const first = address?.split(/\r?\n/)[0]?.trim();
  return first ? formatPublishedAddressUrl(first) : undefined;
}

/**
 * Resolve the URL of the running CLI-managed dashboard for a project directory, using the Compose project
 * name from cli.yaml. Returns undefined if the project has no dashboard or it is not running.
 */
export function resolveProjectDashboardUrl(projectDirectory: string): string | undefined {
  return resolveStackDashboardUrl({ projectDirectory, projectName: getDockerProjectName(projectDirectory) });
}
