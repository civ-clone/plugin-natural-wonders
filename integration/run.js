#!/usr/bin/env node
// Plays natural wonders in a checkout of civ-clone/web-renderer, as a player who installs them would:
//
//   node integration/run.js <web-renderer checkout> <plugin-religion checkout>
//
// It copies each of `packages/*`, and plugin-religion's, into the checkout's `node_modules/@civ-clone/`, regenerates
//  the checkout's plugin list, so the add-ons are found as any installed ones are, and plays each scenario of
//  `play.ts` as a process of its own. The checkout must be installed (`pnpm install`), with a core-world that has
//  `Shaped` (0.1.27 or later); nothing of it is committed.

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { install } = require('./install');

const webRenderer = path.resolve(process.argv[2] ?? ''),
  religion = path.resolve(process.argv[3] ?? '');

if (
  !fs.existsSync(path.join(webRenderer, 'buildPluginList.js')) ||
  !fs.existsSync(path.join(religion, 'packages', 'religion', 'package.json'))
) {
  process.stderr.write(
    'usage: node integration/run.js <web-renderer checkout> <plugin-religion checkout>\n'
  );
  process.exit(2);
}

const here = path.resolve(__dirname, '..');

install(religion, webRenderer);
install(here, webRenderer);

['buildPluginList.js', 'buildTranslationList.js'].forEach((script) =>
  execFileSync(process.execPath, [script], {
    cwd: webRenderer,
    stdio: 'ignore',
  })
);

// A UI package imports only what web-renderer's packages export, each as a peer, and the packages' ranges match the
//  checkout's.
const packagesCheck = (() => {
  try {
    return execFileSync('npm', ['run', '--silent', 'test:packages'], {
      cwd: webRenderer,
      encoding: 'utf8',
    });
  } catch (error) {
    return (error.stdout || '') + (error.stderr || '');
  }
})();

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'natural-wonders-')),
  bundle = path.join(directory, 'play.js');

// Beside the installed package, so that the driver's imports resolve from the checkout, as the plugin's do: one copy
//  of each module.
const driver = path.join(
  webRenderer,
  'node_modules',
  '@civ-clone',
  'natural-wonders',
  '.integration',
  'play.ts'
);

fs.mkdirSync(path.dirname(driver), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'play.ts'), driver);

require(path.join(webRenderer, 'node_modules', 'esbuild')).buildSync({
  entryPoints: [driver],
  bundle: true,
  keepNames: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  outfile: bundle,
  logLevel: 'error',
  alias: { 'web-renderer': webRenderer },
});

const play = (scenario, file, env = {}) => {
  const output = execFileSync(process.execPath, [bundle, scenario, file], {
    cwd: webRenderer,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env },
  });

  const report = JSON.parse(output.trim().split('\n').slice(-1)[0]);

  if (report.error !== undefined) {
    throw new Error(`${scenario} ${JSON.stringify(env)}: ${report.stack}`);
  }

  return report;
};

module.exports = { play, directory, packagesCheck };

if (require.main === module) {
  require('./checks')(play, directory, packagesCheck);
}
