import { TestBed } from '@angular/core/testing';
import { App } from './app';
import reportStartCommand from '../../../../units/report_start_command.json';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should prompt to load a unit when standalone with nothing loaded yet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('load unit');
    expect(compiled.textContent).toContain('Load a unit definition to get started.');
  });

  it('does not send the shared parameters or any responses again from the report unit', async () => {
    const postMessageSpy = vi.spyOn(window.parent, 'postMessage').mockImplementation(() => {});
    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      expect(reportStartCommand.playerConfig.sharedParameters.length).toBeGreaterThan(0);
      window.dispatchEvent(new MessageEvent('message', { data: reportStartCommand }));
      fixture.detectChanges();
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('syscheck-player-report')).toBeTruthy();
      (compiled.querySelector('.report__finish-btn') as HTMLButtonElement).click();

      const sent = postMessageSpy.mock.calls.map(([message]) => message as {
        type: string; playerState?: unknown; unitState?: { dataParts: Record<string, string> }
      });
      const stateMessages = sent.filter(message => message.type === 'vopStateChangedNotification');
      expect(stateMessages.length).toBeGreaterThan(0);
      stateMessages.forEach(message => {
        expect(message.playerState).toBeUndefined();
        expect(message.unitState?.dataParts).toEqual({});
      });
      expect(sent.map(message => message.type)).toContain('vopUnitNavigationRequestedNotification');
    } finally {
      postMessageSpy.mockRestore();
    }
  });
});
