# powersync

## 0.10.8

### Patch Changes

- Updated dependencies [f444da8]
  - @powersync/cli-plugin-config-edit@0.10.8
  - @powersync/cli-core@0.10.8
  - @powersync/cli-schemas@0.10.8
  - @powersync/cli-plugin-docker@0.10.8

## 0.10.7

### Patch Changes

- Updated dependencies [63f0e6e]
  - @powersync/cli-plugin-docker@0.10.7
  - @powersync/cli-core@0.10.7
  - @powersync/cli-schemas@0.10.7
  - @powersync/cli-plugin-config-edit@0.10.7

## 0.10.6

### Patch Changes

- 88d8787: `powersync docker start` and `powersync status` now print the dashboard URL when the self-hosted Docker stack runs the dashboard.
- 1f2f03e: Fix `docker configure` re-indenting the top-level comment blocks in `service.yaml`.
- Updated dependencies [88d8787]
- Updated dependencies [1f2f03e]
  - @powersync/cli-plugin-docker@0.10.6
  - @powersync/cli-core@0.10.6
  - @powersync/cli-plugin-config-edit@0.10.6
  - @powersync/cli-schemas@0.10.6

## 0.10.5

### Patch Changes

- 7d22a5a: Add a `--claim` flag to `generate token` that signs extra claims into the token, such as `--claim=tenant_id=acme`.
- Updated dependencies [60b893d]
  - @powersync/cli-plugin-docker@0.10.5
  - @powersync/cli-core@0.10.5
  - @powersync/cli-schemas@0.10.5
  - @powersync/cli-plugin-config-edit@0.10.5

## 0.10.4

### Patch Changes

- 42f71fa: Bump PowerSync service dependencies.
- 9c62937: Change license from FSL to Apache-2.0
- 18da33c: Update the Node.js runtime bundled in standalone installers to 24.22.3. The configuration editor now uses the CLI's Node executable so standalone installations use their bundled runtime for the editor.
- Updated dependencies [42f71fa]
- Updated dependencies [9c62937]
- Updated dependencies [18da33c]
  - @powersync/cli-core@0.10.4
  - @powersync/cli-schemas@0.10.4
  - @powersync/cli-plugin-config-edit@0.10.4
  - @powersync/cli-plugin-docker@0.10.4

## 0.10.3

### Patch Changes

- 8f72ea3: fail `!env` substitution when the named environment variable is missing
- 3a51947: Update `@powersync/*` dependencies.
- 3a51947: Update `@powersync/service-sync-rules@0.44.0` fixing import of types in TS generated `schemas.ts`.
- Updated dependencies [8f72ea3]
- Updated dependencies [3a51947]
- Updated dependencies [3a51947]
  - @powersync/cli-core@0.10.3
  - @powersync/cli-plugin-docker@0.10.3
  - @powersync/cli-schemas@0.10.3
  - @powersync/cli-plugin-config-edit@0.10.3

## 0.10.2

### Patch Changes

- f78f212: Update internal dependencies to support Rust schema generation.
- caabf52: Show the target instance name and IDs before `deploy`, `deploy sync-config`, `deploy service-config`, `stop`, `destroy` and `compact` do anything, so it is clear which instance is about to be changed. `status` shows the target first as well, with the API URL for self-hosted instances. `deploy` and `deploy service-config` now also warn when the local `service.yaml` `name` differs from the instance name, since deploying renames the instance.

  All deploy commands accept `--dry-run`, which prints the target instance, runs the validations, shows a diff of the sync config and the changed service config sections, and stops without deploying.

- 9ef2e53: Update YAML schema reference towards Sync Config definitions.
- Updated dependencies [caabf52]
- Updated dependencies [9ef2e53]
  - @powersync/cli-core@0.10.2
  - @powersync/cli-schemas@0.10.2
  - @powersync/cli-plugin-config-edit@0.10.2
  - @powersync/cli-plugin-docker@0.10.2

## 0.10.1

### Patch Changes

- 0eaf362: fix `--directory` absolute path resolution in CLI
- b2bd992: fix `powersync edit config` crashing with `Cannot find module 'minimatch'` by keeping `@oclif/core` external in the editor server build
- Updated dependencies [0eaf362]
- Updated dependencies [b2bd992]
  - @powersync/cli-core@0.10.1
  - @powersync/cli-plugin-config-edit@0.10.1
  - @powersync/cli-plugin-docker@0.10.1
  - @powersync/cli-schemas@0.10.1

## 0.10.0

### Minor Changes

- 90d66db: Resolve organization ID and project ID from instance ID automatically.

### Patch Changes

- Updated dependencies [90d66db]
  - @powersync/cli-core@0.10.0
  - @powersync/cli-plugin-config-edit@0.10.0
  - @powersync/cli-plugin-docker@0.10.0
  - @powersync/cli-schemas@0.10.0

## 0.9.6

### Patch Changes

- 284e9cb: [Internal] Update dependencies
  - @powersync/cli-core@0.9.6
  - @powersync/cli-schemas@0.9.6
  - @powersync/cli-plugin-docker@0.9.6
  - @powersync/cli-plugin-config-edit@0.9.6

## 0.9.5

### Patch Changes

- 85f9438: Added **`powersync compact`** to trigger compaction on the linked PowerSync Cloud instance and reclaim sync bucket storage. Supports an optional `--timeout=<minutes>` flag (default 30, use `0` to wait indefinitely) for long-running compactions on large buckets.
  - @powersync/cli-core@0.9.5
  - @powersync/cli-schemas@0.9.5
  - @powersync/cli-plugin-docker@0.9.5
  - @powersync/cli-plugin-config-edit@0.9.5

## 0.9.4

### Patch Changes

- 1a4fa81: Fix crash when trying to transform Sync Rules containing `::` casts to Sync Streams.
  - @powersync/cli-core@0.9.4
  - @powersync/cli-schemas@0.9.4
  - @powersync/cli-plugin-docker@0.9.4
  - @powersync/cli-plugin-config-edit@0.9.4

## 0.9.3

### Patch Changes

- 0a44213: Added `--sync-config-file-path` so local sync YAML can be read from a path other than `sync-config.yaml` for **`powersync deploy`**, **`powersync deploy sync-config`**, **`powersync validate`**, and **`powersync generate schema`**.
- 6e9e81d: Upgrade internal PowerSync dependencies.
- ef92f08: Add `--skip-validations` and `--validate-only` flags to `deploy` and `validate` commands.

  These mutually exclusive flags accept a comma-separated list of validation tests (`configuration`, `connections`, `sync-config`) and allow users to skip or isolate specific validation checks. This is useful when deploying behind VPC endpoints, dealing with transient sync config timeouts, or bypassing schema validation for older configs.

- a81df21: Reduce NPM dependency size
- 4620c7b: Added `overwrite` flag to the `powersync pull instance` command. Specifying this flag will overwrite existing config files instead of writing to temporary files.
- c5ae2d5: Improved formatting for PowerSync management service call errors.
- 4620c7b: Added YAML comments to the configuration files genered when running powersync pull instance
  - @powersync/cli-core@0.9.3
  - @powersync/cli-schemas@0.9.3
  - @powersync/cli-plugin-docker@0.9.3
  - @powersync/cli-plugin-config-edit@0.9.3

## 0.9.2

### Patch Changes

- 6d8b202: - Bumped internal PowerSync dependencies.
  - Fixed minor bugs in `powersync migrate sync-rules` command. See https://github.com/powersync-community/bucket-definitions-to-sync-streams/pull/12 for more details.
  - @powersync/cli-core@0.9.2
  - @powersync/cli-schemas@0.9.2
  - @powersync/cli-plugin-docker@0.9.2
  - @powersync/cli-plugin-config-edit@0.9.2

## 0.9.1

### Patch Changes

- 9869343: [Internal] Configure trusted publishing and Github release flow.
- cee6fc3: Fixed missing docker-compose.yaml template files.
- Updated dependencies [cee6fc3]
  - @powersync/cli-plugin-docker@0.9.1
  - @powersync/cli-core@0.9.1
  - @powersync/cli-schemas@0.9.1
  - @powersync/cli-plugin-config-edit@0.9.1

## 0.9.0

Refactored CLI. See docs for details.

## 0.8.0

### Minor Changes

- Add MongoDB selective connection for deployment and creation of instances

## 0.7.1

### Patch Changes

- Applied JWT audience fix of v0.7.0 to the `instance deploy` command.

## 0.7.0

### Minor Changes

- [Internal] Updated dependencies.
  - Fixed bug where specified JWT audiences were not used when configuring PowerSync instances.
  - Updated Supabase Auth to accept Supabase JWT secret config.

## 0.6.1

### Patch Changes

- Remove the need to have .powersync/env.powersync when injecting env variables

## 0.6.0

### Minor Changes

- Removed `cli` from `bin` and replaced it with `powersync` so that `powersync [command]` will now work when installed a dependency

## 0.5.2

### Patch Changes

- Rename missed JWKS audiences to JWT Audience

## 0.5.1

### Patch Changes

- Fix duplicate char for `create` and `deploy` commands
  Add link to init API Token message

## 0.5.0

### Minor Changes

- Add JWKS audiences on `create` and `deploy`
  Add `generate-dev-token` command

### Patch Changes

- Handle API token error

## 0.4.2

### Patch Changes

- Update packages
  Fix check when using `skipConfirmation` flag

## 0.4.1

### Patch Changes

- Update dependencies and add Japan region

## 0.4.0

### Minor Changes

- - Generate an improved README
  - [BREAKING] Change from using `app` naming convention to instead use `project`. This will require users to rerun `npx powersync init` and/or to change any CI process to use `PROJECT_ID` instead of `APP_ID`.

## 0.3.0

### Minor Changes

- Added app name and version to user-agent header

## 0.2.4

### Patch Changes

- Improve description of commands that use a local sync rules file

## 0.2.3

### Patch Changes

- chore: add http headers

## 0.2.2

### Patch Changes

- Remove instance id requirement from test connection

## 0.2.1

### Patch Changes

- Fix env variable

## 0.2.0

### Minor Changes

- - **BREAKING** introduced a name change to one of the env variables you will need to run `powersync init` again
  - Added test connection before init
  - Made changes to allow env variables to be injected
  - Added further usability improvements

## 0.1.2

### Patch Changes

- Fix folder already created
  - Fix util using hardcoded env

## 0.1.1

### Patch Changes

- Replace powersync-sdk folder with bundled private packages
  - Change some copy
  - Move tests into test folder
  - Use powersync env from powersync folder in home directory

## 0.1.0

### Minor Changes

- Beta Release
