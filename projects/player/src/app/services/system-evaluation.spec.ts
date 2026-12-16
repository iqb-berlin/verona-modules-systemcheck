import { evaluateOs, evaluateTouch } from './system-evaluation';
import { DEFAULT_SYSTEM_MESSAGES } from '../interfaces/messages';

describe('system evaluation', () => {
  const config = { os: { enabled: true, limits: [{ os: 'linux', minVersion: '1' }] } };
  const messages = { ...DEFAULT_SYSTEM_MESSAGES, os_version_not_detected: 'not detected', os_version_not_supported: 'too old' };

  it('warns instead of failing when the version could not be detected', () => {
    expect(evaluateOs('Linux', '', config, messages)).toMatchObject({ status: 'warning', message: 'not detected' });
  });

  it('still rates a detected version', () => {
    expect(evaluateOs('Linux', '0.9', config, messages)).toMatchObject({ status: 'failed', message: 'too old' });
    expect(evaluateOs('Linux', '6.1', config, messages).status).toBe('ok');
  });

  it('rates Windows "10/11" as version 10', () => {
    const windows = (minVersion: string) => ({ os: { enabled: true, limits: [{ os: 'windows', minVersion }] } });
    expect(evaluateOs('Windows', '10/11', windows('10'), messages)).toMatchObject({ status: 'ok', detected: 'Windows 10/11' });
    expect(evaluateOs('Windows', '10/11', windows('8.1'), messages).status).toBe('ok');
    expect(evaluateOs('Windows', '10/11', windows('11'), messages).status).toBe('failed');
  });

  describe('touch', () => {
    const touchRequired = { touch: { enabled: true } };

    it('passes a touch device when touch is required', () => {
      expect(evaluateTouch(true, touchRequired, messages)).toMatchObject({ status: 'ok', message: undefined });
    });

    it('fails a device without touch input when touch is required', () => {
      expect(evaluateTouch(false, touchRequired, messages))
        .toMatchObject({ status: 'failed', message: DEFAULT_SYSTEM_MESSAGES.touch_not_supported });
    });

    it('only informs when the touch check is disabled', () => {
      expect(evaluateTouch(false, { touch: { enabled: false } }, messages).status).toBeUndefined();
    });
  });
});
