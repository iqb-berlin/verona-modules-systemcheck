[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
![GitHub package.json version](https://img.shields.io/github/package-json/v/iqb-berlin/verona-modules-stars?style=flat-square)

# IQB Player Systemcheck
version: 0.4.3

## Prerequisites

This project requires **Node.js 24.15.0 or newer** (Angular 22 also supports Node 22.22.3+ or 26+).

Check your version:

```
node -v
```

If you use [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm), run `nvm use` or `fnm use` in the project root — the required version is defined in `.nvmrc`.

## Unit definitions

Each page of the systemcheck is configured by a JSON unit definition. See [Unit definitions](docs/unit-definition.md)
for the common structure, and the pages for each view type:

- [`SYSTEM` – system data](docs/unit-definition/system.md)
- [`NETWORK` – network speed](docs/unit-definition/network.md)
- [`REPORT` – report](docs/unit-definition/report.md)

## Development

This player is an Angular web application. After cloning this repository, you need to download all components this application depends on:

```
npm install
```

After install of all required components, `ng serve` will start the player. You get a simple helper menu to load unit definitions.
Example unit definitions can be found inside `units/`

```
npm validate-data
```

If you add new unit definition examples, you should run this command to check if you have a valid json format.

```
npm test
```

You can run the end-to-end tests via this command.

```
npm run build
```
This way, the player is built into the folder `dist` and then packed into the single file
`dist/player/browser/iqb-player-systemcheck-<version>.html`, with the version taken from `package.json`
(`npm run postbuild` repeats only the packing). This way, one can try out the player via GitHub pages. The helper
menu will show up when the player is started without host.

### Release

Please load the file `dist/player/browser/iqb-player-systemcheck-<version>.html` as artefact into the release.

