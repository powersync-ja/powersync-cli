# @powersync/cli-plugin-docker

## 0.10.8

### Patch Changes

- @powersync/cli-core@0.10.8
- @powersync/cli-schemas@0.10.8

## 0.10.7

### Patch Changes

- 63f0e6e: `powersync docker configure --dashboard` now gives the dashboard `POWERSYNC_API_URL`, `POWERSYNC_API_TOKEN` and `POWERSYNC_INSTANCE_URL`, the names the dashboard image reads, and its URL settings in `docker/.env` are now `PS_DASHBOARD_API_URL` and `PS_DASHBOARD_INSTANCE_URL`. Run it again on a stack with the dashboard to rename the earlier `POWERSYNC_ADMIN_*` and `POWERSYNC_CLIENT_URL` variables, keeping their values.
  - @powersync/cli-core@0.10.7
  - @powersync/cli-schemas@0.10.7

## 0.10.6

### Patch Changes

- 88d8787: `powersync docker start` and `powersync status` now print the dashboard URL when the self-hosted Docker stack runs the dashboard.
- 1f2f03e: Fix `docker configure` re-indenting the top-level comment blocks in `service.yaml`.
- Updated dependencies [1f2f03e]
  - @powersync/cli-core@0.10.6
  - @powersync/cli-schemas@0.10.6

## 0.10.5

### Patch Changes

- 60b893d: Add an optional self-hosted dashboard to new and existing Docker Compose stacks with URL and port overrides in `docker/.env`.
  - @powersync/cli-core@0.10.5
  - @powersync/cli-schemas@0.10.5

## 0.10.4

### Patch Changes

- 9c62937: Change license from FSL to Apache-2.0
- Updated dependencies [42f71fa]
- Updated dependencies [9c62937]
  - @powersync/cli-core@0.10.4
  - @powersync/cli-schemas@0.10.4

## 0.10.3

### Patch Changes

- 3a51947: Update `@powersync/*` dependencies.
- Updated dependencies [8f72ea3]
- Updated dependencies [3a51947]
- Updated dependencies [3a51947]
  - @powersync/cli-core@0.10.3
  - @powersync/cli-schemas@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies [caabf52]
- Updated dependencies [9ef2e53]
  - @powersync/cli-core@0.10.2
  - @powersync/cli-schemas@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies [0eaf362]
  - @powersync/cli-core@0.10.1
  - @powersync/cli-schemas@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [90d66db]
  - @powersync/cli-core@0.10.0
  - @powersync/cli-schemas@0.10.0

## 0.9.6

### Patch Changes

- @powersync/cli-core@0.9.6
- @powersync/cli-schemas@0.9.6

## 0.9.5

### Patch Changes

- @powersync/cli-core@0.9.5
- @powersync/cli-schemas@0.9.5

## 0.9.4

### Patch Changes

- @powersync/cli-core@0.9.4
- @powersync/cli-schemas@0.9.4

## 0.9.3

### Patch Changes

- @powersync/cli-core@0.9.3
- @powersync/cli-schemas@0.9.3

## 0.9.2

### Patch Changes

- @powersync/cli-core@0.9.2
- @powersync/cli-schemas@0.9.2

## 0.9.1

### Patch Changes

- cee6fc3: Fixed missing docker-compose.yaml template files.
  - @powersync/cli-core@0.9.1
  - @powersync/cli-schemas@0.9.1

## 0.9.0

Initial release.
