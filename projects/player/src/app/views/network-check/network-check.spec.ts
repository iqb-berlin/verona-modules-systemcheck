import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkCheck } from './network-check';
import { NetworkViewParameters } from '../../interfaces/unit';
import { DEFAULT_NETWORK_MESSAGES, NetworkMessages } from '../../interfaces/messages';
import { Response } from '@iqbspecs/response/response.interface';

import { SpeedTestResult, SpeedTestService } from '../../services/speed-test.service';

describe('NetworkCheck', () => {
  let component: NetworkCheck;
  let fixture: ComponentFixture<NetworkCheck>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkCheck],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkCheck);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('viewParameters', {});
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('NetworkCheck overall message', () => {
  const viewParameters: NetworkViewParameters = {
    download: {
      items: [1000, 2000],
      minSpeed: 100000,
      goodSpeed: 320000,
      maxDeviance: 20000,
      maxErrorPerSequence: 0,
      maxSequenceRepetition: 3
    }
  };
  const messages: Partial<NetworkMessages> = {
    no_connection: 'no connection',
    download_no_connection: 'no connection row',
    failed: 'too slow, required: {min_speed}',
    download_insufficient: 'row too slow, required: {min_speed}',
    download_slow: 'row slow'
  };

  let emitted: { key: string; value?: string }[] = [];
  let emittedResponses: Record<string, Response[]> = {};

  async function runWith(
    result: SpeedTestResult | ((size: number) => SpeedTestResult),
    params: NetworkViewParameters = viewParameters,
    texts: Partial<NetworkMessages> | undefined = messages
  ): Promise<NetworkCheck> {
    TestBed.configureTestingModule({
      imports: [NetworkCheck],
      providers: [{
        provide: SpeedTestService,
        useValue: {
          benchmarkDownloadSize: async (_: string, size: number) => (typeof result === 'function' ? result(size) : result),
          benchmarkDownloadUrl: async () => result
        }
      }]
    });
    const fixture = TestBed.createComponent(NetworkCheck);
    fixture.componentRef.setInput('viewParameters', params);
    fixture.componentRef.setInput('messages', texts);
    fixture.componentInstance.stateChanged.subscribe(state => {
      emitted = state.sharedParameters;
      emittedResponses = state.dataParts;
    });
    fixture.detectChanges();
    await vi.waitUntil(() => !fixture.componentInstance.running());
    return fixture.componentInstance;
  }

  it('says no connection is possible only when every request failed', async () => {
    const component = await runWith({ size: 0, durationMs: 10, error: 'network error' });
    expect(component.overallRating()).toBe('insufficient');
    expect(component.overallMessage()).toBe('no connection');
    expect(emitted).toContainEqual({ key: 'download_rating', value: 'no_connection' });
    expect(emitted).toContainEqual({ key: 'download_mbit_actual', value: '0.00' });
    expect(component.downloadResult()?.message).toBe('no connection row');
    expect(emittedResponses['download']).toEqual([{
      id: 'download', status: 'CODING_COMPLETE', value: '0.00', score: 0
    }]);
  });

  it('says the connection is too slow when requests succeed below minSpeed', async () => {
    // 1 kB/s, well below minSpeed
    const component = await runWith(size => ({ size, durationMs: size, error: null }));
    expect(component.overallRating()).toBe('insufficient');
    expect(component.overallMessage()).toBe('too slow, required: 0.80 Mbit/s');
    expect(emitted).toContainEqual({ key: 'download_rating', value: 'insufficient' });
    expect(component.downloadResult()?.message).toBe('row too slow, required: 0.80 Mbit/s');
  });

  it('shows the slow instructions in the download row when the connection is ok but not good', async () => {
    // 200 bytes per ms = 200,000 B/s, between minSpeed and goodSpeed
    const component = await runWith(size => ({ size, durationMs: size / 200, error: null }));
    expect(component.overallRating()).toBe('ok');
    expect(component.downloadResult()?.message).toBe('row slow');
  });

  it('falls back to the default texts when the unit sets none', async () => {
    // 200 bytes per ms = 200,000 B/s, between minSpeed and goodSpeed
    const component = await runWith(size => ({ size, durationMs: size / 200, error: null }), viewParameters, {});
    expect(component.bannerLead()).toBe(DEFAULT_NETWORK_MESSAGES.warning_lead);
    expect(component.overallMessage()).toBe(DEFAULT_NETWORK_MESSAGES.warning);
    expect(component.downloadResult()?.message).toBe(DEFAULT_NETWORK_MESSAGES.download_slow);
  });

  it('says the connection is too slow when only some requests failed', async () => {
    const component = await runWith(size => (size === 1000
      ? { size: 0, durationMs: 10, error: 'timeout' }
      : { size, durationMs: 1, error: null }));
    expect(component.overallMessage()).toBe('too slow, required: 0.80 Mbit/s');
  });

  it('sends a scored download response and the Mbit/s values when the connection is good', async () => {
    // 1000 bytes per ms = 1,000,000 B/s = 8.00 Mbit/s, above goodSpeed
    await runWith(size => ({ size, durationMs: size / 1000, error: null }));
    expect(emitted).toContainEqual({ key: 'download_rating', value: 'good' });
    expect(emitted).toContainEqual({ key: 'download_mbit_actual', value: '8.00' });
    expect(emitted).toContainEqual({ key: 'download_mbit_desired', value: '0.80' });
    expect(emittedResponses['download']).toEqual([{
      id: 'download', status: 'CODING_COMPLETE', value: '8.00', score: 1
    }]);
  });

  it('rates insufficient instead of NaN/good when there is nothing to measure', async () => {
    const component = await runWith(
      { size: 0, durationMs: 10, error: null },
      { ...viewParameters, download: { ...viewParameters.download!, items: [] } }
    );
    expect(component.overallRating()).toBe('insufficient');
    expect(emitted).toContainEqual({ key: 'download_mbit_actual', value: '0.00' });
    expect(emitted).toContainEqual({ key: 'download_rating', value: 'insufficient' });
    expect(emittedResponses['download']?.[0].score).toBe(0);
  });

  it('shows "Datei x von n" while downloading, fetching each file once per round', async () => {
    const statuses: string[] = [];
    const rounds: string[] = [];
    const urls: string[] = [];
    let component: NetworkCheck | undefined;
    TestBed.configureTestingModule({
      imports: [NetworkCheck],
      providers: [{
        provide: SpeedTestService,
        useValue: {
          benchmarkDownloadSize: async () => ({ size: 0, durationMs: 1, error: 'unexpected' }),
          benchmarkDownloadUrl: async (url: string) => {
            statuses.push(component!.statusMessage());
            rounds.push(component!.roundMessage());
            urls.push(url);
            return { size: 1_000_000, durationMs: 1000, error: null };
          }
        }
      }]
    });
    const fixture = TestBed.createComponent(NetworkCheck);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('directDownloadUrl', 'https://example.org/api');
    fixture.componentRef.setInput('viewParameters', {
      download: { ...viewParameters.download!, items: [], fileList: ['a.voud', 'b.voud', 'c.voud'] }
    } satisfies NetworkViewParameters);
    fixture.detectChanges();
    await vi.waitUntil(() => !component!.running());

    expect(statuses.slice(0, 3)).toEqual([
      'Datei 1 von 3 wird heruntergeladen …',
      'Datei 2 von 3 wird heruntergeladen …',
      'Datei 3 von 3 wird heruntergeladen …'
    ]);
    expect(urls.slice(0, 3)).toEqual([
      'https://example.org/api/a.voud', 'https://example.org/api/b.voud', 'https://example.org/api/c.voud'
    ]);
    expect(urls.length % 3).toBe(0);
    // maxSequenceRepetition 3 -> at most 4 rounds; identical speeds converge after the minimum of 3
    expect([...new Set(rounds)]).toEqual(['Durchgang 1 von 4', 'Durchgang 2 von 4', 'Durchgang 3 von 4']);
    expect(component!.roundMessage()).toBe('');
  });
});
