import * as BowserNamespace from 'bowser';

import { osInfoOf, osVersionOf } from './system-info.service';

const Bowser = ((BowserNamespace as { default?: typeof BowserNamespace }).default) ?? BowserNamespace;

function osVersionFor(userAgent: string): string {
  return osVersionOf(Bowser.getParser(userAgent).getOS());
}

describe('osVersionOf', () => {
  it('reports Windows by its release, not the NT version, with 10 and 11 as "10/11"', () => {
    expect(osVersionFor('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'))
      .toBe('10/11');
    expect(osVersionFor('Mozilla/5.0 (Windows NT 6.3; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36'))
      .toBe('8.1');
  });

  it('keeps the numeric version of other systems', () => {
    expect(osVersionFor('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'))
      .toBe('10.15.7');
    expect(osVersionFor('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'))
      .toBe('17.4');
  });

  it('is empty when the version cannot be detected', () => {
    expect(osVersionFor('Mozilla/5.0 (X11; Linux x86_64; rv:143.0) Gecko/20100101 Firefox/143.0')).toBe('');
  });
});

describe('osInfoOf', () => {
  const macSafari = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5 Safari/605.1.15';

  it('recognises an iPad that sends a Mac user agent by its touch points', () => {
    expect(osInfoOf(macSafari, 5)).toEqual({ name: 'iOS', version: '26.5', deviceType: 'tablet' });
  });

  it('keeps a Mac without touch points as macOS', () => {
    expect(osInfoOf(macSafari, 0)).toEqual({ name: 'macOS', version: '10.15.7', deviceType: 'desktop' });
  });

  it('takes the iOS version from Safari, since iOS 26 freezes the OS version at 18', () => {
    expect(osInfoOf('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1', 5))
      .toEqual({ name: 'iOS', version: '26.1', deviceType: 'mobile' });
  });

  it('keeps the user agent\'s iOS version for browsers without "Version/"', () => {
    expect(osInfoOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/122.0.6261.89 Mobile/15E148 Safari/604.1', 5).version)
      .toBe('17.4');
  });

  it('reports Windows by its release', () => {
    expect(osInfoOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', 0))
      .toEqual({ name: 'Windows', version: '10/11', deviceType: 'desktop' });
  });
});
