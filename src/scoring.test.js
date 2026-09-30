import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateTypingScores,
  calculateWpm,
} from './scoring.js'

test('perfect run uses correctly typed characters and spaces for WPM', () => {
  const scores = calculateTypingScores({
    correctWordChars: 276,
    correctSpaces: 24,
    typedChars: 276,
    typedSpaces: 24,
    elapsedSeconds: 60,
    correctKeypresses: 300,
    incorrectKeypresses: 0,
    rawWpmSamples: [60, 60, 60, 60],
  })

  assert.equal(scores.wpm, 60)
  assert.equal(scores.rawSpeed, 60)
  assert.equal(scores.rawAccuracy, 100)
  assert.equal(scores.consistency, 100)
})

test('one incorrect word contributes no characters or following space to WPM', () => {
  assert.equal(calculateWpm({ correctWordChars: 20, correctSpaces: 4, elapsedSeconds: 60 }), 5)
})

test('corrected typos remain incorrect keypresses and lower accuracy', () => {
  const scores = calculateTypingScores({
    correctWordChars: 280,
    correctSpaces: 20,
    typedChars: 300,
    typedSpaces: 20,
    elapsedSeconds: 60,
    correctKeypresses: 300,
    incorrectKeypresses: 20,
    rawWpmSamples: [64, 64, 64],
  })

  assert.equal(scores.wpm, 60)
  assert.equal(scores.rawSpeed, 64)
  assert.equal(scores.rawAccuracy, 94)
})

test('300 correct characters including spaces over 60 seconds is 60 WPM', () => {
  assert.equal(calculateWpm({ correctWordChars: 276, correctSpaces: 24, elapsedSeconds: 60 }), 60)
})

test('300 correct keypresses out of 320 is 94 percent accuracy', () => {
  assert.equal(calculateAccuracy({ correctKeypresses: 300, incorrectKeypresses: 20 }), 94)
})

test('constant raw WPM has near-perfect consistency', () => {
  assert.equal(calculateConsistency([72, 72, 72, 72]), 100)
})

test('erratic raw WPM is substantially less consistent', () => {
  const steady = calculateConsistency([60, 60, 60, 60])
  const erratic = calculateConsistency([15, 130, 25, 145])
  assert.ok(erratic < steady - 50, `expected ${erratic} to be much lower than ${steady}`)
})

test('zero elapsed time returns zero WPM without non-finite values', () => {
  assert.equal(calculateWpm({ correctWordChars: 300, elapsedSeconds: 0 }), 0)
  assert.equal(calculateRawWpm({ typedChars: 320, elapsedSeconds: 0 }), 0)
})

test('zero keypresses has sensible perfect idle accuracy', () => {
  assert.equal(calculateAccuracy({ correctKeypresses: 0, incorrectKeypresses: 0 }), 100)
})

test('fewer than two speed samples and zero mean are handled safely', () => {
  assert.equal(calculateConsistency([]), 0)
  assert.equal(calculateConsistency([60]), 0)
  assert.equal(calculateConsistency([0, 0]), 0)
})

test('invalid and negative inputs are safely bounded', () => {
  assert.equal(calculateWpm({ correctWordChars: Infinity, correctSpaces: -5, elapsedSeconds: 60 }), 0)
  assert.equal(calculateRawWpm({ typedChars: NaN, typedSpaces: 5, elapsedSeconds: 60 }), 1)
  assert.equal(calculateConsistency([NaN, Infinity, -2, 45]), 0)
})
