import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { configureVscodeIde } from '../../../src/api/ide/configure-vscode-ide.js';

describe('configureVscodeIde settings.json', () => {
  let tmpDir: string;
  let settingsPath: string;
  let output: string;
  const log = (message: string) => {
    output += message;
  };

  const writeSettings = (content: string) => {
    mkdirSync(join(tmpDir, '.vscode'), { recursive: true });
    writeFileSync(settingsPath, content, 'utf8');
  };

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'configure-ide-test-'));
    settingsPath = join(tmpDir, '.vscode', 'settings.json');
    output = '';
  });

  afterEach(() => {
    if (tmpDir && existsSync(tmpDir)) rmSync(tmpDir, { recursive: true });
  });

  it('creates settings.json when it does not exist', () => {
    configureVscodeIde(tmpDir, [], log);

    expect(JSON.parse(readFileSync(settingsPath, 'utf8'))).toEqual({ 'yaml.customTags': ['!env scalar'] });
  });

  it('merges into plain JSON without duplicating tags', () => {
    writeSettings(JSON.stringify({ 'editor.tabSize': 2, 'yaml.customTags': ['!foo', '!env scalar'] }, null, 2));

    configureVscodeIde(tmpDir, [], log);

    expect(JSON.parse(readFileSync(settingsPath, 'utf8'))).toEqual({
      'editor.tabSize': 2,
      'yaml.customTags': ['!foo', '!env scalar']
    });
  });

  it('keeps existing settings and comments when settings.json has comments and trailing commas', () => {
    writeSettings(
      [
        '{',
        '  // Editor preferences',
        '  "editor.tabSize": 4,',
        '  /* keep me */',
        '  "files.autoSave": "afterDelay",',
        '}',
        ''
      ].join('\n')
    );

    configureVscodeIde(tmpDir, [], log);

    const written = readFileSync(settingsPath, 'utf8');
    expect(written).toContain('// Editor preferences');
    expect(written).toContain('/* keep me */');
    expect(written).toContain('"editor.tabSize": 4');
    expect(written).toContain('"files.autoSave": "afterDelay"');
    expect(written).toMatch(/"yaml\.customTags": \[\s*"!env scalar"\s*\]/);
  });

  it('does not overwrite settings.json that cannot be parsed', () => {
    const broken = '{\n  "editor.tabSize": 4\n  "files.eol": \n';
    writeSettings(broken);

    configureVscodeIde(tmpDir, [], log);

    expect(readFileSync(settingsPath, 'utf8')).toBe(broken);
    expect(output).toContain('Could not update');
    expect(output).toContain('"yaml.customTags": ["!env scalar"]');
  });
});
