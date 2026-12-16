# `SYSTEM` – system data

[← Unit definitions](../unit-definition.md)

The system page detects the device's browser, operating system, screen resolution, touch input and WebGL support,
shows them in a table and rates each value against the configured requirements. Device type and window resolution
are shown for information only.

Example: [`units/system.json`](../../units/system.json)

```json
{
  "id": "syscheck-unit-definition",
  "version": "0.2",
  "viewType": "SYSTEM",
  "viewParameters": {
    "browser":    { "enabled": true, "limits": [{ "browser": "chrome", "minVersion": "143" }] },
    "os":         { "enabled": true, "limits": [{ "os": "windows", "minVersion": "10" }] },
    "resolution": { "enabled": true, "limits": [{ "width": 1200, "height": 800 }] },
    "touch":      { "enabled": false },
    "webgl":      { "enabled": true }
  }
}
```

## `viewParameters`

All checks are optional. If a check is missing or `enabled` is `false`, its row is still shown, but only as
information, without a rating.

### `browser`

| Field     | Type    | Description                    |
|-----------|---------|--------------------------------|
| `enabled` | boolean | Rate the browser.              |
| `limits`  | array   | Supported browsers, see below. |

Each limit:

| Field        | Type   | Required | Description                                                                                  |
|--------------|--------|----------|----------------------------------------------------------------------------------------------|
| `browser`    | string | yes      | Browser name as detected by [bowser](https://github.com/bowser-js/bowser), case-insensitive, e.g. `chrome`, `firefox`, `safari`, `microsoft edge`. |
| `minVersion` | string | no       | Minimum version, compared part by part (`"143"`, `"17.4"`).                                  |
| `message`    | string | no       | Instruction for this browser, shown instead of the generic text when the limit is not met.   |

### `os`

Same as `browser`, but with the field `os` instead of `browser`, e.g. `windows`, `macos`, `ios`, `android`, `linux`.

The version is compared as detected: e.g. `10.15.7` for macOS, `17.4` for iOS, `14` for Android. Windows is
detected by its release (`10/11`, `8.1`, `7`), not by its internal NT version.

> **iPad and iOS.** iPads are detected as `ios` with device type `tablet`, even though Safari on the iPad
> sends the user agent of a Mac (`Macintosh; Intel Mac OS X 10_15_7`): a "Mac" with a touch screen is taken
> to be an iPad. Since iOS 26, Safari no longer reports the real OS version in its user agent, so on iOS the
> version is taken from Safari's version instead (Safari `26.5` ships with iOS `26.5`; a patch release like
> iOS `26.5.1` is detected as `26.5`). Browsers other than Safari on iOS (Chrome, Firefox) don't send
> Safari's version: for them the version in the user agent is used, which is `18.x` on iOS 26 and later.

> **Limitation – Windows 10 and 11 can't be told apart.** Browsers report Windows 11 exactly like Windows 10,
> so both are detected as version `10/11` (shown as "Windows 10/11", and the shared parameter `os_version` is
> `"10/11"`). For `minVersion` it counts as `10`: a `minVersion` of `"11"` would therefore fail on every Windows 11
> device; use `"10"` at most.

### Rating of browser and OS

| Situation                                  | Status    | Instruction                                                 |
|--------------------------------------------|-----------|-------------------------------------------------------------|
| Detected name not in `limits`              | `warning` | `browser_not_supported` / `os_not_supported`                |
| Name listed, but no `minVersion`           | `warning` | limit `message`, else `*_not_supported`                     |
| Version could not be detected (e.g. Linux) | `warning` | `browser_version_not_detected` / `os_version_not_detected`  |
| Version lower than `minVersion`            | `failed`  | limit `message`, else `*_version_not_supported`             |
| Version at least `minVersion`              | `ok`      | –                                                           |

### `resolution`

| Field     | Type    | Description                                      |
|-----------|---------|--------------------------------------------------|
| `enabled` | boolean | Rate the screen resolution.                      |
| `limits`  | array   | Objects with `width` and `height` in pixels.     |

The screen resolution passes if width **and** height are at least those of **any** limit. An empty `limits` list
always passes. Otherwise the row is `failed` with `resolution_not_supported`.

### `touch`

`{ "enabled": true }` – the device must support touch input. A device without touch input fails with
`touch_not_supported`.

### `webgl`

`{ "enabled": true }` – the browser must support WebGL (1 or 2). Otherwise the row fails with `webgl_not_supported`.

## `messages`

All texts are optional; set only the ones to change. The page passes when no row is `failed` – warnings do not
fail it – and then shows `ok_lead`/`ok`, otherwise `failed_lead`/`failed`.

| Key                             | Default                                                                                   |
|---------------------------------|-------------------------------------------------------------------------------------------|
| `title`                         | Ermittlung von Systemdaten                                                                |
| `intro_text`                    | Die Systemdaten Ihres Endgeräts werden automatisch ermittelt und tabellarisch angezeigt. … |
| `intro_scenarios`               | Nach Ermittlung der Systemdaten sind folgende Szenarien möglich:                          |
| `intro_scenario_ok`             | Ein grünes Häkchen zeigt, dass alle Anforderungen erfüllt sind. …                         |
| `intro_scenario_failed`         | Ein rotes Warnsymbol zeigt an, dass eine Anforderung nicht erfüllt ist. …                 |
| `intro_note`                    | Für eine Durchführung eines Tests mit Ihrem Endgerät ist die vollständige Erfüllung …     |
| `browser_label`                 | Browser                                                                                   |
| `os_label`                      | Betriebssystem                                                                            |
| `resolution_label`              | Bildschirmauflösung                                                                       |
| `window_resolution_label`       | Fensterauflösung                                                                          |
| `device_type_label`             | Gerätetyp                                                                                 |
| `touch_label`                   | Touch-Eingabe                                                                             |
| `webgl_label`                   | WebGL                                                                                     |
| `touch_value_yes`               | Touchscreen erkannt                                                                       |
| `touch_value_no`                | Kein Touchscreen erkannt                                                                  |
| `webgl_value_yes`               | WebGL wird unterstützt                                                                    |
| `webgl_value_no`                | WebGL wird nicht unterstützt                                                              |
| `browser_not_supported`         | Ihr Browser wird nicht unterstützt. Bitte verwenden Sie einen anderen Browser.            |
| `browser_version_not_supported` | Die Version Ihres Browsers ist zu alt. Bitte aktualisieren Sie Ihren Browser.             |
| `browser_version_not_detected`  | Die Version Ihres Browsers konnte nicht ermittelt werden. …                               |
| `os_not_supported`              | Ihr Betriebssystem wird nicht unterstützt.                                                |
| `os_version_not_supported`      | Die Version Ihres Betriebssystems ist zu alt. Bitte aktualisieren Sie Ihr Betriebssystem. |
| `os_version_not_detected`       | Die Version Ihres Betriebssystems konnte nicht ermittelt werden. …                        |
| `resolution_not_supported`      | Ihre Bildschirmauflösung ist zu gering.                                                   |
| `touch_not_supported`           | Ihr Gerät verfügt über keine Touch-Eingabe, die für diesen Test erforderlich ist.         |
| `webgl_not_supported`           | Ihr Browser unterstützt WebGL nicht.                                                      |
| `ok_lead`                       | Ihr Endgerät erfüllt alle Anforderungen!                                                  |
| `ok`                            | Sie müssen nichts weiter tun.                                                             |
| `failed_lead`                   | Ihr Endgerät erfüllt nicht alle Anforderungen!                                            |
| `failed`                        | Klicken Sie auf den roten Button „Anleitung anzeigen“, um zu sehen, wie …                 |
| `instructions_button`           | Anleitung anzeigen                                                                        |
| `next_step_button`              | Zum nächsten Schritt                                                                      |

Long defaults are shortened here (…); the full texts are in
[`messages.ts`](../../projects/player/src/app/interfaces/messages.ts).

## Results

One response per checked row (`browser`, `os`, `resolution`, `touch`, `webgl`) with the detected value and score
`1` for `ok`. Shared parameters: `os_label`, `os_version`, `os_rating`, `browser_label`, `browser_version`,
`browser_rating`, `resolution`, `resolution_rating`, `window_resolution`, `webgl`, `touchdevice`.
