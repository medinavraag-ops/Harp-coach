export function detectPitch(buffer: Float32Array, sampleRate: number): number | null {
  const length = buffer.length
  if (length < 128 || sampleRate <= 0) return null

  let energy = 0
  let peak = 0
  for (let index = 0; index < length; index += 1) {
    const value = buffer[index]
    energy += value * value
    peak = Math.max(peak, Math.abs(value))
  }
  const rms = Math.sqrt(energy / length)
  if (rms < 0.008 || peak === 0) return null

  const threshold = Math.max(0.005, peak * 0.1)
  let start = 0
  let end = length - 1
  while (start < length / 2 && Math.abs(buffer[start]) < threshold) start += 1
  while (end > length / 2 && Math.abs(buffer[end]) < threshold) end -= 1
  const size = end - start + 1
  if (size < 128) return null

  const minimumLag = Math.max(2, Math.floor(sampleRate / 2500))
  const maximumLag = Math.min(size - 2, Math.ceil(sampleRate / 70))
  if (maximumLag <= minimumLag) return null

  const correlations = new Float64Array(maximumLag + 2)
  for (let lag = 0; lag <= maximumLag + 1; lag += 1) {
    let sum = 0
    for (let index = start; index + lag <= end; index += 1) {
      sum += buffer[index] * buffer[index + lag]
    }
    correlations[lag] = sum / size
  }

  let dip = minimumLag
  while (dip < maximumLag && correlations[dip] > correlations[dip + 1]) dip += 1
  let bestLag = dip
  for (let lag = dip + 1; lag <= maximumLag; lag += 1) {
    if (correlations[lag] > correlations[bestLag]) bestLag = lag
  }
  if (bestLag <= 0 || correlations[bestLag] <= 0) return null

  const left = correlations[bestLag - 1] ?? correlations[bestLag]
  const center = correlations[bestLag]
  const right = correlations[bestLag + 1] ?? center
  const a = (left + right - 2 * center) / 2
  const b = (right - left) / 2
  const adjustment = a === 0 ? 0 : b / (2 * a)
  const period = bestLag - (Math.abs(adjustment) <= 1 ? adjustment : 0)
  if (period <= 0) return null

  const frequency = sampleRate / period
  return frequency >= 70 && frequency <= 2500 ? frequency : null
}
