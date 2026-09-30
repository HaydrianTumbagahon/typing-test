import assert from 'node:assert/strict'
import test from 'node:test'
import { generateWordTest } from './wordTests.js'

for (const difficulty of ['easy', 'medium', 'hard']) {
  for (const wordCount of [10, 25, 50, 100]) {
    test(`${difficulty} generator returns exactly ${wordCount} words`, () => {
      const text = generateWordTest(wordCount, difficulty)
      assert.equal(text.trim().split(/\s+/).length, wordCount)
      assert.match(text, /[.!?]$/)
      assert.doesNotMatch(text, /[“”]/)
    })
  }
}

test('easy tests emphasize nearby home-row letters and familiar words', () => {
  const text = generateWordTest(10, 'easy').toLowerCase()
  assert.match(text, /(dad|sam|salad|safe|sad)/)
  assert.match(text, /\b\d{1,4}\b/)
})

test('medium tests mix letter groups, dates, and numbers', () => {
  const text = generateWordTest(10, 'medium')
  assert.match(text, /\b(\d{1,2}:\d{2}|\d{1,2})\b/)
  assert.match(text, /[;,?.]/)
})

test('hard tests include technical symbols, numbers, and punctuation', () => {
  const text = generateWordTest(10, 'hard')
  assert.match(text, /[$#@/=%]|->|\b0x[0-9A-F]+\b/i)
  assert.match(text, /\d/)
})

test('each difficulty produces varied 25-word passages from distinct sentence choices', () => {
  const seededRandom = (seed) => () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (const difficulty of ['easy', 'medium', 'hard']) {
    const first = generateWordTest(25, difficulty, seededRandom(13))
    const second = generateWordTest(25, difficulty, seededRandom(97))
    const fullPassage = generateWordTest(100, difficulty, seededRandom(241))
    const sentenceFragments = fullPassage.split(/(?<=[.!?])\s+/)
    assert.notEqual(first, second, `${difficulty} should vary between random seeds`)
    assert.equal(new Set(sentenceFragments).size, sentenceFragments.length, `${difficulty} should not repeat sentences within a passage`)
    assert.equal(first.trim().split(/\s+/).length, 25)
    assert.equal(second.trim().split(/\s+/).length, 25)
  }
})

test('unknown difficulty falls back safely to medium', () => {
  const random = () => .37
  assert.equal(generateWordTest(25, 'unknown', random), generateWordTest(25, 'medium', random))
})
