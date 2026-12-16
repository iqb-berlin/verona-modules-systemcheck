# Unit definitions

The systemcheck player shows one page per unit. Which page is shown, and how it checks and rates the device,
is configured by a JSON unit definition. The host (e.g. the IQB Testcenter) passes it as `unitDefinition` in the
`vopStartCommand`; in standalone mode you can load a file via the "load unit" button.

Example definitions are in [`units/`](../units). The TypeScript interfaces are in
[`unit.ts`](../projects/player/src/app/interfaces/unit.ts) and
[`messages.ts`](../projects/player/src/app/interfaces/messages.ts).

## Common structure

Every unit definition has the same top-level fields:

| Field            | Type   | Required | Description                                                                 |
|------------------|--------|----------|-----------------------------------------------------------------------------|
| `id`             | string | yes      | Always `"syscheck-unit-definition"`.                                        |
| `version`        | string | yes      | Version of the definition format, currently `"0.2"`.                        |
| `viewType`       | string | yes      | Which page to show: `"SYSTEM"`, `"NETWORK"`, `"REPORT"` (or `"WELCOME"`).   |
| `viewParameters` | object | no       | Requirements and settings of the page. Its structure depends on `viewType`. |
| `messages`       | object | no       | Texts to change. Every text has a German default, see [Texts](#texts).      |

```json
{
  "id": "syscheck-unit-definition",
  "version": "0.2",
  "viewType": "SYSTEM",
  "viewParameters": { },
  "messages": { }
}
```

## View types

| `viewType` | Page                                         | Description                                                               |
|------------|----------------------------------------------|---------------------------------------------------------------------------|
| `SYSTEM`   | [System data](unit-definition/system.md)     | Detects browser, OS, screen resolution, touch and WebGL and rates them.   |
| `NETWORK`  | [Network speed](unit-definition/network.md)  | Measures the download speed and rates it.                                 |
| `REPORT`   | [Report](unit-definition/report.md)          | Summarises the results of the other two pages from the shared parameters. |
| `WELCOME`  | Welcome                                      | Static placeholder page, no parameters.                                   |

A systemcheck usually consists of three units in this order: `SYSTEM`, `NETWORK`, `REPORT`.

## Texts

All texts of a page are built into the player in German. The `messages` object only lists the texts a unit
wants to change; everything else keeps its default. A unit without `messages` is complete.

```json
"messages": {
  "title": "Systemprüfung",
  "ok": "Alles in Ordnung."
}
```

The keys of each page and their defaults are listed on the page's documentation. They follow one naming scheme:

| Pattern                         | Meaning                                                   | Example                          |
|---------------------------------|-----------------------------------------------------------|----------------------------------|
| `<row>_label`                   | Label of a table row                                      | `browser_label`, `download_label` |
| `<row>_<problem>`               | Instruction shown for a row that is not ok                | `browser_version_not_supported`  |
| `ok_lead` / `ok`                | Result banner when all requirements are met (lead, text)  |                                  |
| `warning_lead` / `warning`      | Result banner with restrictions (network page only)       |                                  |
| `failed_lead` / `failed`        | Result banner when a requirement is not met               |                                  |
| `<action>_button`               | Button text                                               | `next_step_button`               |

Placeholders in curly braces are replaced by the player: `{min_speed}` by the required speed (e.g. `0.80 Mbit/s`),
`{current}` and `{total}` by the progress of the network measurement.

The texts shared by the system and report pages, and by the network and report pages, have the same keys and
defaults on both.

## How results flow between the pages

`SYSTEM` and `NETWORK` send their results to the host in two ways:

- **Responses** (`dataParts`) – one data part with the id `responses`, holding a JSON array with one coded
  response per checked row (`id`, `status`, `value`, `score`), score `1` if the row passed without
  restrictions, `0` otherwise. Example:
  `{ "responses": "[{\"id\":\"browser\",\"status\":\"CODING_COMPLETE\",\"value\":\"Chrome 143\",\"score\":1}, …]" }`
- **Shared parameters** – key/value pairs (see `variables_syscheck.xlsx`) that the host passes on to the
  following units. The `REPORT` page reads only these and does not measure anything itself.

| Shared parameter        | Set by    | Example       |
|-------------------------|-----------|---------------|
| `os_label`              | `SYSTEM`  | `Windows`     |
| `os_version`            | `SYSTEM`  | `10/11`       |
| `os_rating`             | `SYSTEM`  | `ok`          |
| `browser_label`         | `SYSTEM`  | `Chrome`      |
| `browser_version`       | `SYSTEM`  | `143.0.0.0`   |
| `browser_rating`        | `SYSTEM`  | `ok`          |
| `resolution`            | `SYSTEM`  | `1920x1080`   |
| `resolution_rating`     | `SYSTEM`  | `failed`      |
| `window_resolution`     | `SYSTEM`  | `1280x720`    |
| `webgl`                 | `SYSTEM`  | `true`        |
| `touchdevice`           | `SYSTEM`  | `false`       |
| `download_mbit_actual`  | `NETWORK` | `2.18`        |
| `download_mbit_desired` | `NETWORK` | `0.80`        |
| `download_rating`       | `NETWORK` | `good`        |

`os_version` is `""` when the version can't be detected (e.g. Linux). Windows 10 and 11 are reported as `10/11`, see the
[Windows limitation](unit-definition/system.md#os). iPads are reported as `os_label` `iOS`, and on iOS
`os_version` is Safari's version (e.g. `26.5`), see [iPad and iOS](unit-definition/system.md#os).

Ratings of the system rows are `ok`, `warning`, `failed` or `unchecked` (check disabled). The download rating is
`good`, `ok`, `insufficient` or `no_connection`.

## Changes from version 0.1

- Texts are always in the top-level `messages`; `viewParameters.messages` of the network and report pages is gone.
- Texts are optional and fall back to built-in German defaults.
- Renamed keys:

  | 0.1                                      | 0.2                      |
  |------------------------------------------|--------------------------|
  | `success_lead` / `success`               | `ok_lead` / `ok`         |
  | `error_lead` / `error` (system, report)  | `failed_lead` / `failed` |
  | `slow_lead` / `slow` (network)           | `warning_lead` / `warning` |
  | `insufficient` (network)                 | `failed`                 |
  | `error` (network, no connection)         | `no_connection`          |
  | `download_row_label`                     | `download_label`         |
  | `download_label` (network)               | `download_summary_label` |
  | `intro_scenario_error`                   | `intro_scenario_failed`  |

- Removed: `textOverrides`, `viewParameters.download.message`, `viewParameters.resolution.limits[].message`.

## Validating

After adding or changing an example in `units/`, check that it is valid JSON:

```
npm run validate-data
```
