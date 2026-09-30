import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './components/Button'
import { Keyboard } from './components/Keyboard'
import { LoadingScreen } from './components/LoadingScreen'
import { ResultsCard } from './components/ResultsCard'
import { HistoryPanel } from './components/HistoryPanel'
import { TypingPanel } from './components/TypingPanel'
import passages from './data/passages.json'
import { generateWordTest } from './data/wordTests.js'
import { calculateConsistency, calculateTypingScores, calculateRawWpm } from './scoring.js'

const wordOptions = [10, 25, 50, 100]
const wordDifficultyOptions = [
  { key: 'easy', label: 'Easy', detail: 'Close, familiar letter patterns' },
  { key: 'medium', label: 'Medium', detail: 'More hand movement and variety' },
  { key: 'hard', label: 'Hard', detail: 'Numbers, symbols, and mixed keys' },
]
const timeOptions = [15, 30, 60, 120]
const quoteOptions = ['short', 'medium', 'long', 'thicc']
const _wordPool = [
  'breeze', 'lantern', 'quiet', 'silver', 'meadow', 'candle', 'whisper', 'timber', 'river', 'velvet', 'pillow', 'glimmer', 'aurora', 'harbor', 'desert', 'thunder', 'orchard', 'horizon', 'mirror', 'sunrise', 'feather', 'pebble', 'lantern', 'murmur', 'coast', 'compass', 'ember', 'gather', 'crystal', 'hollow', 'garden', 'canyon', 'ocean', 'vivid', 'bloom', 'twilight', 'bridge', 'solstice', 'breeze', 'fable', 'signal', 'copper', 'saffron', 'dawn', 'forest', 'stream', 'lullaby', 'shiver', 'echo', 'gentle', 'starlit', 'winter', 'summer', 'autumn', 'spring', 'traveler', 'grace', 'beacon', 'satin', 'velvet', 'wisdom', 'ripple', 'glow', 'thistle', 'hush', 'sapphire', 'travel', 'memory', 'moment', 'promise', 'pattern', 'curious', 'delicate', 'balance', 'steady', 'serene', 'pioneer', 'voyage', 'motion', 'friendship', 'journey', 'future', 'legend', 'spirit', 'robin', 'moss', 'eagle', 'falcon', 'flame', 'stitch', 'ribbon', 'shadow', 'bottle', 'window', 'cinder', 'marble', 'prayer', 'velour', 'sailor', 'planet', 'orbit', 'galaxy', 'comet', 'nebula', 'spark', 'blooming', 'wildflower', 'frost', 'mist', 'rain', 'drizzle', 'midnight', 'sunset', 'dusk', 'glacier', 'pine', 'cedar', 'olive', 'willow', 'ivy', 'lily', 'rose', 'violet', 'crocus', 'daisy', 'briar', 'thorn', 'stone', 'leaves', 'branch', 'root', 'mossy', 'luminous', 'distant', 'patient', 'careful', 'gentle', 'brisk', 'smiling', 'steady', 'noble', 'fading', 'bright', 'soft', 'warm', 'cool', 'calm', 'clear', 'simple', 'fragrant', 'fancy', 'honest', 'grateful', 'curious', 'eager', 'restful', 'joyful', 'peaceful', 'merry', 'true', 'kind', 'brave', 'open', 'tender', 'loyal', 'faithful', 'thoughtful', 'humble', 'ready', 'swift', 'mild', 'tiny', 'swiftly', 'quietly', 'carefully', 'brightly', 'gracefully', 'softly', 'warmly', 'calmly', 'honestly', 'easily', 'slowly', 'gently', 'patiently', 'suddenly', 'safely', 'lovely', 'joyfully', 'morning', 'evening', 'afternoon', 'tonight', 'yesterday', 'tomorrow', 'behind', 'within', 'beyond', 'through', 'across', 'toward', 'around', 'inside', 'outside', 'always', 'never', 'often', 'sometimes', 'together', 'alone', 'before', 'after', 'because', 'while', 'under', 'over', 'between', 'without', 'within', 'during', 'beside', 'except', 'nearly', 'already', 'homeward', 'window', 'street', 'market', 'library', 'village', 'castle', 'garden', 'kitchen', 'studio', 'office', 'bridge', 'pathway', 'corridor', 'porch', 'balcony', 'cottage', 'meadow', 'hillside', 'valley', 'riverbank', 'mountain', 'cloudline', 'starfield', 'sunbeam', 'moonlight', 'daylight', 'nightfall', 'sunshine', 'rainfall', 'snowfall', 'breeze', 'thaw', 'frost', 'mist', 'fog', 'smoke', 'spark', 'crackle', 'rustle', 'flutter', 'glide', 'sail', 'drift', 'roam', 'wander', 'linger', 'settle', 'gather', 'savor', 'enjoy', 'notice', 'imagine', 'believe', 'remember', 'create', 'discover', 'pursue', 'support', 'encourage', 'inspire', 'comfort', 'guide', 'welcome', 'adore', 'respect', 'appreciate', 'observe', 'reflect', 'listen', 'continue', 'practice', 'improve', 'master', 'learn', 'study', 'share', 'connect', 'build', 'nurture', 'protect', 'cherish', 'rejoice', 'dream', 'hope', 'trust', 'gladly', 'eagerly', 'courageously', 'steadily', 'clearly', 'boldly', 'gently', 'daily', 'again', 'suddenly', 'finally', 'softly', 'brightly', 'brighten', 'shimmer', 'glimmering', 'luminous', 'vibrant', 'glowing', 'golden', 'silvered', 'crimson', 'azure', 'ivory', 'emerald', 'sienna', 'coral', 'amber', 'lavender', 'plum', 'fuchsia', 'indigo']

const passageCatalog = passages

const proseSentenceBank = [
  'On March 14, 2026, the team reviewed 18 notes and marked each decision with #clarity.',
  'At 07:30, Maya sent the revised plan; the final budget was $4,280, not $4,800.',
  'The small workshop opened in 2019, and its first useful idea was simple: listen, test, improve.',
  'By Friday, June 21, the library had welcomed 240 visitors, 6 volunteers, and one very patient dog.',
  'A calm process beats a rushed one, especially when the next step includes 3 checks and a clear question.',
  'The report changed after 42 interviews, yet its central thought stayed steady: good tools should serve people.',
  'Before sunrise, the route measured 12.5 km; every turn had a sign, a date, or a small reminder to slow down.',
  'In 2024, the garden produced 96 baskets, proving that careful work can make an ordinary corner feel generous.',
  'The note read: begin with the facts, leave room for doubt, and return at 16:00 with a better answer.',
  'Three friends compared their results at 9:15 p.m.; nobody won, but everyone left with a useful idea.',
]

function randomize(items) {
  return [...items].sort(() => Math.random() - 0.5)
}

function generateProse(targetWords, allowFallback = false) {
  const sentences = randomize(proseSentenceBank)
  if (allowFallback) {
    sentences.push(...randomize(Object.values(passageCatalog).flat()).map((text) => text.replace(/["'“”‘’]/g, '')))
  }

  const selected = []
  let wordCount = 0
  let sentenceIndex = 0
  while (wordCount < targetWords && sentenceIndex < sentences.length * 2) {
    const sentence = sentences[sentenceIndex % sentences.length]
    selected.push(sentence)
    wordCount += sentence.trim().split(/\s+/).length
    sentenceIndex += 1
  }
  return selected.join(' ')
}

const quoteCatalog = {
  short: [
    'Small steps still move you forward.',
    'Practice makes progress, not perfection.',
    'Focus on the next character.',
    'Good work grows from steady effort.',
  ],
  medium: [
    'The quiet rhythm of practice turns difficult movements into natural ones.',
    'A clear mind and a patient pace can carry you farther than rushing ever will.',
    'Every finished sentence is a small record of attention, patience, and progress.',
  ],
  long: [
    'The best way to improve is to return often, notice the small mistakes, and keep building a calmer rhythm one attempt at a time.',
    'When the work feels difficult, slow down enough to understand what your hands are doing, then let consistency take over.',
    'Progress rarely arrives as one dramatic breakthrough; it gathers quietly through repeated practice and honest attention.',
  ],
  thicc: [
    'A thoughtful practice session gives you more than a faster score. It teaches you how to notice hesitation, recover from mistakes, and keep your attention steady while the work becomes more demanding. The goal is not to chase every second, but to build a rhythm that remains reliable when the passage grows longer and the pressure rises.',
    'Typing well is a conversation between intention and movement. Your eyes read ahead, your mind holds the shape of the sentence, and your hands translate that understanding into a sequence of small decisions. With enough patient repetition, those decisions become quieter, cleaner, and much easier to trust.',
  ],
}

function createTestText(mode, goal, _index = 0, wordDifficulty = 'medium') {
  if (mode === 'words') {
    return generateWordTest(goal, wordDifficulty)
  }

  if (mode === 'quotes') {
    const bank = quoteCatalog[goal] ?? quoteCatalog.medium
    return `"${bank[Math.floor(Math.random() * bank.length)]}" — dated ${2026 + Math.floor(Math.random() * 5)}`
  }

  return generateProse(Math.max(45, goal * 4), true)
}

const faqItems = [
  {
    question: 'What is JustMyType?',
    answer: 'JustMyType is a lightweight typing practice site designed for short, fast rounds of typing with instant results and performance stats.',
  },
  {
    question: 'How does the timer work?',
    answer: 'In time mode, the timer counts down from the selected minute value to zero, and the test ends automatically when the clock reaches 0.',
  },
  {
    question: 'Can I keep track of my progress?',
    answer: 'Your recent sessions are stored locally in your browser so you can review your latest results and consistency over time.',
  },
  {
    question: 'Why should I use landscape mode?',
    answer: 'Landscape layout gives you more room for the typing passage and controls, making the experience easier to use on smaller screens.',
  },
]

const socialLinks = [
  { label: 'Facebook', href: 'https://facebook.com/justmytype' },
  { label: 'Twitter', href: 'https://twitter.com/justmytype' },
  { label: 'Instagram', href: 'https://instagram.com/justmytype' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/justmytype' },
]

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

function legacyCalculateConsistency(rawSpeeds, accuracyPercent = 0, correctionRatio = 0) {
  const speeds = (rawSpeeds || []).filter((s) => typeof s === 'number' && isFinite(s) && s >= 0)

  if (speeds.length === 0) return 0
  if (speeds.length === 1) return Math.round(Math.max(0, Math.min(100, accuracyPercent)) * 0.9)

  const mean = speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length
  if (mean <= 0) return 0

  const variance = speeds.reduce((sum, speed) => sum + (speed - mean) ** 2, 0) / speeds.length
  const standardDeviation = Math.sqrt(variance)
  const cv = standardDeviation / mean

  // Consistency is interval speed stability. A low coefficient of variation means
  // the user's pace stayed close to their own average pace.
  const cappedCv = Math.min(cv, 1)
  const speedScore = Math.max(0, Math.min(100, (1 - cappedCv) * 100))

  // Flow score: penalize the ratio of corrections (0..1). Lower correctionRatio -> higher flow.
  const flowScore = Math.max(0, Math.min(100, (1 - Math.max(0, Math.min(1, correctionRatio))) * 100))

  const consistency = Math.round(speedScore * 0.65 + Math.max(0, Math.min(100, accuracyPercent)) * 0.25 + flowScore * 0.1)
  return consistency
}

function legacyCalculateScoreMetrics({ totalTypedNonSpace = 0, correctCharsEver = 0, elapsedSeconds = 0, started = false }) {
  const minutes = Math.max(elapsedSeconds / 60, 1 / 60)
  return {
    wpm: Math.max(0, Math.round(totalTypedNonSpace / 5 / minutes)),
    rawSpeed: Math.max(0, Math.round(totalTypedNonSpace / minutes)),
    rawAccuracy: started && totalTypedNonSpace > 0
      ? Math.min(100, Math.max(0, Math.round((correctCharsEver / totalTypedNonSpace) * 100)))
      : 100,
  }
}

function getCorrectWordTotals(entries, historicalErrors) {
  let correctWordChars = 0
  let correctSpaces = 0
  let currentWord = []

  const finishWord = (followingSpace = null) => {
    const isFullyCorrect = currentWord.length > 0 && currentWord.every(({ entry, index }) => (
      entry.status === 'correct' && !historicalErrors.has(index)
    ))
    if (isFullyCorrect) {
      correctWordChars += currentWord.length
      if (followingSpace?.status === 'correct') correctSpaces += 1
    }
    currentWord = []
  }

  entries.forEach((entry, index) => {
    if (entry.sampleChar === ' ') {
      finishWord(entry)
    } else {
      currentWord.push({ entry, index })
    }
  })
  finishWord()

  return { correctWordChars, correctSpaces }
}

function resolveTypingEntries(sampleText, typedValue, lockBoundary = null) {
  const entries = []
  let samplePos = 0
  let typedPos = 0
  let lockBoundaryOut = lockBoundary

  while (samplePos < sampleText.length && typedPos < typedValue.length) {
    const typedChar = typedValue[typedPos]
    const sampleChar = sampleText[samplePos]

    if (typedChar === sampleChar) {
      entries.push({ sampleChar, typedChar, status: 'correct' })
      samplePos += 1
      typedPos += 1
      continue
    }

    // Handle space bar - strict word completion rule
    if (typedChar === ' ' && sampleChar !== ' ') {
      // Find the start of the current word in sample text
      let wordStart = samplePos
      while (wordStart > 0 && sampleText[wordStart - 1] !== ' ') {
        wordStart -= 1
      }

      // Check if ANY character in the current word has been typed (correct or wrong)
      let wordHasCharTyped = false
      for (let i = wordStart; i <= samplePos && i < entries.length; i++) {
        if (entries[i]?.typedChar !== null) {
          wordHasCharTyped = true
          break
        }
      }

      if (!wordHasCharTyped) {
        // Word hasn't started - space is ignored, mark as pending skip
        entries.push({ sampleChar, typedChar: ' ', status: 'pending' })
        typedPos += 1
        continue
      }

      // At least one character was typed in this word - advance to next word and lock it
      // Find the end of current word (next space or end of text)
      let nextSpace = sampleText.indexOf(' ', samplePos)
      if (nextSpace === -1) {
        nextSpace = sampleText.length
      }

      // Add WRONG entries for all remaining characters in the current word (not typed, so wrong)
      for (let i = samplePos; i < nextSpace; i++) {
        entries.push({ sampleChar: sampleText[i], typedChar: null, status: 'wrong' })
      }

      // Add the space entry as pending (don't count spaces in metrics)
      entries.push({ sampleChar: ' ', typedChar: null, status: 'pending' })

      // Set lock boundary at current entry count to prevent backspacing into this word
      if (lockBoundaryOut === null) {
        lockBoundaryOut = entries.length
      }

      // Move to start of next word
      samplePos = nextSpace + 1
      typedPos += 1
      continue
    }

    entries.push({ sampleChar, typedChar, status: 'wrong' })
    samplePos += 1
    typedPos += 1
  }

  while (samplePos < sampleText.length) {
    entries.push({ sampleChar: sampleText[samplePos], typedChar: null, status: 'pending' })
    samplePos += 1
  }

  const effectiveCount = entries.filter((entry) => entry.status !== 'pending').length
  const currentIndex = effectiveCount

  return {
    entries,
    currentIndex,
    effectiveCount,
    lockBoundary: lockBoundaryOut,
  }
}

function countWordStats(entries) {
  const words = []
  let currentWord = []

  entries.forEach((entry) => {
    if (entry.sampleChar === ' ') {
      if (currentWord.length) {
        words.push(currentWord)
        currentWord = []
      }
      return
    }
    currentWord.push(entry)
  })

  if (currentWord.length) words.push(currentWord)

  let correctWords = 0
  let incorrectWords = 0

  words.forEach((word) => {
    if (word.every((entry) => entry.status === 'correct')) {
      correctWords += 1
    } else {
      incorrectWords += 1
    }
  })

  return { correctWords, incorrectWords, totalWords: words.length }
}

function App() {
  const [settings, setSettings] = useState(() => {
    const defaults = { palette: 'blue', tone: 'mid', highContrast: false, caretStyle: 'underline', smoothCaret: false, caretFps: 60, keyboardLayout: '60', wordDifficulty: 'medium', fontFamily: '"Roboto Mono", monospace' }
    try {
      const saved = JSON.parse(window.localStorage.getItem('typing-test-settings') || 'null')
      if (!saved || !['blue', 'green', 'red'].includes(saved.palette) || !['light', 'mid', 'dark'].includes(saved.tone)) return defaults
      const caretStyle = ['thin', 'thick', 'underline', 'cover'].includes(saved.caretStyle) ? saved.caretStyle : defaults.caretStyle
      const caretFps = [30, 60, 120].includes(saved.caretFps) ? saved.caretFps : defaults.caretFps
      const keyboardLayout = ['60', '100', 'split', 'ergo'].includes(saved.keyboardLayout) ? saved.keyboardLayout : defaults.keyboardLayout
      const wordDifficulty = ['easy', 'medium', 'hard'].includes(saved.wordDifficulty) ? saved.wordDifficulty : defaults.wordDifficulty
      const fontFamily = typeof saved.fontFamily === 'string' && saved.fontFamily.trim() ? saved.fontFamily : defaults.fontFamily
      return { palette: saved.palette, tone: saved.tone, highContrast: Boolean(saved.highContrast), caretStyle, smoothCaret: Boolean(saved.smoothCaret), caretFps, keyboardLayout, wordDifficulty, fontFamily }
    } catch {
      return defaults
    }
  })
  const [activePage, setActivePage] = useState('home')
  const [isLoading, setIsLoading] = useState(true)
  const [isPageTransitioning, setIsPageTransitioning] = useState(false)
  const [isResultsTransitioning, setIsResultsTransitioning] = useState(false)
  const [transitionLeaving, setTransitionLeaving] = useState(false)
  const [showOrientationPrompt, setShowOrientationPrompt] = useState(false)
  const [typedValue, setTypedValue] = useState('')
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [activeKey, setActiveKey] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [metrics, setMetrics] = useState({
    wpm: 0,
    cpm: 0,
    rawSpeed: 0,
    rawAccuracy: 100,
    consistency: 100,
    elapsedSeconds: '0.0s',
    totalChars: 0,
    correctChars: 0,
    wrongChars: 0,
    totalWords: 0,
    correctWords: 0,
    incorrectWords: 0,
    flowSamples: [],
    mistakeDetails: [],
  })
  const [savedSnapshot, setSavedSnapshot] = useState(null)
  const [sessionHistory, setSessionHistory] = useState([])
  const [openFAQIndex, setOpenFAQIndex] = useState(-1)
  const [isPortrait, setIsPortrait] = useState(false)
  const [testMode, setTestMode] = useState('words')
  const [goalValue, setGoalValue] = useState(25)
  const [sampleText, setSampleText] = useState(() => createTestText('words', 25, 0, settings.wordDifficulty))
  const [passageIndex, setPassageIndex] = useState(0)
  const startTimeRef = useRef(null)
  const inputRef = useRef(null)
  const speedSamplesRef = useRef([])
  const lastSampledSecondRef = useRef(0)
  const lastSampledCharCountRef = useRef(0)
  const lastSampledMistakeCountRef = useRef(0)
  const keypressCountsRef = useRef({ correct: 0, incorrect: 0, typedChars: 0, typedSpaces: 0 })
  const keypressPositionRef = useRef(0)
  const [lockIndex, setLockIndex] = useState(null)
  const errorPositionsRef = useRef(new Set())
  const mistakeTypedValuesRef = useRef(new Map())
  const [activeKeys, setActiveKeys] = useState([])
  const [capsLockOn, setCapsLockOn] = useState(false)
  const finalConsistencyRef = useRef(null)
  const prevCompletedRef = useRef(false)
  const typingState = useMemo(() => resolveTypingEntries(sampleText, typedValue, lockIndex), [sampleText, typedValue, lockIndex])
  const wordStats = useMemo(() => countWordStats(typingState.entries), [typingState.entries])

  useEffect(() => {
    document.documentElement.dataset.palette = settings.palette
    document.documentElement.dataset.tone = settings.tone
    document.documentElement.dataset.highContrast = String(settings.highContrast)
    document.documentElement.style.setProperty('--app-font', settings.fontFamily)
    document.body.style.fontFamily = settings.fontFamily
    window.localStorage.setItem('typing-test-settings', JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    const enterTimer = window.setTimeout(() => {
      setIsLoading(false)
      setTransitionLeaving(true)
    }, 1000)
    const exitTimer = window.setTimeout(() => {
      setTransitionLeaving(false)
    }, 1500)

    return () => {
      window.clearTimeout(enterTimer)
      window.clearTimeout(exitTimer)
    }
  }, [])

  useEffect(() => {
    const stored = window.sessionStorage.getItem('typing-test-snapshot')
    if (stored) {
      setSavedSnapshot(JSON.parse(stored))
    }

    const history = window.localStorage.getItem('typing-test-history')
    if (history) {
      setSessionHistory(JSON.parse(history))
    }
  }, [])

  const orientationPromptRef = useRef(false)

  useEffect(() => {
    const updateOrientation = () => {
      const portrait = window.matchMedia('(orientation: portrait)').matches || window.innerHeight > window.innerWidth
      const isSmallScreen = window.innerWidth <= 768
      const prompt = portrait && isSmallScreen
      setIsPortrait(portrait)
      setShowOrientationPrompt(prompt)

      if (orientationPromptRef.current && !prompt) {
        window.location.reload()
      }

      orientationPromptRef.current = prompt
    }

    updateOrientation()
    const mediaQuery = window.matchMedia('(orientation: portrait)')
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateOrientation)
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(updateOrientation)
    }
    window.addEventListener('resize', updateOrientation)
    window.addEventListener('orientationchange', updateOrientation)
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', updateOrientation)
      } else if (mediaQuery.removeListener) {
        mediaQuery.removeListener(updateOrientation)
      }
      window.removeEventListener('resize', updateOrientation)
      window.removeEventListener('orientationchange', updateOrientation)
    }
  }, [])

  useEffect(() => {
    // When the prompt is shown we simply keep the overlay visible and
    // scroll to top. We do NOT force landscape or rotate the document.
    if (!showOrientationPrompt) return

    window.scrollTo(0, 0)
  }, [showOrientationPrompt])

  useEffect(() => {
    if (!started || completed || activePage !== 'home' || showOrientationPrompt) return undefined

    const updateElapsed = () => {
      const now = Date.now()
      const elapsed = startTimeRef.current === null ? 0 : (now - startTimeRef.current) / 1000

      if (testMode === 'time' && elapsed >= goalValue) {
        setCompleted(true)
        setElapsedSeconds(goalValue)
        return
      }

      setElapsedSeconds(elapsed)
    }

    // regular ticking (kept short for UI responsiveness)
    const interval = window.setInterval(updateElapsed, 100)

    // handle tab visibility and focus changes so elapsed time is corrected
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateElapsed()
      } else {
        // still sample once on hide to keep state consistent
        updateElapsed()
      }
    }

    window.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', updateElapsed)
    window.addEventListener('blur', updateElapsed)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', updateElapsed)
      window.removeEventListener('blur', updateElapsed)
    }
  }, [started, completed, goalValue, testMode, activePage, showOrientationPrompt])

  useEffect(() => {
    // Count only non-space entries for metrics
    const totalTypedNonSpace = typingState.entries.filter((entry) => entry.status !== 'pending' && entry.sampleChar !== ' ').length
    const minutes = Math.max(elapsedSeconds / 60, 1 / 60)
    const cpm = Math.max(0, Math.round(totalTypedNonSpace / minutes))

    // Count historical mistakes - only for non-space characters
    const errorIndices = Array.from(errorPositionsRef.current || []).filter((i) => {
      const entry = typingState.entries[i]
      return entry && entry.sampleChar !== ' ' && i < typingState.entries.length
    })
    const wrongCharsEver = errorIndices.length
    const correctCharsEver = Math.max(0, totalTypedNonSpace - wrongCharsEver)
    const { correctWordChars, correctSpaces } = getCorrectWordTotals(typingState.entries, errorPositionsRef.current)
    const mistakeDetails = errorIndices.map((index, mistakeIndex) => {
      let wordStart = index
      let wordEnd = index
      while (wordStart > 0 && sampleText[wordStart - 1] !== ' ') wordStart -= 1
      while (wordEnd < sampleText.length && sampleText[wordEnd] !== ' ') wordEnd += 1

      return {
        index,
        mistakeIndex,
        wordStart,
        wordEnd,
        word: sampleText.slice(wordStart, wordEnd),
        expected: typingState.entries[index]?.sampleChar ?? '',
        typed: mistakeTypedValuesRef.current.get(index) ?? typingState.entries[index]?.typedChar ?? '',
      }
    })
    const measuredElapsed = Math.max(elapsedSeconds, startTimeRef.current === null ? 0 : (Date.now() - startTimeRef.current) / 1000)
    const currentSecond = Math.floor(measuredElapsed)
    const keypressCounts = keypressCountsRef.current
    const totalKeypresses = keypressCounts.typedChars + keypressCounts.typedSpaces

    const hasUnrecordedInput = totalKeypresses > lastSampledCharCountRef.current || wrongCharsEver > lastSampledMistakeCountRef.current
    const isNewInterval = currentSecond > lastSampledSecondRef.current
    if (started && measuredElapsed > 0 && (isNewInterval || (completed && hasUnrecordedInput))) {
      const previousKeypresses = lastSampledCharCountRef.current
      const previousSampleTime = speedSamplesRef.current.at(-1)?.second ?? 0
      const intervalSeconds = speedSamplesRef.current.length === 0 ? Math.max(measuredElapsed, 1) : Math.max(0.1, measuredElapsed - previousSampleTime)
      const intervalSpeed = calculateRawWpm({ typedChars: Math.max(0, totalKeypresses - previousKeypresses), elapsedSeconds: intervalSeconds })
      const newMistakeIndexes = errorIndices.slice(lastSampledMistakeCountRef.current).map((index) => mistakeDetails.findIndex((mistake) => mistake.index === index)).filter((index) => index >= 0)
      speedSamplesRef.current = [...speedSamplesRef.current, {
        second: Math.max(measuredElapsed, 0.1),
        speed: intervalSpeed,
        mistakes: wrongCharsEver,
        mistakeIndexes: newMistakeIndexes,
      }]
      lastSampledCharCountRef.current = totalKeypresses
      lastSampledMistakeCountRef.current = wrongCharsEver
      lastSampledSecondRef.current = currentSecond
    }

    const scores = calculateTypingScores({
      correctWordChars,
      correctSpaces,
      typedChars: keypressCounts.typedChars,
      typedSpaces: keypressCounts.typedSpaces,
      elapsedSeconds: measuredElapsed,
      correctKeypresses: keypressCounts.correct,
      incorrectKeypresses: keypressCounts.incorrect,
      rawWpmSamples: speedSamplesRef.current.map((entry) => entry.speed),
    })
    const consistency = finalConsistencyRef.current ?? scores.consistency

    setMetrics({
      wpm: scores.wpm,
      cpm,
      rawSpeed: scores.rawSpeed,
      rawAccuracy: scores.rawAccuracy,
      consistency,
      elapsedSeconds: `${elapsedSeconds.toFixed(1)}s`,
      totalChars: totalTypedNonSpace,
      correctChars: correctCharsEver,
      wrongChars: wrongCharsEver,
      totalWords: wordStats.totalWords,
      correctWords: wordStats.correctWords,
      incorrectWords: wordStats.incorrectWords,
      flowSamples: speedSamplesRef.current,
      mistakeDetails,
    })
  }, [typingState, elapsedSeconds, started, completed, sampleText, wordStats, testMode, goalValue])

  useEffect(() => {
    if (!completed) return

    const entry = {
      id: Date.now(),
      mode: testMode,
      goal: goalValue,
      difficulty: testMode === 'words' ? settings.wordDifficulty : null,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      rawSpeed: metrics.rawSpeed,
      rawAccuracy: metrics.rawAccuracy,
      consistency: metrics.consistency,
      correctChars: metrics.correctChars,
      wrongChars: metrics.wrongChars,
      elapsedSeconds: metrics.elapsedSeconds,
      flowSamples: metrics.flowSamples,
      mistakeDetails: metrics.mistakeDetails,
      text: sampleText,
      timestamp: new Date().toLocaleString(),
    }

    setSessionHistory((history) => {
      const nextHistory = [entry, ...history].slice(0, 12)
      window.localStorage.setItem('typing-test-history', JSON.stringify(nextHistory))
      return nextHistory
    })
    window.sessionStorage.setItem('typing-test-snapshot', JSON.stringify(metrics))
  }, [completed, metrics, testMode, goalValue, sampleText, settings.wordDifficulty])

  // Freeze final consistency when the test first completes so it doesn't change
  // due to small metric fluctuations after completion.
  useEffect(() => {
    if (completed && !prevCompletedRef.current) {
      finalConsistencyRef.current = calculateConsistency(speedSamplesRef.current.map((entry) => entry.speed))
    }
    prevCompletedRef.current = completed
  }, [completed, typingState.entries, sampleText])

  useEffect(() => {
    if (!completed && started && typingState.currentIndex >= sampleText.length && sampleText.length > 0) {
      setCompleted(true)
    }
  }, [typingState.currentIndex, sampleText.length, started, completed])

  useEffect(() => {
    const onKeyDown = (event) => {
      const capsActive = event.getModifierState?.('CapsLock') ?? false
      setCapsLockOn(capsActive)

      if (event.key === 'Tab') {
        event.preventDefault()
        handleRestart()
        return
      }

      const key = event.key
      if (key === 'Backspace') {
        setActiveKeys((prev) => {
          const next = Array.from(new Set([...(prev || []), 'backspace']))
          return next
        })
        return
      }

      if (event.target === inputRef.current && key.length === 1 && !event.ctrlKey && !event.metaKey) {
        const expectedChar = sampleText[keypressPositionRef.current]
        const counts = keypressCountsRef.current
        if (key === expectedChar) counts.correct += 1
        else counts.incorrect += 1
        if (key === ' ') counts.typedSpaces += 1
        else counts.typedChars += 1
        keypressPositionRef.current = Math.min(sampleText.length, keypressPositionRef.current + 1)
      }

      if (['Shift', 'Control', 'Alt', 'Meta', 'Enter', ' '].includes(key)) {
        const displayKey = key === ' ' ? 'space' : key.toLowerCase()
        setActiveKeys((prev) => (prev && prev.includes(displayKey) ? prev : [...(prev || []), displayKey]))
        return
      }

      if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
        const lower = key.toLowerCase()
        setActiveKeys((prev) => (prev && prev.includes(lower) ? prev : [...(prev || []), lower]))
      }
    }

    const onKeyUp = (event) => {
      const capsActive = event.getModifierState?.('CapsLock') ?? false
      setCapsLockOn(capsActive)

      const key = event.key
      const lower = key.length === 1 ? key.toLowerCase() : key.toLowerCase()
      setActiveKeys((prev) => (prev || []).filter((k) => k !== lower))
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [goalValue, testMode, sampleText])

  useEffect(() => {
    if (activePage === 'home' && !completed && inputRef.current) {
      inputRef.current.focus({ preventScroll: true })
    }
  }, [activePage, completed, sampleText])

  useEffect(() => {
    const nodes = document.querySelectorAll('[data-animate]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          }
        })
      },
      { threshold: 0.15 },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [activePage, completed])

  const abortActiveTest = () => {
    if (!started || completed) return
    setTypedValue('')
    setStarted(false)
    setCompleted(false)
    setElapsedSeconds(0)
    setMetrics({ wpm: 0, cpm: 0, rawSpeed: 0, rawAccuracy: 100, consistency: 100, elapsedSeconds: '0.0s', flowSamples: [], mistakeDetails: [] })
    setActiveKey(null)
    startTimeRef.current = null
    speedSamplesRef.current = []
    lastSampledSecondRef.current = 0
    lastSampledCharCountRef.current = 0
    lastSampledMistakeCountRef.current = 0
    keypressCountsRef.current = { correct: 0, incorrect: 0, typedChars: 0, typedSpaces: 0 }
    keypressPositionRef.current = 0
    errorPositionsRef.current = new Set()
    mistakeTypedValuesRef.current = new Map()
    finalConsistencyRef.current = null
    setLockIndex(null)
  }

  const handlePageChange = (nextPage) => {
    if (nextPage === activePage) return
    if (activePage === 'home' && started && !completed) {
      abortActiveTest()
    }
    if (activePage === 'faq') {
      setOpenFAQIndex(-1)
    }

    setIsPageTransitioning(true)
    setTransitionLeaving(false)
    window.setTimeout(() => {
      setActivePage(nextPage)
      setTransitionLeaving(true)
      window.setTimeout(() => {
        setIsPageTransitioning(false)
        setTransitionLeaving(false)
      }, 420)
    }, 350)
  }

  const applyMode = (mode, value, wordDifficulty = settings.wordDifficulty) => {
    setIsResultsTransitioning(false)
    setTransitionLeaving(false)
    const nextIndex = passageIndex + 1
    setTestMode(mode)
    setGoalValue(value)
    setSampleText(createTestText(mode, value, nextIndex, wordDifficulty))
    setPassageIndex(nextIndex)
    setTypedValue('')
    setStarted(false)
    setCompleted(false)
    setElapsedSeconds(0)
    setMetrics({ wpm: 0, cpm: 0, rawSpeed: 0, rawAccuracy: 100, consistency: 100, elapsedSeconds: '0.0s', flowSamples: [], mistakeDetails: [] })
    setActiveKey(null)
    startTimeRef.current = null
    speedSamplesRef.current = []
    lastSampledSecondRef.current = 0
    lastSampledCharCountRef.current = 0
    lastSampledMistakeCountRef.current = 0
    keypressCountsRef.current = { correct: 0, incorrect: 0, typedChars: 0, typedSpaces: 0 }
    keypressPositionRef.current = 0
    errorPositionsRef.current = new Set()
    mistakeTypedValuesRef.current = new Map()
    finalConsistencyRef.current = null
    setLockIndex(null)
  }

  const handleRestart = () => {
    applyMode(testMode, goalValue)
  }

  const handleClearProgress = () => {
    window.localStorage.removeItem('typing-test-history')
    window.sessionStorage.removeItem('typing-test-snapshot')
    setSessionHistory([])
    setSavedSnapshot(null)
    handleRestart()
  }

  const handleSettingsChange = (nextSettings) => {
    const difficultyChanged = nextSettings.wordDifficulty !== settings.wordDifficulty
    setSettings(nextSettings)
    if (difficultyChanged && testMode === 'words') {
      applyMode('words', goalValue, nextSettings.wordDifficulty)
    }
  }

  const handleChange = (event) => {
    const nextValue = event.target.value
    const inputType = event.nativeEvent?.inputType || ''
    const isDeleteAction = ['deleteContentBackward', 'deleteContentForward', 'deleteByCut', 'historyUndo', 'historyRedo'].includes(inputType)

    if (!started) {
      setStarted(true)
      startTimeRef.current = Date.now()
    }

    if (lockIndex !== null && isDeleteAction && nextValue.length < lockIndex) {
      return
    }

    const computed = resolveTypingEntries(sampleText, nextValue, lockIndex)
    keypressPositionRef.current = computed.currentIndex
    const nextTypedValue = computed.entries.slice(0, computed.currentIndex).map((entry) => entry.typedChar ?? '').join('')

    if (computed.entries.some((entry) => entry.status === 'wrong')) {
      computed.entries.forEach((entry, index) => {
        // Only track errors for non-space characters
        if (entry.status === 'wrong' && entry.sampleChar !== ' ') {
          errorPositionsRef.current.add(index)
          if (!mistakeTypedValuesRef.current.has(index)) {
            mistakeTypedValuesRef.current.set(index, entry.typedChar)
          }
        }
      })
    }

    // Only update lock if it's a new boundary or reset to null for forward progress
    if (computed.lockBoundary !== null) {
      setLockIndex(computed.lockBoundary)
    } else if (lockIndex !== null && nextValue.length > lockIndex) {
      // Clear the lock when user makes forward progress past it
      setLockIndex(null)
    }

    if (computed.currentIndex >= sampleText.length) {
      setCompleted(true)
      setIsResultsTransitioning(true)
      setTransitionLeaving(true)
      window.setTimeout(() => {
        setIsResultsTransitioning(false)
        setTransitionLeaving(false)
      }, 420)
    }

    setTypedValue(nextTypedValue)
  }

  const handleVirtualKeyPress = (key) => {
    if (key === 'Backspace') {
      handleChange({
        target: { value: typedValue.slice(0, -1) },
        nativeEvent: { inputType: 'deleteContentBackward' },
      })
      return
    }

    if (key.length === 1) {
      handleChange({
        target: { value: `${typedValue}${key}` },
        nativeEvent: { inputType: 'insertText', data: key },
      })
    }
  }

  const modeLabel = testMode === 'words' ? `${goalValue} words` : testMode === 'quotes' ? `${goalValue} quote` : `${goalValue} sec`
  const timeLeft = testMode === 'time' ? Math.max(0, goalValue - elapsedSeconds) : elapsedSeconds
  const timerLabel = !started ? 'Ready' : testMode === 'time' ? formatTime(timeLeft) : `${elapsedSeconds.toFixed(1)}s`

  const renderInfoPage = (title, description, bullets) => (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10 sm:px-8">
        <Button
          type="button"
          onClick={() => handlePageChange('home')}
          variant="secondary"
          className="mb-6 inline-flex w-fit items-center"
        >
          Back
        </Button>
        <section className="page-shell rounded-[2.5rem] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30" data-animate>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">{title}</p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{description}</h1>
          <div className="mt-6 space-y-4 text-slate-400">
            {bullets.map((bullet) => (
              <p key={bullet} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                {bullet}
              </p>
            ))}
          </div>
        </section>
      </div>
    </div>
  )

  return (
    <>
      {(!showOrientationPrompt && (isLoading || isPageTransitioning || isResultsTransitioning || transitionLeaving)) ? <LoadingScreen isLeaving={transitionLeaving} /> : null}
      <main className="min-h-screen bg-slate-950 text-slate-100">
        {showOrientationPrompt ? (
          <section className="orientation-lock" aria-live="polite">
            <div className="orientation-card">
              <div className="orientation-graphic" aria-hidden="true">
                <div className="rotation-icon-wrap">
                  <div className="rotation-icon-ring" />
                  <div className="rotation-icon-arrow">↻</div>
                </div>
              </div>
              <h1>Please rotate your device</h1>
              <p>JustMyType is optimized for landscape layouts on smaller screens. Turn your phone or tablet to continue.</p>
              <p className="orientation-note">Once the screen is wide enough, the app will unlock automatically.</p>
              <button type="button" onClick={() => window.location.reload()}>
                I changed orientation
              </button>
            </div>
          </section>
        ) : activePage !== 'home' ? (
          activePage === 'faq' ? (
            <div className="min-h-screen bg-slate-950 text-slate-100">
              <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10 sm:px-8">
                <Button
                  type="button"
                  onClick={() => handlePageChange('home')}
                  variant="secondary"
                  className="mb-6 inline-flex w-fit items-center"
                >
                  ← Back
                </Button>
                <section className="page-shell rounded-[2.5rem] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30" data-animate>
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">FAQs</p>
                  <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Frequently asked questions</h1>
                  <div className="mt-8 space-y-4">
                    {faqItems.map((item, index) => (
                      <div key={item.question} className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/70">
                        <button
                          type="button"
                          onClick={() => setOpenFAQIndex(openFAQIndex === index ? -1 : index)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-white transition hover:bg-slate-900/80"
                        >
                          <span className="text-base font-medium">{item.question}</span>
                          <span className="text-2xl text-cyan-300">{openFAQIndex === index ? '−' : '+'}</span>
                        </button>
                        {openFAQIndex === index && (
                          <div className="border-t border-slate-800/70 px-5 py-4 text-slate-400">
                            {item.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : activePage === 'privacy' ? (
            <div className="min-h-screen bg-slate-950 text-slate-100">
              <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10 sm:px-8">
                <Button
                  type="button"
                  onClick={() => handlePageChange('home')}
                  variant="secondary"
                  className="mb-6 inline-flex w-fit items-center"
                >
                  Back
                </Button>
                <section className="page-shell rounded-[2.5rem] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30" data-animate>
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Privacy Policy</p>
                  <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Our privacy promise</h1>
                  <p className="mt-6 text-slate-400 leading-8">
                    JustMyType is built to keep your typing experience fast, private, and local. Your session results are stored only in your browser, with no account required and no personally identifiable information collected. The app uses local storage for recent session history and session storage for the current performance snapshot. If you clear your browser data, all local results are removed.
                  </p>
                </section>
              </div>
            </div>
          ) : activePage === 'contact' ? (
            <div className="min-h-screen bg-slate-950 text-slate-100">
              <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10 sm:px-8">
                <Button
                  type="button"
                  onClick={() => handlePageChange('home')}
                  variant="secondary"
                  className="mb-6 inline-flex w-fit items-center"
                >
                  Back
                </Button>
                <section className="page-shell rounded-[2.5rem] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30" data-animate>
                  <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Contact</p>
                  <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Thanks for trying JustMyType</h1>
                  <p className="mt-6 text-slate-400 leading-8">
                    We appreciate you using JustMyType to practice your typing. If you want to follow updates or reach out, connect on the social links below.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {socialLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-slate-300 transition hover:border-cyan-400 hover:text-cyan-300 hover:shadow-lg"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : activePage === 'history' ? (
            <HistoryPanel entries={sessionHistory} onBack={() => handlePageChange('home')} />
          ) : (
            renderInfoPage('Page', 'This page is unavailable', ['Return to the typing test to continue.'])
          )
        ) : (
          <div className="app-shell">
            <section data-animate>
              {!completed ? (
                <>
                  <TypingPanel
                    sampleText={sampleText}
                    typedValue={typedValue}
                    entries={typingState.entries}
                    currentIndex={typingState.currentIndex}
                    started={started}
                    completed={completed}
                    elapsedSeconds={elapsedSeconds}
                    timerLabel={timerLabel}
                    metrics={metrics}
                    modeLabel={modeLabel}
                    onRestart={handleRestart}
                    onModeChange={applyMode}
                    testMode={testMode}
                    goalValue={goalValue}
                    wordOptions={wordOptions}
                    wordDifficultyOptions={wordDifficultyOptions}
                    timeOptions={timeOptions}
                    quoteOptions={quoteOptions}
                    onTextChange={handleChange}
                    onViewHistory={() => handlePageChange('history')}
                    settings={settings}
                    onSettingsChange={handleSettingsChange}
                    onClearProgress={handleClearProgress}
                    inputRef={inputRef}
                    capsLockOn={capsLockOn}
                  />
                  <Keyboard activeKeys={activeKeys} layout={settings.keyboardLayout} onVirtualKeyPress={handleVirtualKeyPress} />
                </>
              ) : (
                <ResultsCard
                  stats={metrics}
                  modeLabel={modeLabel}
                  difficulty={testMode === 'words' ? settings.wordDifficulty : null}
                  onRestart={handleRestart}
                  onViewHistory={() => handlePageChange('history')}
                  sessionHistory={sessionHistory}
                  sampleText={sampleText}
                />
              )}
            </section>

            <footer className="app-footer">
              <span>JustMyType</span>
              <span>Created by hades</span>
              <a href="https://github.com/HaydrianTumbagahon/typing-test" target="_blank" rel="noreferrer">GitHub</a>
            </footer>
          </div>
        )}
      </main>
    </>
  )
}

export default App
