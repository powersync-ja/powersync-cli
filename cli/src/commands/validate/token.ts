import { Flags } from '@oclif/core';
import { CloudProject, createSelfHostedClient, SelfHostedProject, SharedInstanceCommand } from '@powersync/cli-core';
import { Document } from 'yaml';

/** The `Bearer ` or `Token ` a token copied from a request header starts with. */
const TOKEN_SCHEME = /^(bearer|token)\s+/i;

type TokenValidation = Awaited<ReturnType<ValidateToken['validateSelfHostedToken']>>;

export default class ValidateToken extends SharedInstanceCommand {
  static description =
    'Validate a client token (JWT) the same way the instance does when a client connects. A rejected token shows why, the underlying error, and the auth config it was validated against, such as the known keys. Exits with code 1 when the token is rejected. Cloud and self-hosted.';
  static examples = [
    '<%= config.bin %> <%= command.id %> --token=<jwt>',
    '<%= config.bin %> <%= command.id %> --token=<jwt> --output=json'
  ];
  static flags = {
    output: Flags.string({
      default: 'human',
      description: 'Output format: human-readable, json, or yaml.',
      options: ['human', 'json', 'yaml']
    }),
    token: Flags.string({
      description: 'The client token, with or without a "Bearer " prefix.',
      required: true
    })
  };
  static summary = 'Validate a client token with the instance and show why it is rejected.';

  async run(): Promise<void> {
    const { flags } = await this.parse(ValidateToken);
    const token = flags.token.trim().replace(TOKEN_SCHEME, '');
    const project = await this.loadProject(flags);
    if (flags.output === 'human') {
      await this.logTargetInstance(project);
      this.log('');
    }

    let validation: TokenValidation;
    try {
      validation = await (project.linked.type === 'cloud'
        ? this.validateCloudToken(project as CloudProject, token)
        : this.validateSelfHostedToken(project as SelfHostedProject, token));
    } catch (error) {
      // A Service from before the route answers that the path doesn't exist.
      if ((error as { errorData?: { code?: string } })?.errorData?.code === 'PSYNC_S2002') {
        this.styledError({
          message: 'This PowerSync Service version is too old to validate tokens. Update it to the latest release.'
        });
      }

      this.styledError({ error, message: 'Failed to validate the token' });
    }

    if (flags.output === 'json') {
      this.log(JSON.stringify(validation, null, 2));
    } else if (flags.output === 'yaml') {
      this.log(new Document(validation).toString());
    } else {
      this.log(formatTokenValidation(validation));
    }

    if (!validation.valid) {
      this.exit(1);
    }
  }

  async validateCloudToken(project: CloudProject, token: string): Promise<TokenValidation> {
    const { linked } = project;
    await this.ensureCloudProvisioned(project);
    return this.cloudClient.validateToken({
      app_id: linked.project_id,
      id: linked.instance_id,
      org_id: linked.org_id,
      token
    });
  }

  async validateSelfHostedToken(project: SelfHostedProject, token: string) {
    const { linked } = project;
    const client = createSelfHostedClient({ apiKey: linked.api_key, apiUrl: linked.api_url });
    return client.validateToken({ token });
  }
}

function formatTokenValidation({ error, user_id: userId, valid }: TokenValidation): string {
  if (valid) {
    return `The instance accepts this token. It syncs as user ${userId}.`;
  }

  const lines = ['The instance rejects this token.', `  ${error?.code}: ${error?.description}`];
  if (error?.cause) lines.push(`  Cause: ${error.cause}`);
  if (error?.configuration_details) lines.push(`  ${error.configuration_details}`);
  return lines.join('\n');
}
