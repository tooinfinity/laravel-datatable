import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtureSource = path.join(repositoryRoot, 'tests/Fixtures/webpack-consumer');
const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'laravel-datatable-webpack-'));

function runNpm(args, cwd, inheritOutput = false) {
    const npmExecPath = process.env.npm_execpath;
    assert.ok(npmExecPath, 'Run this verifier through npm so the npm CLI path is available');
    const result = spawnSync(process.execPath, [npmExecPath, ...args], {
        cwd,
        encoding: 'utf8',
        stdio: inheritOutput ? 'inherit' : 'pipe',
    });

    if (result.status !== 0) {
        process.stderr.write(result.stderr ?? '');
        process.stdout.write(result.stdout ?? '');
        throw new Error(`npm ${args.join(' ')} failed with status ${result.status}`);
    }

    return result.stdout ?? '';
}

try {
    const packDirectory = path.join(temporaryDirectory, 'pack');
    const consumerDirectory = path.join(temporaryDirectory, 'consumer');
    await mkdir(packDirectory, { recursive: true });
    await cp(fixtureSource, consumerDirectory, { recursive: true });

    const packOutput = runNpm(
        ['pack', '--workspace=@tooinfinity/laravel-datatable-react', '--pack-destination', packDirectory, '--json'],
        repositoryRoot,
    );
    const packJsonStart = packOutput.lastIndexOf('\n[');
    const [archive] = JSON.parse(packJsonStart === -1 ? packOutput : packOutput.slice(packJsonStart + 1));
    assert.ok(archive, 'npm pack should return package metadata');

    const consumerPackagePath = path.join(consumerDirectory, 'package.json');
    const consumerPackage = JSON.parse(await readFile(consumerPackagePath, 'utf8'));
    consumerPackage.dependencies['@tooinfinity/laravel-datatable-react'] = `file:${path.join(packDirectory, archive.filename)}`;
    await writeFile(consumerPackagePath, `${JSON.stringify(consumerPackage, null, 2)}\n`);

    runNpm(['install', '--no-audit', '--no-fund'], consumerDirectory, true);
    const missingInertia = spawnSync(process.execPath, ['-e', "require.resolve('@inertiajs/react')"], {
        cwd: consumerDirectory,
        encoding: 'utf8',
    });
    assert.notEqual(missingInertia.status, 0, '@inertiajs/react must remain absent from the clean consumer');
    runNpm(['run', 'build'], consumerDirectory, true);
} finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
}
