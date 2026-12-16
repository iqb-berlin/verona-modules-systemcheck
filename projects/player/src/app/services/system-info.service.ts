import { Injectable, signal } from '@angular/core';
import * as BowserNamespace from 'bowser';

// bowser is a CommonJS module (`export =`); depending on the bundler's interop,
// the actual exports land either on the namespace object itself or on `.default`.
const Bowser = ((BowserNamespace as { default?: typeof BowserNamespace }).default) ?? BowserNamespace;

/**
 * The OS version as listed in variables_syscheck.xlsx (os_version), e.g. "8.1" for Windows 8.1.
 * bowser reports Windows as the NT kernel version ("NT 10.0"); its versionName holds the release
 * ("10", "8.1", "7"). Windows 11 sends "NT 10.0" too and can't be told apart from Windows 10, so
 * both are reported as "10/11".
 */
export function osVersionOf(os: { name?: string; version?: string; versionName?: string }): string {
  if (os.name === 'Windows' && os.versionName) return os.versionName === '10' ? '10/11' : os.versionName;
  return os.version ?? '';
}

/**
 * Since iPadOS 13, Safari on the iPad asks for desktop websites and sends a Mac user agent
 * ("Macintosh; Intel Mac OS X 10_15_7"). Macs have no touch screen, so touch points give it away.
 */
export function isIPadAsMac(osName: string, maxTouchPoints: number): boolean {
  return osName === 'macOS' && maxTouchPoints > 1;
}

/**
 * The iOS version, taken from Safari's version ("Version/26.5" ships with iOS 26.5) when the user
 * agent has one: an iPad sending a Mac user agent reports a fixed "10_15_7", and since iOS 26
 * Safari freezes the OS version in its user agent at 18. Browsers without "Version/" (Chrome's
 * CriOS, Firefox's FxiOS) keep the OS version of the user agent.
 */
export function iosVersionOf(userAgent: string, uaOsVersion: string): string {
  return /Version\/(\d+(?:\.\d+)*)/.exec(userAgent)?.[1] ?? uaOsVersion;
}

export interface OsInfo {
  name: string;
  version: string;
  deviceType: string;
}

export function osInfoOf(userAgent: string, maxTouchPoints: number): OsInfo {
  const parser = Bowser.getParser(userAgent);
  const os = parser.getOS();
  const name = os.name ?? '';
  const deviceType = parser.getPlatformType() || 'desktop';
  if (isIPadAsMac(name, maxTouchPoints)) {
    return { name: 'iOS', version: iosVersionOf(userAgent, ''), deviceType: 'tablet' };
  }
  if (name === 'iOS') {
    return { name, version: iosVersionOf(userAgent, os.version ?? ''), deviceType };
  }
  return { name, version: osVersionOf(os), deviceType };
}

export interface Resolution {
  width: number;
  height: number;
}

@Injectable({
  providedIn: 'root'
})
export class SystemInfoService {
  private readonly parser = Bowser.getParser(window.navigator.userAgent);

  private readonly osInfo = osInfoOf(window.navigator.userAgent, navigator.maxTouchPoints ?? 0);

  readonly windowResolution = signal<Resolution>(SystemInfoService.readWindowResolution());

  constructor() {
    // eslint-disable-next-line no-console
    console.log('syscheck: detected user agent info', {
      userAgent: this.parser.getUA(),
      ...this.parser.getResult(),
      maxTouchPoints: navigator.maxTouchPoints,
      osInfo: this.osInfo
    });

    window.addEventListener('resize', () => {
      this.windowResolution.set(SystemInfoService.readWindowResolution());
    });
  }

  private static readWindowResolution(): Resolution {
    return { width: window.innerWidth, height: window.innerHeight };
  }

  get browserName(): string {
    return this.parser.getBrowserName();
  }

  get browserVersion(): string {
    return this.parser.getBrowserVersion() ?? '';
  }

  get osName(): string {
    return this.osInfo.name;
  }

  get osVersion(): string {
    return this.osInfo.version;
  }

  get deviceType(): string {
    return this.osInfo.deviceType;
  }

  get screenResolution(): Resolution {
    return { width: window.screen.width, height: window.screen.height };
  }

  // eslint-disable-next-line class-methods-use-this
  get hasTouch(): boolean {
    return navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  }

  // eslint-disable-next-line class-methods-use-this
  get hasWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
      return false;
    }
  }
}
