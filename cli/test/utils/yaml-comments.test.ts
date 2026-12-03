import { parseYamlDocumentPreserveTags } from '@powersync/cli-core';
import { describe, expect, it } from 'vitest';
import { stringify } from 'yaml';

function roundTrip(source: string): string {
  return stringify(parseYamlDocumentPreserveTags(source));
}

describe('parseYamlDocumentPreserveTags comments', () => {
  it('keeps top-level comments after a nested map at the top level', () => {
    const source = [
      'api:',
      '  tokens:',
      '    - token',
      '  ## [optional] Nested option.',
      '  #parameters: {}',
      '',
      '## -----',
      '## [optional] PORT',
      '## -----',
      '#port: !env PS_PORT',
      '',
      '#client_auth:',
      '#  supabase: false',
      ''
    ].join('\n');

    expect(roundTrip(source)).toBe(source);
  });

  it('keeps a top-level comment block before the next top-level key', () => {
    const source = [
      'sync_config:',
      '  path: sync-config.yaml',
      '  #content: string',
      '',
      '# -----',
      '# API',
      '# -----',
      'api:',
      '  tokens:',
      '    - token',
      ''
    ].join('\n');

    expect(roundTrip(source)).toBe(source);
  });

  it('keeps comments at intermediate indents with their level', () => {
    const source = ['a:', '  b:', '    c: 1', '  # level one', 'd: 1', ''].join('\n');

    expect(roundTrip(source)).toBe(source);
  });

  it('keeps top-level comments at the top level when new keys are added', () => {
    const document = parseYamlDocumentPreserveTags(['api:', '  tokens: []', '', '#port: 8080', ''].join('\n'));
    document.set('storage', { type: 'postgresql' });

    expect(stringify(document)).toBe(
      ['api:', '  tokens: []', 'storage:', '  type: postgresql', '', '#port: 8080', ''].join('\n')
    );
  });
});
