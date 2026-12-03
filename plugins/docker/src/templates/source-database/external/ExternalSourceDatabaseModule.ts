import { ux } from '@oclif/core';
import path from 'node:path';
import { Scalar } from 'yaml';

import { setServiceSection } from '../../../set-service-section.js';
import { DockerModule, DockerModuleContext, DockerModuleType } from '../../../types.js';

const ExternalSourceDatabaseModule: DockerModule = {
  async apply(context: DockerModuleContext) {
    const { projectDirectory, serviceConfig } = context;

    context.command.log(
      ux.colorize(
        'yellow',
        `Using external replication database. Set PS_DATA_SOURCE_URI in ${path.join(projectDirectory, 'docker', '.env')} to your PostgreSQL connection string before deploying.`
      )
    );

    const uri = new Scalar('PS_DATA_SOURCE_URI');
    uri.type = 'PLAIN';
    uri.tag = '!env';

    const replicationConfig = {
      connections: [
        {
          sslmode: 'disable',
          type: 'postgresql',
          uri
        }
      ]
    };

    setServiceSection(serviceConfig, 'replication', replicationConfig);

    const additionalEnvironment = {
      PS_DATA_SOURCE_URI: '<set-your-external-postgres-connection-string-in-env>'
    };

    return { additionalEnvironment };
  },
  name: 'external',
  type: DockerModuleType.SOURCE_DATABASE
};

export default ExternalSourceDatabaseModule;
