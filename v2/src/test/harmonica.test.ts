import { describe, expect, it } from 'vitest'
import { BEND_TARGETS, bendProgress, frequencyToNote, getBendStatus, midiToFrequency, midiToNote } from '../lib/harmonica'

describe('notes et bends de l’harmonica', () => {
  it('convertit les hauteurs MIDI et fréquences', () => {
    expect(midiToFrequency(69)).toBe(440)
    expect(midiToNote(60)).toBe('Do4')
    expect(frequencyToNote(440)).toBe('La4')
    expect(midiToFrequency(74)).toBeCloseTo(587.33, 2)
  })

  it('propose tous les bends standard aspirés et soufflés', () => {
    expect(BEND_TARGETS).toHaveLength(12)
    expect(BEND_TARGETS.filter(target => target.direction === 'bd')).toHaveLength(8)
    expect(BEND_TARGETS.filter(target => target.direction === 'bb')).toHaveLength(4)
    expect(BEND_TARGETS.filter(target => target.hole === 3 && target.direction === 'bd').map(target => target.targetMidi)).toEqual([70, 69, 68])
    expect(BEND_TARGETS.filter(target => target.hole === 10 && target.direction === 'bb').map(target => target.targetMidi)).toEqual([95, 94])
    expect(BEND_TARGETS.some(target => target.hole === 5 || target.hole === 7)).toBe(false)
  })

  it('reconnaît la note naturelle, la progression et la cible', () => {
    const target = BEND_TARGETS.find(item => item.id === 'bd-4-1')!
    expect(target.baseMidi).toBe(74)
    expect(target.targetMidi).toBe(73)
    expect(getBendStatus(target.baseFrequency, target).kind).toBe('normal')
    expect(getBendStatus(target.targetFrequency, target).kind).toBe('reached')
    expect(getBendStatus((target.baseFrequency + target.targetFrequency) / 2, target).kind).toBe('bending')
    expect(getBendStatus(target.targetFrequency * 0.9, target).kind).toBe('low')
    expect(getBendStatus(target.baseFrequency * 1.1, target).kind).toBe('high')
    expect(getBendStatus(null, target).kind).toBe('none')
  })

  it('borne la jauge entre la note naturelle et le bend', () => {
    const target = BEND_TARGETS.find(item => item.id === 'bd-4-1')!
    expect(bendProgress(target.baseFrequency, target)).toBe(0)
    expect(bendProgress(target.targetFrequency, target)).toBe(100)
    expect(bendProgress(target.baseFrequency * 1.1, target)).toBe(0)
    expect(bendProgress(target.targetFrequency * 0.9, target)).toBe(100)
  })
})
