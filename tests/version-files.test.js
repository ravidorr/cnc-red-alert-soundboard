/**
 * The build never writes the version files (only scripts/sync-version.js does),
 * so check:generated cannot tell when they are stale.
 * Reads the git index, not the working tree: sync-version.test.js rewrites
 * these files while tests run in parallel.
 */

import { describe, it, expect } from '@jest/globals';
import { execFileSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');

function readStaged(path) {
    return execFileSync('git', ['show', `:${path}`], { cwd: rootDir, encoding: 'utf8' });
}

describe('committed version files', () => {
    const { version } = JSON.parse(readStaged('package.json'));

    it('js/version.js matches package.json', () => {
        expect(readStaged('js/version.js')).toContain(`export const VERSION = '${version}';`);
    });

    it('index.html softwareVersion matches package.json', () => {
        expect(readStaged('index.html')).toContain(`"softwareVersion": "${version}"`);
    });
});
