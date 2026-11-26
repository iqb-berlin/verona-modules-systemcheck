# `REPORT` – report

[← Unit definitions](../unit-definition.md)

The report page summarises the results of the `SYSTEM` and `NETWORK` units in two sections. It does not measure
anything: all values come from the **shared parameters** the host passes in `playerConfig.sharedParameters`.
The report sends no responses or shared parameters itself.

Example: [`units/report.json`](../../units/report.json); a complete start command with shared parameters for
testing is [`units/report_start_command.json`](../../units/report_start_command.json).

```json
{
  "id": "syscheck-unit-definition",
  "version": "0.2",
  "viewType": "REPORT",
  "viewParameters": {
    "system": {
      "browser":    { "enabled": true, "limits": [{ "browser": "chrome", "minVersion": "143" }] },
      "os":         { "enabled": true, "limits": [{ "os": "windows", "minVersion": "10" }] },
      "resolution": { "enabled": true, "limits": [{ "width": 1200, "height": 800 }] },
      "touch":      { "enabled": true },
      "webgl":      { "enabled": true }
    }
  },
  "messages": {
    "note_text": "Die Ergebnisse des Systemchecks werden automatisch übermittelt. Bei Fragen wenden Sie sich bitte an:",
    "contact_email": "support@example.org"
  }
}
```

## `viewParameters.system`

The requirements to rate the system values against. It has exactly the structure of the `SYSTEM` unit's
`viewParameters` – see [`SYSTEM`](system.md#viewparameters). **Use the same values as in the `SYSTEM` unit**,
otherwise the report can rate differently from the system page. In the report, the touch and WebGL rows show no
status icon.

The network rows need no configuration: their rating is taken from `download_rating`, the required speed from
`download_kbit_desired`.

If a shared parameter is missing, its row shows `missing_value` instead of a value and is not rated.

## `messages`

All texts are optional; set only the ones to change. The report uses the same keys and defaults as the other
pages for its rows:

- system rows: the labels, `*_value_yes`/`*_value_no` and instructions of the [`SYSTEM` page](system.md#messages)
  (not `device_type_label`, the intro texts or `next_step_button`)
- network rows: `download_label`, `download_desired_label`, `download_slow`, `download_insufficient` and
  `download_no_connection` of the [`NETWORK` page](network.md#messages)
- `ok_lead`, `ok`, `failed_lead`, `failed` and `instructions_button`, with the same defaults as on the `SYSTEM` page

The banner shows `ok_lead`/`ok` if no row is `failed`, otherwise `failed_lead`/`failed`. Texts only on the report:

| Key                     | Default                                                          |
|-------------------------|------------------------------------------------------------------|
| `title`                 | Bericht                                                          |
| `system_section_title`  | Ermittlung von Systemdaten                                       |
| `network_section_title` | Prüfung der Netzwerkgeschwindigkeit                              |
| `missing_value`         | nicht ermittelt                                                  |
| `note_lead`             | Hinweis:                                                         |
| `note_text`             | Die Ergebnisse des Systemchecks werden automatisch übermittelt.  |
| `contact_email`         | *(empty)* – if set, shown as mailto link after `note_text`       |
| `finish_button`         | Systemcheck abschließen                                          |
| `print_button`          | Drucken                                                          |
