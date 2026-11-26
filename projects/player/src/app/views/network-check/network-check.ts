import {
  Component, computed, inject, input, OnInit, output, signal
} from '@angular/core';

import { CheckRow, CheckRowStatus } from '../../components/check-row/check-row';
import { NetworkViewParameters, SpeedCheckParameters } from '../../interfaces/unit';
import { DEFAULT_NETWORK_MESSAGES, NetworkMessages, withDefaults } from '../../interfaces/messages';
import { CheckState, toResponse, toSharedParameters } from '../../interfaces/model';
import { SpeedTestResult, SpeedTestService } from '../../services/speed-test.service';

export type SpeedRating = 'good' | 'ok' | 'insufficient';

export interface DirectionResult {
  id: 'download';
  label: string;
  averageBytesPerSecond: number;
  rating: SpeedRating;
  /** true when every request of a sequence failed, i.e. no connection was possible at all */
  connectionFailed: boolean;
  status: CheckRowStatus;
  message?: string;
}

function averageBytesPerSecond(results: SpeedTestResult[]): number {
  // nothing measured (no items, urlList or fileList configured): avoid 0/0 = NaN
  if (results.length === 0) return 0;
  return results.reduce((sum, r) => sum + (r.size / (r.durationMs / 1000)), 0) / results.length;
}

async function runConvergingSequences(
  runSequence: () => Promise<SpeedTestResult[]>,
  params: Pick<SpeedCheckParameters, 'maxErrorPerSequence' | 'maxSequenceRepetition' | 'maxDeviance'>
): Promise<{ averageBytesPerSecond: number; unstable: boolean; connectionFailed: boolean }> {
  const sequenceAverages: number[] = [];
  for (;;) {
    const averageOfPreviousLoops = sequenceAverages.length
      ? sequenceAverages.reduce((a, b) => a + b, 0) / sequenceAverages.length
      : NaN;
    // eslint-disable-next-line no-await-in-loop
    const results = await runSequence();
    // nothing to measure: no data to rate the connection by, so it can't count as good
    if (results.length === 0) return { averageBytesPerSecond: 0, unstable: true, connectionFailed: false };
    const errors = results.filter(r => r.error !== null).length;
    const sequenceAverage = averageBytesPerSecond(results);
    if (errors > params.maxErrorPerSequence) {
      return { averageBytesPerSecond: sequenceAverage, unstable: true, connectionFailed: errors === results.length };
    }
    sequenceAverages.push(sequenceAverage);
    if (sequenceAverages.length > params.maxSequenceRepetition) break;
    if (sequenceAverages.length < 3 || Math.abs(averageOfPreviousLoops - sequenceAverage) > params.maxDeviance) continue;
    break;
  }
  return {
    averageBytesPerSecond: sequenceAverages.reduce((a, b) => a + b, 0) / sequenceAverages.length,
    unstable: false,
    connectionFailed: false
  };
}

function rate(bytesPerSecond: number, params: SpeedCheckParameters): SpeedRating {
  if (bytesPerSecond < params.minSpeed) return 'insufficient';
  if (bytesPerSecond < params.goodSpeed) return 'ok';
  return 'good';
}

function statusOf(rating: SpeedRating): CheckRowStatus {
  if (rating === 'good') return 'ok';
  if (rating === 'ok') return 'warning';
  return 'failed';
}

export function toMbit(bytesPerSecond: number): string {
  return ((bytesPerSecond * 8) / 1_000_000).toFixed(2);
}

/** fills the {min_speed} placeholder of a message, e.g. with "0.80 Mbit/s" */
export function withMinSpeed(message: string, minSpeedMbit: string): string {
  return message.replaceAll('{min_speed}', `${minSpeedMbit} Mbit/s`);
}

/** fills the {current} and {total} placeholders, e.g. of download_round ("Durchgang 2 von 4") */
export function withProgress(message: string, current: number, total: number): string {
  return message
    .replaceAll('{current}', String(current))
    .replaceAll('{total}', String(total));
}

function toKbit(bytesPerSecond: number): string {
  return Math.round((bytesPerSecond * 8) / 1000).toString();
}

@Component({
  selector: 'syscheck-player-network-check',
  imports: [CheckRow],
  templateUrl: 'network-check.html',
  styleUrl: 'network-check.scss'
})
export class NetworkCheck implements OnInit {
  private readonly speedTest = inject(SpeedTestService);

  viewParameters = input.required<NetworkViewParameters>();
  messages = input<Partial<NetworkMessages>>();
  directDownloadUrl = input<string>();

  readonly stateChanged = output<CheckState>();
  readonly nextStep = output<void>();

  readonly running = signal(false);
  readonly statusMessage = signal('');
  /** second status line while measuring, e.g. "Durchgang 2 von 4" */
  readonly roundMessage = signal('');
  readonly downloadResult = signal<DirectionResult | undefined>(undefined);
  readonly expandedRows = signal<ReadonlySet<string>>(new Set());

  /** the unit's texts, completed by the defaults */
  readonly texts = computed<NetworkMessages>(() => withDefaults(DEFAULT_NETWORK_MESSAGES, this.messages()));

  readonly rows = computed<DirectionResult[]>(
    () => [this.downloadResult()].filter((r): r is DirectionResult => !!r)
  );

  readonly overallRating = computed<SpeedRating | undefined>(() => {
    const ratings = this.rows().map(r => r.rating);
    if (ratings.length === 0) return undefined;
    if (ratings.includes('insufficient')) return 'insufficient';
    if (ratings.includes('ok')) return 'ok';
    return 'good';
  });

  readonly connectionFailed = computed<boolean>(() => this.rows().some(r => r.connectionFailed));

  readonly overallMessage = computed<string | undefined>(() => {
    const rating = this.overallRating();
    if (!rating) return undefined;
    const texts = this.texts();
    if (this.connectionFailed()) return texts.no_connection;
    if (rating === 'insufficient') {
      const minSpeed = this.viewParameters().download?.minSpeed;
      return minSpeed === undefined ? texts.failed : withMinSpeed(texts.failed, toMbit(minSpeed));
    }
    if (rating === 'ok') return texts.warning;
    return texts.ok;
  });

  readonly bannerLead = computed<string | undefined>(() => {
    const texts = this.texts();
    switch (this.overallRating()) {
      case 'insufficient': return texts.failed_lead;
      case 'ok': return texts.warning_lead;
      case 'good': return texts.ok_lead;
      default: return undefined;
    }
  });

  ngOnInit(): void {
    void this.startCheck();
  }

  toggleInstructions(id: string): void {
    const next = new Set(this.expandedRows());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.expandedRows.set(next);
  }

  goToNextStep(): void {
    this.nextStep.emit();
  }

  // eslint-disable-next-line class-methods-use-this
  formatMbit(bytesPerSecond: number): string {
    return toMbit(bytesPerSecond);
  }

  private async startCheck(): Promise<void> {
    this.running.set(true);
    this.downloadResult.set(undefined);

    const texts = this.texts();

    const download = this.viewParameters().download;
    if (download) {
      this.statusMessage.set(texts.measuring_download);
      // fileList entries are resource IDs (filenames) resolved against the host-provided
      // directDownloadUrl, per the Verona spec's directDownloadUrl + "/" + resourceId convention.
      const externalBaseUrl = new URL(this.apiBaseUrl(), parent.location.origin).toString().replace(/\/+$/, '')
      const resolvedFiles = (download.fileList ?? [])
        .map(fileName => `${externalBaseUrl}/${fileName}`);
      console.log('files', resolvedFiles);
      const result = await this.runDirection('download', texts.download_label, download, size => this.speedTest.benchmarkDownloadSize(this.apiBaseUrl(), size), download.urlList ?? [], resolvedFiles);
      this.downloadResult.set(result);
      console.log('result', result);
      const kbitActual = toKbit(result.averageBytesPerSecond);
      this.stateChanged.emit({
        dataParts: {
          download: [toResponse('download', kbitActual, result.status === 'ok')]
        },
        sharedParameters: toSharedParameters({
          download_kbit_actual: kbitActual,
          download_kbit_desired: toKbit(download.minSpeed),
          download_rating: result.connectionFailed ? 'no_connection' : result.rating
        })
      });
    }

    this.statusMessage.set(texts.done);
    this.roundMessage.set('');
    this.running.set(false);
  }

  private apiBaseUrl(): string {
    // For test purposes: when the player isn't embedded in a real testcenter host
    // (no directDownloadUrl provided), fall back to the public iqb-testcenter5.de
    // instance so the speed test can still be exercised, e.g. during local development.
    console.log(this.directDownloadUrl());
    return this.directDownloadUrl() || 'https://iqb-testcenter5.de/api';
  }

  private async runDirection(
    id: 'download',
    label: string,
    params: SpeedCheckParameters,
    benchmarkSize: (size: number) => Promise<SpeedTestResult>,
    extraUrls?: string[],
    fileList?: string[]
  ): Promise<DirectionResult> {
    let remainingUrls = (extraUrls || []).concat(fileList || []);
    // runConvergingSequences stops after at most maxSequenceRepetition + 1 rounds, possibly earlier
    const maxRounds = params.maxSequenceRepetition + 1;
    let round = 0;
    const runSequence = async (): Promise<SpeedTestResult[]> => {
      round += 1;
      this.roundMessage.set(withProgress(this.texts().download_round, round, maxRounds));
      const results: SpeedTestResult[] = [];
      const total = (params.items?.length ?? 0) + remainingUrls.length;
      const showProgress = (): void => this.statusMessage.set(withProgress(this.texts().downloading_file, results.length + 1, total));
      // eslint-disable-next-line no-restricted-syntax
      for (const size of params.items ?? []) {
        showProgress();
        // eslint-disable-next-line no-await-in-loop
        results.push(await benchmarkSize(size));
      }
      // eslint-disable-next-line no-restricted-syntax
      for (const url of remainingUrls) {
        showProgress();
        // eslint-disable-next-line no-await-in-loop
        results.push(await this.speedTest.benchmarkDownloadUrl(url));
      }
      // urlList/fileList entries are large, real-world samples - once `items` already provides
      // repeatable per-round data, fetch them just once rather than on every convergence round,
      // to keep bandwidth/time bounded. Without `items`, they're the only data source, so keep
      // fetching them every round - otherwise later rounds would have nothing to measure at all.
      if ((params.items?.length ?? 0) > 0) {
        remainingUrls = [];
      }
      console.log('results', results);
      return results;
    };

    const result = await runConvergingSequences(runSequence, params);
    const rating: SpeedRating = result.unstable ? 'insufficient' : rate(result.averageBytesPerSecond, params);
    return {
      id,
      label,
      averageBytesPerSecond: result.averageBytesPerSecond,
      rating,
      connectionFailed: result.connectionFailed,
      status: statusOf(rating),
      message: this.rowMessage(rating, result.connectionFailed, params)
    };
  }

  private rowMessage(rating: SpeedRating, connectionFailed: boolean, params: SpeedCheckParameters): string | undefined {
    const texts = this.texts();
    if (connectionFailed) return texts.download_no_connection;
    if (rating === 'insufficient') return withMinSpeed(texts.download_insufficient, toMbit(params.minSpeed));
    if (rating === 'ok') return texts.download_slow;
    return undefined;
  }
}
