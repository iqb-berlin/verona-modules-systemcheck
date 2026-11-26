import { NetworkMessages, ReportMessages, SystemMessages } from './messages';

export type viewTypes = 'WELCOME' | 'SYSTEM' | 'NETWORK' | 'REPORT';

export interface Unit {
  id: 'syscheck-unit-definition';
  version: string;
  viewType: viewTypes;
  viewParameters?: SystemContextViewParameters | NetworkViewParameters | ReportViewParameters;
  /** texts to change; everything missing falls back to the built-in defaults, see messages.ts */
  messages?: Partial<SystemMessages> | Partial<NetworkMessages> | Partial<ReportMessages>;
}

export interface BrowserLimit {
  browser: string;
  minVersion?: string;
  message?: string;
}

export interface OsLimit {
  os: string;
  minVersion?: string;
  message?: string;
}

export interface ResolutionLimit {
  width: number;
  height: number;
}

export interface BrowserCheckParameters {
  enabled: boolean;
  limits: BrowserLimit[];
}

export interface OsCheckParameters {
  enabled: boolean;
  limits: OsLimit[];
}

export interface ResolutionCheckParameters {
  enabled: boolean;
  limits: ResolutionLimit[];
}

export interface BooleanCheckParameters {
  enabled: boolean;
}

export interface SystemContextViewParameters {
  browser?: BrowserCheckParameters;
  os?: OsCheckParameters;
  resolution?: ResolutionCheckParameters;
  touch?: BooleanCheckParameters;
  webgl?: BooleanCheckParameters;
}

export interface SpeedCheckParameters {
  items?: number[];
  minSpeed: number;
  goodSpeed: number;
  maxDeviance: number;
  maxErrorPerSequence: number;
  maxSequenceRepetition: number;
}

export interface DownloadCheckParameters extends SpeedCheckParameters {
  urlList?: string[];
  fileList?: string[];
}

export interface NetworkViewParameters {
  download?: DownloadCheckParameters;
}

export interface ReportViewParameters {
  /** requirements to rate the shared system values against; use the same as in the SYSTEM unit */
  system?: SystemContextViewParameters;
}
