function count(value) {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

function elapsed(value) {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export function calculateWpm({ correctWordChars = 0, correctSpaces = 0, elapsedSeconds = 0 } = {}) {
  const duration = elapsed(elapsedSeconds)
  if (duration === 0) return 0
  const correctCharacters = count(correctWordChars) + count(correctSpaces)
  return Math.round((correctCharacters * (60 / duration)) / 5)
}

export function calculateRawWpm({ typedChars = 0, typedSpaces = 0, elapsedSeconds = 0 } = {}) {
  const duration = elapsed(elapsedSeconds)
  if (duration === 0) return 0
  const allTypedCharacters = count(typedChars) + count(typedSpaces)
  return Math.round((allTypedCharacters * (60 / duration)) / 5)
}

export function calculateAccuracy({ correctKeypresses = 0, incorrectKeypresses = 0 } = {}) {
  const correct = count(correctKeypresses)
  const incorrect = count(incorrectKeypresses)
  const total = correct + incorrect
  if (total === 0) return 100
  return Math.round((correct / total) * 100)
}

export function calculateConsistency(rawWpmSamples = []) {
  const samples = Array.isArray(rawWpmSamples)
    ? rawWpmSamples.filter((sample) => Number.isFinite(sample) && sample >= 0)
    : []
  if (samples.length < 2) return 0

  const mean = samples.reduce((sum, sample) => sum + sample, 0) / samples.length
  if (mean === 0) return 0

  const variance = samples.reduce((sum, sample) => sum + (sample - mean) ** 2, 0) / samples.length
  const coefficientOfVariation = Math.sqrt(variance) / mean
  const transformed = coefficientOfVariation
    + coefficientOfVariation ** 3 / 3
    + coefficientOfVariation ** 5 / 5
  const score = 100 * (1 - Math.tanh(transformed))
  return Math.round(Math.min(100, Math.max(0, score)) * 100) / 100
}

export function calculateTypingScores({
  correctWordChars = 0,
  correctSpaces = 0,
  typedChars = 0,
  typedSpaces = 0,
  elapsedSeconds = 0,
  correctKeypresses = 0,
  incorrectKeypresses = 0,
  rawWpmSamples = [],
} = {}) {
  return {
    wpm: calculateWpm({ correctWordChars, correctSpaces, elapsedSeconds }),
    rawSpeed: calculateRawWpm({ typedChars, typedSpaces, elapsedSeconds }),
    rawAccuracy: calculateAccuracy({ correctKeypresses, incorrectKeypresses }),
    consistency: calculateConsistency(rawWpmSamples),
  }
}
