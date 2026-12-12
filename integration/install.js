// Installs a plugin repository's packages into a checkout of civ-clone/web-renderer, as an installed plugin is found:
//  each of `<repository>/packages/*` copied into the checkout's `node_modules/@civ-clone/`, without their tests. Real
//  directories, not links: their imports must resolve from the checkout's `node_modules`, so the game has one copy of
//  each engine and UI package.
//
// Each run's copy is the packages as they are now: a file an earlier run copied that they no longer have is taken out,
//  file by file, or the build would take it.

const fs = require('fs');
const path = require('path');

const filesIn = (directory) =>
  fs.existsSync(directory)
    ? fs
        .readdirSync(directory, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) =>
          path.relative(directory, path.join(entry.parentPath, entry.name))
        )
    : [];

/** Copies each package of `repository` into `webRenderer`'s `node_modules/@civ-clone/`, and says which. */
const install = (repository, webRenderer) => {
  const packages = fs
    .readdirSync(path.join(repository, 'packages'))
    .filter((name) =>
      fs.existsSync(path.join(repository, 'packages', name, 'package.json'))
    );

  packages.forEach((name) => {
    const source = path.join(repository, 'packages', name),
      target = path.join(webRenderer, 'node_modules', '@civ-clone', name);

    // A link would be written through, into whatever it points at. One to a release pnpm installed (web-renderer pins
    //  these plugins itself, civ-clone/web-renderer#1969) is only the link that's taken out, so the copy goes in its
    //  place and the store is untouched; `pnpm install --force` puts it back. Any other link (a linked checkout) is left to
    //  be dealt with by hand.
    if (
      fs.existsSync(target) &&
      fs.lstatSync(target).isSymbolicLink() &&
      fs.realpathSync(target).split(path.sep).includes('.pnpm')
    ) {
      fs.unlinkSync(target);
    }

    if (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink()) {
      throw new Error(
        `${target} is a link: install the packages over it by hand, or use another checkout.`
      );
    }

    const wanted = new Set(
      filesIn(source).filter(
        (file) =>
          !file.split(path.sep).includes('tests') &&
          !file.split(path.sep).includes('node_modules')
      )
    );

    filesIn(target)
      .filter((file) => !wanted.has(file))
      .forEach((file) => fs.unlinkSync(path.join(target, file)));

    wanted.forEach((file) => {
      fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
      fs.copyFileSync(path.join(source, file), path.join(target, file));
    });
  });

  return packages;
};

module.exports = { install };
