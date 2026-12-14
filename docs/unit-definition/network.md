# `NETWORK` – network speed

[← Unit definitions](../unit-definition.md)

The network page measures the download speed by downloading files in several rounds until the result is stable,
and rates the average against the configured speeds.

Examples: [`units/network.json`](../../units/network.json) (generated packages and external URLs),
[`units/network_ts.json`](../../units/network_ts.json) (files from the testcenter)

```json
{
  "id": "syscheck-unit-definition",
  "version": "0.2",
  "viewType": "NETWORK",
  "viewParameters": {
    "download": {
      "fileList": ["units/DHV002.voud", "units/DHV003.voud"],
      "minSpeed": 100000,
      "goodSpeed": 320000,
      "maxDeviance": 20000,
      "maxErrorPerSequence": 0,
      "maxSequenceRepetition": 3
    }
  }
}
```

## `viewParameters.download`

If `download` is missing, nothing is measured.

### What is downloaded

At least one of the three sources should be set; without any, the connection is rated `insufficient`.

| Field      | Type     | Description                                                                                                     |
|------------|----------|-----------------------------------------------------------------------------------------------------------------|
| `items`    | number[] | Sizes in bytes of random packages fetched from `<base>/speed-test/random-package/<size>` of the testcenter API. |
| `urlList`  | string[] | Absolute URLs of files to download (the server must allow CORS).                                                |
| `fileList` | string[] | Paths relative to the host's `directDownloadUrl`, e.g. files of the booklet's unit resources.                   |

`<base>` is the `directDownloadUrl` from the host's `playerConfig`. Without it (standalone mode) the player falls
back to `https://iqb-testcenter5.de/api`.

If `items` are set, `urlList` and `fileList` are downloaded in the first round only; without `items` they are
downloaded in every round. Each download times out after 45 seconds.

### How the speed is measured and rated

All speeds are in **bytes per second** (shown to the user as Mbit/s; `100000` B/s = 0.80 Mbit/s).

| Field                   | Type   | Required | Description                                                                                     |
|-------------------------|--------|----------|-------------------------------------------------------------------------------------------------|
| `minSpeed`              | number | yes      | Below this the connection is `insufficient` (row `failed`). Also shown as the required speed.  |
| `goodSpeed`             | number | yes      | Below this (and at least `minSpeed`) the connection is `ok` (row `warning`); above it `good`.  |
| `maxDeviance`           | number | yes      | A round is stable when its average differs by at most this from the average of earlier rounds. |
| `maxErrorPerSequence`   | number | yes      | Failed downloads allowed per round. More errors stop the measurement as `insufficient`.         |
| `maxSequenceRepetition` | number | yes      | Additional rounds allowed; at most `maxSequenceRepetition + 1` rounds are run.                  |

The measurement:

1. Each round downloads all configured files one after another; the round's speed is the average of the
   per-file speeds (size / duration).
2. If a round has more than `maxErrorPerSequence` failed downloads, measuring stops and the result is
   `insufficient` – or `no_connection` if every download failed.
3. At least three rounds are run. After that, measuring stops as soon as a round deviates by at most
   `maxDeviance` from the average of the previous rounds, or when the round limit is reached.
4. The average of all rounds is rated with `minSpeed` and `goodSpeed`.

## `messages`

All texts are optional; set only the ones to change.

| Rating          | Row status | Row instruction          | Banner                            |
|-----------------|------------|--------------------------|-----------------------------------|
| `good`          | `ok`       | –                        | `ok_lead` / `ok`                  |
| `ok`            | `warning`  | `download_slow`          | `warning_lead` / `warning`        |
| `insufficient`  | `failed`   | `download_insufficient`  | `failed_lead` / `failed`          |
| `no_connection` | `failed`   | `download_no_connection` | `failed_lead` / `no_connection`   |

| Key                      | Default                                                                                           |
|--------------------------|---------------------------------------------------------------------------------------------------|
| `title`                  | Prüfung der Netzwerkgeschwindigkeit                                                               |
| `measuring_download`     | Downloadgeschwindigkeit wird gemessen …                                                           |
| `downloading_file`       | Datei {current} von {total} wird heruntergeladen …                                                |
| `download_round`         | Durchgang {current} von {total} – `{total}` is the maximum number of rounds                       |
| `done`                   | Die Netzwerkprüfung ist abgeschlossen.                                                            |
| `download_summary_label` | Download – label below the big speed value                                                        |
| `download_label`         | Geschwindigkeit-Download                                                                          |
| `download_desired_label` | Benötigte Geschwindigkeit                                                                         |
| `download_slow`          | Ihre Verbindung ist eingeschränkt. Beim Laden des Tests kann es zu Wartezeiten kommen.            |
| `download_insufficient`  | Ihre Verbindung ist zu langsam. Benötigt werden mindestens {min_speed}.                           |
| `download_no_connection` | Es konnte keine Verbindung hergestellt werden.                                                    |
| `ok_lead`                | Verbindung erfolgreich!                                                                           |
| `ok`                     | Ihre Verbindung ist für den Test geeignet.                                                        |
| `warning_lead`           | Ihre Verbindung ist eingeschränkt!                                                                |
| `warning`                | Beim Laden des Tests kann es zu Wartezeiten kommen.                                               |
| `failed_lead`            | Ihre Verbindung erfüllt nicht die Anforderungen!                                                  |
| `failed`                 | Ihre Verbindung ist zu langsam oder zu instabil für den Test. Benötigt werden mindestens {min_speed}. |
| `no_connection`          | Es konnte keine Verbindung hergestellt werden.                                                    |
| `instructions_button`    | Anleitung anzeigen                                                                                |
| `next_step_button`       | Zum nächsten Schritt                                                                              |

## Results

One response `download` with the measured speed in Mbit/s (two decimals, e.g. `25.34`) and score `1` for `good`. Shared parameters:
`download_mbit_actual`, `download_mbit_desired` (= `minSpeed` in Mbit/s) and `download_rating`
(`good`, `ok`, `insufficient` or `no_connection`).
