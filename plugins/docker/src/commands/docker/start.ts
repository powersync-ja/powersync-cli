import { ux } from '@oclif/core';

import { resolveStackDashboardUrl } from '../../dashboard/resolve-stack-dashboard-url.js';
import { getDockerProjectName, logPowersyncProjectsStopHelp, runDockerCompose } from '../../docker.js';
import { DockerCommand } from '../../DockerCommand.js';

export default class DockerStart extends DockerCommand {
  static description =
    'Runs `docker compose up -d --wait` for the project docker/ compose file; waits for services (including PowerSync) to be healthy. Prints the dashboard URL when the stack includes the dashboard. Use `powersync status` to debug running instances.';
  static examples = ['<%= config.bin %> <%= command.id %>'];
  static summary = 'Start the self-hosted PowerSync stack via Docker Compose.';

  async run(): Promise<void> {
    const { flags } = await this.parse(DockerStart);
    const { projectDirectory } = await this.loadProject(flags, {
      configFileRequired: true
    });

    const projectName = getDockerProjectName(projectDirectory);
    const composeOptions = { projectDirectory, projectName };
    try {
      runDockerCompose(composeOptions, ['up', '-d', '--wait']);
    } catch (error) {
      logPowersyncProjectsStopHelp(this, projectName);
      throw error;
    }

    this.log('\n');
    const dashboardUrl = resolveStackDashboardUrl(composeOptions);
    if (dashboardUrl) {
      this.log(`Dashboard is running at ${ux.colorize('blue', dashboardUrl)}`);
    }

    this.log(`Tip: use "${ux.colorize('blue', 'powersync status')}" to debug the running instance.`);
  }
}
