import { CLI_FILENAME, parseYamlDocumentPreserveTags, SERVICE_FILENAME } from '@powersync/cli-core';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Document, isMap, isScalar, isSeq, Scalar } from 'yaml';

import { addServiceToken } from '../add-service-token.js';
import { DASHBOARD_CONTAINER_PORT, MANAGED_DASHBOARD } from '../constants.js';
import { replaceFile } from '../replace-file.js';

const TOKEN_KEY = 'PS_DASHBOARD_TOKEN';
const TOKEN_REFERENCE = `\${${TOKEN_KEY}:?Set ${TOKEN_KEY} in docker/.env}`;

const RESTART_POLICY = 'unless-stopped';
const PORT_MAPPING = `127.0.0.1:\${PS_DASHBOARD_PORT:-8090}:${DASHBOARD_CONTAINER_PORT}`;
const SERVICE_PORT = `\${PS_PORT:-8080}`;
const API_DEFAULT = `http://powersync:${SERVICE_PORT}`;
const INSTANCE_DEFAULT = `http://localhost:${SERVICE_PORT}`;
const API_URL = `\${PS_DASHBOARD_API_URL:-${API_DEFAULT}}`;
const INSTANCE_URL = `\${PS_DASHBOARD_INSTANCE_URL:-${INSTANCE_DEFAULT}}`;

/** The dashboard image's environment variables, by the names earlier images read. */
const RENAMED_DASHBOARD_ENVIRONMENT = [
  ['POWERSYNC_ADMIN_URL', 'POWERSYNC_API_URL'],
  ['POWERSYNC_ADMIN_TOKEN_FILE', 'POWERSYNC_API_TOKEN_FILE'],
  ['POWERSYNC_ADMIN_TOKEN', 'POWERSYNC_API_TOKEN'],
  ['POWERSYNC_ADMIN_CA_FILE', 'POWERSYNC_API_CA_FILE'],
  ['POWERSYNC_CLIENT_URL', 'POWERSYNC_INSTANCE_URL']
] as const;

/** Renames the dashboard's variables to the names the image reads now, keeping their values. */
function renameDashboardEnvironment(environment: unknown): boolean {
  let changed = false;
  if (isMap(environment)) {
    for (const [previous, current] of RENAMED_DASHBOARD_ENVIRONMENT) {
      const pair = environment.items.find(({ key }) => isScalar(key) && key.value === previous);
      if (pair && isScalar(pair.key) && !environment.has(current)) {
        pair.key.value = current;
        changed = true;
      }
    }
  } else if (isSeq(environment)) {
    const nameOf = (item: unknown) =>
      isScalar(item) && typeof item.value === 'string' ? item.value.split('=')[0] : undefined;
    for (const [previous, current] of RENAMED_DASHBOARD_ENVIRONMENT) {
      const item = environment.items.find((entry) => nameOf(entry) === previous);
      if (isScalar(item) && !environment.items.some((entry) => nameOf(entry) === current)) {
        item.value = current + String(item.value).slice(previous.length);
        changed = true;
      }
    }
  }

  return changed;
}

function upgradeDashboardDefaults(compose: Document): boolean {
  const dashboard = ['services', 'dashboard'];
  const restartPath = [...dashboard, 'restart'];
  let changed = renameDashboardEnvironment(compose.getIn([...dashboard, 'environment']));
  if (!compose.hasIn(restartPath)) {
    compose.setIn(restartPath, RESTART_POLICY);
    changed = true;
  }

  for (const [path, previous, current] of [
    [[...dashboard, 'ports', 0], '127.0.0.1:8090:8080', PORT_MAPPING],
    [[...dashboard, 'environment', 'POWERSYNC_API_URL'], API_DEFAULT, API_URL],
    [[...dashboard, 'environment', 'POWERSYNC_INSTANCE_URL'], INSTANCE_DEFAULT, INSTANCE_URL]
  ] as const) {
    const node = compose.getIn(path, true);
    if (isScalar(node) && node.value === previous) {
      node.value = current;
      changed = true;
    }
  }

  return changed;
}

function readDocument(path: string) {
  const document = parseYamlDocumentPreserveTags(readFileSync(path, 'utf8'));
  if (document.errors.length > 0) throw new Error(`Invalid YAML in ${path}.`);
  return document;
}

function configureDashboardEnvironment(envPath: string): void {
  const dotenv = readFileSync(envPath, 'utf8');
  const additions: string[] = [];
  if (!/^\s*(?:export\s+)?PS_DASHBOARD_TOKEN\s*=/m.test(dotenv)) {
    additions.push(`${TOKEN_KEY}=${randomBytes(32).toString('hex')}`);
  }

  if (!/^\s*(?:export\s+)?PS_DASHBOARD_PORT\s*=/m.test(dotenv)) additions.push('PS_DASHBOARD_PORT=8090');
  if (!/^\s*(?:export\s+)?PS_DASHBOARD_API_URL\s*=/m.test(dotenv)) additions.push('PS_DASHBOARD_API_URL=');
  if (!/^\s*(?:export\s+)?PS_DASHBOARD_INSTANCE_URL\s*=/m.test(dotenv)) additions.push('PS_DASHBOARD_INSTANCE_URL=');
  if (additions.length > 0) {
    const separator = dotenv.length > 0 && !dotenv.endsWith('\n') ? '\n' : '';
    replaceFile(envPath, `${dotenv}${separator}${additions.join('\n')}\n`, 0o600);
  }
}

export function enableStackDashboard(projectDirectory: string): void {
  const servicePath = join(projectDirectory, SERVICE_FILENAME);
  const composePath = join(projectDirectory, 'docker', 'docker-compose.yaml');
  const envPath = join(projectDirectory, 'docker', '.env');
  const service = readDocument(servicePath);
  const compose = readDocument(composePath);

  if (readDocument(join(projectDirectory, CLI_FILENAME)).get('type') !== 'self-hosted') {
    throw new Error('The dashboard requires a self-hosted project link.');
  }

  if (service.get('_type') !== 'self-hosted' || !isMap(compose.getIn(['services', 'powersync']))) {
    throw new Error('The dashboard requires a self-hosted Service and a Compose stack with a powersync service.');
  }

  const dashboard = compose.getIn(['services', 'dashboard']);
  if (dashboard !== undefined && compose.getIn(['services', 'dashboard', MANAGED_DASHBOARD]) !== true) {
    throw new Error(
      'The Compose stack already defines a dashboard service. Rename it before enabling the CLI dashboard.'
    );
  }

  const reference = new Scalar(TOKEN_KEY);
  reference.tag = '!env';
  const addedToken = addServiceToken(service, reference);

  const upgraded = dashboard && upgradeDashboardDefaults(compose);

  if (!dashboard) {
    const serviceEnv = compose.getIn(['services', 'powersync', 'environment']);
    if (isSeq(serviceEnv)) {
      if (serviceEnv.items.some((item) => String(item).split('=')[0] === TOKEN_KEY)) {
        throw new Error(
          `The powersync service already defines ${TOKEN_KEY}. Resolve the conflict before enabling the dashboard.`
        );
      }

      serviceEnv.add(`${TOKEN_KEY}=${TOKEN_REFERENCE}`);
    } else {
      if (serviceEnv !== undefined && (!isMap(serviceEnv) || serviceEnv.has(TOKEN_KEY))) {
        throw new Error(`Cannot add ${TOKEN_KEY} to the existing powersync service environment.`);
      }

      compose.setIn(['services', 'powersync', 'environment', TOKEN_KEY], TOKEN_REFERENCE);
    }

    compose.setIn(['services', 'dashboard'], {
      cap_drop: ['ALL'],
      environment: {
        POWERSYNC_API_TOKEN: TOKEN_REFERENCE,
        POWERSYNC_API_URL: API_URL,
        POWERSYNC_INSTANCE_URL: INSTANCE_URL
      },
      image: 'powersync/powersync-dashboard:latest',
      [MANAGED_DASHBOARD]: true,
      ports: [PORT_MAPPING],
      read_only: true,
      restart: RESTART_POLICY,
      security_opt: ['no-new-privileges:true'],
      tmpfs: ['/tmp']
    });
  }

  // Provision the secret before publishing the references. A retry reuses it.
  configureDashboardEnvironment(envPath);

  if (addedToken) replaceFile(servicePath, service.toString());
  if (!dashboard || upgraded) replaceFile(composePath, compose.toString());
}
