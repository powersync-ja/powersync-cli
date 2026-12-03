/**
 * Default API token for local Docker development. Stored in cli.yaml (api_key) and service.yaml (api.tokens).
 */
export const DEV_TOKEN = 'dev-token-do-not-use-in-production';

/**
 * Compose extension key that marks the `dashboard` service as created and managed by the CLI.
 */
export const MANAGED_DASHBOARD = 'x-powersync-dashboard';

/**
 * Port the dashboard container listens on inside the Compose network.
 */
export const DASHBOARD_CONTAINER_PORT = 8080;
