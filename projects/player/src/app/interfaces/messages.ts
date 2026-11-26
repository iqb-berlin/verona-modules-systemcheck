/**
 * Texts of the pages. Every text has a built-in German default; a unit definition's top-level
 * `messages` only lists the texts it wants to change.
 *
 * Naming: `<row>_label` labels a row, `<row>_<problem>` is the instruction shown for a row that is
 * not ok, `ok`/`warning`/`failed` (+ `_lead`) are the result banner of a page.
 */

/** texts every checking page has */
export interface CommonMessages {
  title: string;
  instructions_button: string;
  ok_lead: string;
  ok: string;
  failed_lead: string;
  failed: string;
}

/** rows of the system data, used by the SYSTEM and the REPORT page */
export interface SystemRowMessages {
  browser_label: string;
  os_label: string;
  resolution_label: string;
  window_resolution_label: string;
  touch_label: string;
  webgl_label: string;
  touch_value_yes: string;
  touch_value_no: string;
  webgl_value_yes: string;
  webgl_value_no: string;
  browser_not_supported: string;
  browser_version_not_supported: string;
  browser_version_not_detected: string;
  os_not_supported: string;
  os_version_not_supported: string;
  os_version_not_detected: string;
  resolution_not_supported: string;
  touch_not_supported: string;
  webgl_not_supported: string;
}

/** rows of the download speed, used by the NETWORK and the REPORT page */
export interface DownloadRowMessages {
  download_label: string;
  download_desired_label: string;
  download_slow: string;
  /** {min_speed} is replaced by the required speed, e.g. "0.80 Mbit/s" */
  download_insufficient: string;
  download_no_connection: string;
}

export interface SystemMessages extends CommonMessages, SystemRowMessages {
  intro_text: string;
  intro_scenarios: string;
  intro_scenario_ok: string;
  intro_scenario_failed: string;
  intro_note: string;
  device_type_label: string;
  next_step_button: string;
}

export interface NetworkMessages extends CommonMessages, DownloadRowMessages {
  /** label below the big speed value */
  download_summary_label: string;
  measuring_download: string;
  /** {current} and {total} are replaced, e.g. "Datei 1 von 6 wird heruntergeladen …" */
  downloading_file: string;
  /** {current} and {total} (maximum rounds) are replaced, e.g. "Durchgang 2 von 4" */
  download_round: string;
  done: string;
  warning_lead: string;
  warning: string;
  /** banner text when no connection was possible at all; the lead is failed_lead */
  no_connection: string;
  next_step_button: string;
}

export interface ReportMessages extends CommonMessages, SystemRowMessages, DownloadRowMessages {
  system_section_title: string;
  network_section_title: string;
  missing_value: string;
  note_lead: string;
  note_text: string;
  /** shown as mailto link after note_text; empty = no link */
  contact_email: string;
  finish_button: string;
  print_button: string;
}

export type Messages = SystemMessages | NetworkMessages | ReportMessages;

const COMMON: Omit<CommonMessages, 'title'> = {
  instructions_button: 'Anleitung anzeigen',
  ok_lead: 'Ihr Endgerät erfüllt alle Anforderungen!',
  ok: 'Sie müssen nichts weiter tun.',
  failed_lead: 'Ihr Endgerät erfüllt nicht alle Anforderungen!',
  failed: 'Klicken Sie auf den roten Button „Anleitung anzeigen“, um zu sehen, wie Sie die Anforderung erfüllen können.'
};

const SYSTEM_ROWS: SystemRowMessages = {
  browser_label: 'Browser',
  os_label: 'Betriebssystem',
  resolution_label: 'Bildschirmauflösung',
  window_resolution_label: 'Fensterauflösung',
  touch_label: 'Touch-Eingabe',
  webgl_label: 'WebGL',
  touch_value_yes: 'Touchscreen erkannt',
  touch_value_no: 'Kein Touchscreen erkannt',
  webgl_value_yes: 'WebGL wird unterstützt',
  webgl_value_no: 'WebGL wird nicht unterstützt',
  browser_not_supported: 'Ihr Browser wird nicht unterstützt. Bitte verwenden Sie einen anderen Browser.',
  browser_version_not_supported: 'Die Version Ihres Browsers ist zu alt. Bitte aktualisieren Sie Ihren Browser.',
  browser_version_not_detected: 'Die Version Ihres Browsers konnte nicht ermittelt werden. Bitte prüfen Sie selbst, ob sie die Anforderungen erfüllt.',
  os_not_supported: 'Ihr Betriebssystem wird nicht unterstützt.',
  os_version_not_supported: 'Die Version Ihres Betriebssystems ist zu alt. Bitte aktualisieren Sie Ihr Betriebssystem.',
  os_version_not_detected: 'Die Version Ihres Betriebssystems konnte nicht ermittelt werden. Bitte prüfen Sie selbst, ob sie die Anforderungen erfüllt.',
  resolution_not_supported: 'Ihre Bildschirmauflösung ist zu gering.',
  touch_not_supported: 'Ihr Gerät verfügt über eine Touch-Eingabe, die für diesen Test nicht zulässig ist.',
  webgl_not_supported: 'Ihr Browser unterstützt WebGL nicht.'
};

const DOWNLOAD_ROWS: DownloadRowMessages = {
  download_label: 'Geschwindigkeit-Download',
  download_desired_label: 'Benötigte Geschwindigkeit',
  download_slow: 'Ihre Verbindung ist eingeschränkt. Beim Laden des Tests kann es zu Wartezeiten kommen.',
  download_insufficient: 'Ihre Verbindung ist zu langsam. Benötigt werden mindestens {min_speed}.',
  download_no_connection: 'Es konnte keine Verbindung hergestellt werden.'
};

export const DEFAULT_SYSTEM_MESSAGES: SystemMessages = {
  ...COMMON,
  ...SYSTEM_ROWS,
  title: 'Ermittlung von Systemdaten',
  intro_text: 'Die Systemdaten Ihres Endgeräts werden automatisch ermittelt und tabellarisch angezeigt. Links stehen die Systemdaten, rechts davon wird der ermittelte Wert angezeigt.',
  intro_scenarios: 'Nach Ermittlung der Systemdaten sind folgende Szenarien möglich:',
  intro_scenario_ok: 'Ein grünes Häkchen zeigt, dass alle Anforderungen erfüllt sind. Sie müssen nichts weiter tun.',
  intro_scenario_failed: 'Ein rotes Warnsymbol zeigt an, dass eine Anforderung nicht erfüllt ist. Klicken Sie in diesem Fall auf den Button „Anleitung anzeigen“, um konkrete Schritte zur Behebung zu erhalten.',
  intro_note: 'Für eine Durchführung eines Tests mit Ihrem Endgerät ist die vollständige Erfüllung aller Anforderungen erforderlich.',
  device_type_label: 'Gerätetyp',
  next_step_button: 'Zum nächsten Schritt'
};

export const DEFAULT_NETWORK_MESSAGES: NetworkMessages = {
  ...COMMON,
  ...DOWNLOAD_ROWS,
  title: 'Prüfung der Netzwerkgeschwindigkeit',
  download_summary_label: 'Download',
  measuring_download: 'Downloadgeschwindigkeit wird gemessen …',
  downloading_file: 'Datei {current} von {total} wird heruntergeladen …',
  download_round: 'Durchgang {current} von {total}',
  done: 'Die Netzwerkprüfung ist abgeschlossen.',
  ok_lead: 'Verbindung erfolgreich!',
  ok: 'Ihre Verbindung ist für den Test geeignet.',
  warning_lead: 'Ihre Verbindung ist eingeschränkt!',
  warning: 'Beim Laden des Tests kann es zu Wartezeiten kommen.',
  failed_lead: 'Ihre Verbindung erfüllt nicht die Anforderungen!',
  failed: 'Ihre Verbindung ist zu langsam oder zu instabil für den Test. Benötigt werden mindestens {min_speed}.',
  no_connection: 'Es konnte keine Verbindung hergestellt werden.',
  next_step_button: 'Zum nächsten Schritt'
};

export const DEFAULT_REPORT_MESSAGES: ReportMessages = {
  ...COMMON,
  ...SYSTEM_ROWS,
  ...DOWNLOAD_ROWS,
  title: 'Bericht',
  system_section_title: 'Ermittlung von Systemdaten',
  network_section_title: 'Prüfung der Netzwerkgeschwindigkeit',
  missing_value: 'nicht ermittelt',
  note_lead: 'Hinweis:',
  note_text: 'Die Ergebnisse des Systemchecks werden automatisch übermittelt.',
  contact_email: '',
  finish_button: 'Systemcheck abschließen',
  print_button: 'Drucken'
};

/** the defaults, overridden by the texts the unit definition sets */
export function withDefaults<T extends Messages>(defaults: T, overrides: Partial<T> | undefined): T {
  return { ...defaults, ...overrides };
}
