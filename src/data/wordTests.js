const sentenceBanks = {
  easy: [
    'On March 14, 2026, Dad added a salad and smiled.',
    'On May 5, Sam saved $12 and sat beside Dad.',
    "At 9:10, a sad cat dashed past Dad's small desk.",
    'On June 2, Sam asked Dad to add a label.',
    "Dad's fast sedan passed 4 farms, then headed home fast.",
    'Sam sat still as 3 fans slid past the desk.',
    'At 8:15, Dad set 2 safe jars aside for Sam.',
    'The small staff added 6 soft seats beside the stage.',
    'On July 7, Sam sent Dad a neat status note.',
    'Dad asked Sam to pass 5 salad dishes at lunch.',
  ],
  medium: [
    'At 9:30, Mina packed six red bags for the trip.',
    'On July 8, Jo typed a short note; Sam replied.',
    'By noon, the team fixed 3 signs near the road.',
    'After class, Lee drove home at 4:15 with a map.',
    'On April 6, a quick fox crossed the wide field.',
    'At 13:20, Noor changed 4 labels and checked each date.',
    'The crew saved 8 boxes before the store closed early.',
    'On June 11, Sam wrote a clear plan for Friday.',
    'At 6:45, the train left platform 2 without any delay.',
    'Mina found 12 coins near the old bridge on Tuesday.',
  ],
  hard: [
    'On 2026-09-30, Jo paid $12.50; code #Q7 passed quickly online.',
    'At 23:45, Max sent /tmp/log_v2; status=OK, retry 0x2 again later.',
    'Build v3.1 passed 48 tests; #alpha -> 100%, then ship.',
    'Error 0xA4? Press Shift+2, type @, then verify the output!',
    'On Feb 2, 2025, $5.90 bought 3 USB-C hubs today.',
    'Mix 12.5 ml; set mode=fast, wait 0.8s, press Enter now!',
    'At 18:20, user_7 chose #FF32AA; the API returned 204 OK.',
    'Version v2.0.4 uses x86_64, 16 GB, and 3 ports today.',
    'On 2025-01-06, Ava wrote TODO: check C++, Rust, and Go!',
    'Send 4 files to /srv/archive; keep SHA256, then verify all.',
  ],
}

const sentenceEndings = {
  easy: 'The salad stayed safe today.',
  medium: 'The plan still felt clear.',
  hard: 'Check each byte; then ship.',
}

function shuffled(items, random) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.min(index, Math.floor(random() * (index + 1)))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

export function generateWordTest(wordCount, difficulty = 'medium', random = Math.random) {
  const count = Number.isFinite(wordCount) && wordCount > 0 ? Math.floor(wordCount) : 25
  const level = sentenceBanks[difficulty] ? difficulty : 'medium'
  const wholeSentences = Math.floor(count / 10)
  const remainder = count % 10
  const selected = []
  const hardRequirementPattern = /[$#@/=%]|->|\b0x[0-9A-F]+\b/i

  if (level === 'easy') {
    const anchorSentences = sentenceBanks.easy.filter((sentence) => /(dad|sam|salad|safe|sad)/i.test(sentence))
    const anchor = shuffled(anchorSentences.length ? anchorSentences : sentenceBanks.easy, random)[0]
    selected.push(anchor)
  } else if (level === 'hard') {
    const signalSentences = sentenceBanks.hard.filter((sentence) => hardRequirementPattern.test(sentence))
    const signalSentence = shuffled(signalSentences.length ? signalSentences : sentenceBanks.hard, random)[0]
    selected.push(signalSentence)
  }

  const remainingSentences = sentenceBanks[level].filter((sentence) => !selected.includes(sentence))
  selected.push(...shuffled(remainingSentences, random).slice(0, Math.max(0, wholeSentences - selected.length)))

  if (remainder === 5) selected.push(sentenceEndings[level])

  return selected.join(' ')
}
