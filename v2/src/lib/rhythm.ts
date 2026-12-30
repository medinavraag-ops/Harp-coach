export type TimingJudgment = 'early' | 'on-time' | 'late'

export interface BeatSchedule {
  countInTimes: number[]
  performanceTimes: number[]
  performanceStart: number
  endTime: number
  interval: number
}

export interface RhythmHit {
  beat: number
  onsetTime: number
  referenceTime: number
  deltaMs: number
  judgment: TimingJudgment
}

export interface RhythmSummary {
  totalBeats: number
  matchedBeats: number
  onTime: number
  early: number
  late: number
  missed: number
  onTimePercent: number
  averageDeltaMs: number
  averageAbsoluteDeltaMs: number
}

export function createBeatSchedule(
  startTime: number,
  bpm: number,
  beatsPerMeasure: number,
  measures: number,
  countInBeats = 4
): BeatSchedule {
  const safeBpm = Math.min(240, Math.max(30, Math.round(bpm) || 80))
  const safeBeats = Math.min(12, Math.max(1, Math.round(beatsPerMeasure) || 4))
  const safeMeasures = Math.min(32, Math.max(1, Math.round(measures) || 8))
  const safeCountIn = Math.max(0, Math.round(countInBeats))
  const interval = 60 / safeBpm
  const countInTimes = Array.from({ length: safeCountIn }, (_, index) => startTime + index * interval)
  const performanceStart = startTime + safeCountIn * interval
  const totalBeats = safeBeats * safeMeasures
  const performanceTimes = Array.from({ length: totalBeats }, (_, index) => performanceStart + index * interval)
  return {
    countInTimes,
    performanceTimes,
    performanceStart,
    endTime: performanceStart + totalBeats * interval,
    interval
  }
}

export function classifyTiming(deltaMs: number, toleranceMs = 50): TimingJudgment {
  if (Math.abs(deltaMs) <= Math.max(0, toleranceMs)) return 'on-time'
  return deltaMs < 0 ? 'early' : 'late'
}

export function nearestBeatIndex(time: number, beatTimes: number[]): number {
  if (beatTimes.length === 0) return -1
  let low = 0
  let high = beatTimes.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (beatTimes[middle] < time) low = middle + 1
    else high = middle
  }
  const after = low
  const before = low - 1
  if (before < 0) return after
  if (after >= beatTimes.length) return before
  return time - beatTimes[before] <= beatTimes[after] - time ? before : after
}

export function matchOnsetsToBeats(onsetTimes: number[], schedule: BeatSchedule, toleranceMs = 50): RhythmHit[] {
  const candidates = new Map<number, RhythmHit>()
  const maximumDeltaMs = schedule.interval * 500
  const orderedOnsets = onsetTimes.filter(Number.isFinite).sort((a, b) => a - b)

  for (const onsetTime of orderedOnsets) {
    const beat = nearestBeatIndex(onsetTime, schedule.performanceTimes)
    if (beat < 0) continue
    const referenceTime = schedule.performanceTimes[beat]
    const deltaMs = (onsetTime - referenceTime) * 1000
    if (Math.abs(deltaMs) > maximumDeltaMs) continue
    const hit: RhythmHit = {
      beat,
      onsetTime,
      referenceTime,
      deltaMs,
      judgment: classifyTiming(deltaMs, toleranceMs)
    }
    const existing = candidates.get(beat)
    if (!existing || Math.abs(deltaMs) < Math.abs(existing.deltaMs)) candidates.set(beat, hit)
  }

  return [...candidates.values()].sort((a, b) => a.beat - b.beat)
}

export function summarizeRhythm(hits: RhythmHit[], totalBeats: number): RhythmSummary {
  const total = Math.max(0, Math.floor(totalBeats))
  const matched = hits.filter(hit => hit.beat >= 0 && hit.beat < total)
  const onTime = matched.filter(hit => hit.judgment === 'on-time').length
  const early = matched.filter(hit => hit.judgment === 'early').length
  const late = matched.filter(hit => hit.judgment === 'late').length
  const deltaTotal = matched.reduce((sum, hit) => sum + hit.deltaMs, 0)
  const absoluteTotal = matched.reduce((sum, hit) => sum + Math.abs(hit.deltaMs), 0)
  return {
    totalBeats: total,
    matchedBeats: matched.length,
    onTime,
    early,
    late,
    missed: Math.max(0, total - matched.length),
    onTimePercent: total > 0 ? Math.round(onTime / total * 100) : 0,
    averageDeltaMs: matched.length > 0 ? deltaTotal / matched.length : 0,
    averageAbsoluteDeltaMs: matched.length > 0 ? absoluteTotal / matched.length : 0
  }
}

export function computeRms(samples: ArrayLike<number>): number {
  if (samples.length === 0) return 0
  let sum = 0
  for (let index = 0; index < samples.length; index += 1) sum += samples[index] * samples[index]
  return Math.sqrt(sum / samples.length)
}

export class EnergyOnsetDetector {
  private noiseFloor = 0.008
  private previousRms = 0
  private lastOnsetTime = -Infinity

  reset(): void {
    this.noiseFloor = 0.008
    this.previousRms = 0
    this.lastOnsetTime = -Infinity
  }

  push(rms: number, time: number): boolean {
    const safeRms = Number.isFinite(rms) ? Math.max(0, rms) : 0
    const threshold = Math.max(0.018, this.noiseFloor * 2.5)
    const attack = safeRms >= threshold
      && safeRms > this.previousRms * 1.35
      && safeRms - this.previousRms >= 0.008
    const onset = attack && time - this.lastOnsetTime >= 0.18
    if (onset) this.lastOnsetTime = time
    if (safeRms < threshold) this.noiseFloor = Math.min(0.03, this.noiseFloor * 0.98 + safeRms * 0.02)
    this.previousRms = safeRms
    return onset
  }
}
