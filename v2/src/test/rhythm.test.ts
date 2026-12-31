import { describe, expect, it } from 'vitest'
import {
  classifyTiming,
  computeRms,
  createBeatSchedule,
  EnergyOnsetDetector,
  matchOnsetsToBeats,
  nearestBeatIndex,
  summarizeRhythm
} from '../lib/rhythm'

describe('analyse rythmique', () => {
  it('construit le compte d’entrée et les temps de jeu', () => {
    const schedule = createBeatSchedule(10, 120, 4, 2, 4)
    expect(schedule.interval).toBe(0.5)
    expect(schedule.countInTimes).toEqual([10, 10.5, 11, 11.5])
    expect(schedule.performanceStart).toBe(12)
    expect(schedule.performanceTimes).toHaveLength(8)
    expect(schedule.performanceTimes[0]).toBe(12)
    expect(schedule.performanceTimes[7]).toBe(15.5)
    expect(schedule.endTime).toBe(16)
  })

  it('construit douze subdivisions pour le 12/8', () => {
    const schedule = createBeatSchedule(0, 120, 12, 1, 0)
    expect(schedule.performanceTimes).toHaveLength(12)
    expect(schedule.performanceTimes[11]).toBe(5.5)
    expect(schedule.endTime).toBe(6)
  })

  it('classe les écarts avec la tolérance choisie', () => {
    expect(classifyTiming(-50)).toBe('on-time')
    expect(classifyTiming(50)).toBe('on-time')
    expect(classifyTiming(-50.1)).toBe('early')
    expect(classifyTiming(50.1)).toBe('late')
    expect(classifyTiming(80, 100)).toBe('on-time')
  })

  it('trouve le temps le plus proche sans dépassement de tableau', () => {
    const times = [1, 1.5, 2]
    expect(nearestBeatIndex(0.9, times)).toBe(0)
    expect(nearestBeatIndex(1.24, times)).toBe(0)
    expect(nearestBeatIndex(1.26, times)).toBe(1)
    expect(nearestBeatIndex(2.2, times)).toBe(2)
    expect(nearestBeatIndex(1, [])).toBe(-1)
  })

  it('associe les attaques en gardant la meilleure et en ignorant les doublons lointains', () => {
    const schedule = createBeatSchedule(0, 120, 4, 1, 0)
    const hits = matchOnsetsToBeats([-0.04, 0.52, 0.49, 1.9], schedule, 50)
    expect(hits).toHaveLength(2)
    expect(hits[0].beat).toBe(0)
    expect(hits[0].deltaMs).toBeCloseTo(-40)
    expect(hits[1].beat).toBe(1)
    expect(hits[1].onsetTime).toBe(0.49)
    expect(hits[1].deltaMs).toBeCloseTo(-10)
    const summary = summarizeRhythm(hits, 4)
    expect(summary.matchedBeats).toBe(2)
    expect(summary.missed).toBe(2)
    expect(summary.onTimePercent).toBe(50)
    expect(summary.averageDeltaMs).toBeCloseTo(-25)
  })

  it('calcule avance, retard, régularité et écart moyen', () => {
    const schedule = createBeatSchedule(0, 120, 4, 1, 0)
    const hits = matchOnsetsToBeats([-0.08, 0.54, 1.04, 1.56], schedule, 50)
    const summary = summarizeRhythm(hits, 4)
    expect(summary.onTime).toBe(2)
    expect(summary.early).toBe(1)
    expect(summary.late).toBe(1)
    expect(summary.missed).toBe(0)
    expect(summary.onTimePercent).toBe(50)
    expect(summary.averageDeltaMs).toBeCloseTo(15)
    expect(summary.averageAbsoluteDeltaMs).toBeCloseTo(55)
  })

  it('calcule le volume efficace d’un signal', () => {
    expect(computeRms([0.5, -0.5, 0.5, -0.5])).toBe(0.5)
    expect(computeRms([])).toBe(0)
  })

  it('détecte une attaque franche sans répéter la note tenue', () => {
    const detector = new EnergyOnsetDetector()
    expect(detector.push(0.001, 0)).toBe(false)
    expect(detector.push(0.08, 0.1)).toBe(true)
    expect(detector.push(0.079, 0.12)).toBe(false)
    expect(detector.push(0.001, 0.13)).toBe(false)
    expect(detector.push(0.09, 0.15)).toBe(false)
    expect(detector.push(0.001, 0.25)).toBe(false)
    expect(detector.push(0.09, 0.32)).toBe(true)
  })

  it('réinitialise le détecteur entre deux tests', () => {
    const detector = new EnergyOnsetDetector()
    detector.push(0.08, 0.1)
    detector.reset()
    expect(detector.push(0.001, 0.2)).toBe(false)
    expect(detector.push(0.08, 0.3)).toBe(true)
  })

  it('ne laisse pas le bruit de fond monter pendant une note tenue', () => {
    const detector = new EnergyOnsetDetector()
    expect(detector.push(0.001, 0)).toBe(false)
    expect(detector.push(0.08, 0.1)).toBe(true)
    for (let index = 0; index < 200; index += 1) detector.push(0.08, 0.12 + index * 0.02)
    expect(detector.push(0.001, 4.3)).toBe(false)
    expect(detector.push(0.08, 4.5)).toBe(true)
  })
})
