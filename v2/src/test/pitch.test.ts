import { describe, expect, it } from 'vitest'
import { detectPitch } from '../lib/pitch'

function sine(frequency: number, sampleRate = 44100, length = 2048): Float32Array {
  const buffer = new Float32Array(length)
  for (let index = 0; index < length; index += 1) {
    buffer[index] = 0.6 * Math.sin(2 * Math.PI * frequency * index / sampleRate)
  }
  return buffer
}

describe('détection de hauteur', () => {
  it.each([277.18, 440, 880])('retrouve une sinusoïde à %i Hz', frequency => {
    const detected = detectPitch(sine(frequency), 44100)
    expect(detected).not.toBeNull()
    expect(detected!).toBeCloseTo(frequency, 0)
  })

  it('ignore le silence et les buffers trop courts', () => {
    expect(detectPitch(new Float32Array(2048), 44100)).toBeNull()
    expect(detectPitch(new Float32Array(32), 44100)).toBeNull()
  })
})
