import {describe, it} from 'node:test';
import assert from 'node:assert';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli = fileURLToPath(new URL('../index.js', import.meta.url));

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], {encoding: 'utf8', timeout: 10000});
}

describe('index', () => {
  it('--help', () => {
    const result = run(['--help']);
    assert.strictEqual(result.stderr, '');
    assert.strictEqual(result.status, 0);
    assert.match(result.stdout, /--include-name/);
  });
  it('parses all options and validates them before calling AWS', () => {
    const result = run([
      '--region', '*',
      '--exclude-region', 'me-*',
      '--include-name', 'amiprefix-*',
      '--include-tag-key', 'CostCenter',
      '--include-tag-value', 'X342-*-1111',
      '--exclude-newest', '3',
      '--exclude-days', '14',
      '--exclude-in-use',
      '--force-delete',
      '--no-verbose'
    ]);
    assert.notStrictEqual(result.status, 0);
    assert.match(result.stderr, /Use either --include-name or --include-tag-key/);
  });
  it('rejects invalid int', () => {
    const result = run(['--include-name', 'amiprefix-*', '--exclude-days', 'abc']);
    assert.strictEqual(result.status, 2);
    assert.match(result.stderr, /argument --exclude-days: invalid 'int' value: 'abc'/);
  });
});
