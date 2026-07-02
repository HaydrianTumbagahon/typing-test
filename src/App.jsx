import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './components/Button'
import { Keyboard } from './components/Keyboard'
import { LoadingScreen } from './components/LoadingScreen'
import { ResultsCard } from './components/ResultsCard'
import { TypingPanel } from './components/TypingPanel'
import passages from './data/passages.json'

const wordOptions = [10, 30, 50, 100]
const timeOptions = [10, 30, 60, 120]
const wordPool = [
  'breeze', 'lantern', 'quiet', 'silver', 'meadow', 'candle', 'whisper', 'timber', 'river', 'velvet', 'pillow', 'glimmer', 'aurora', 'harbor', 'desert', 'thunder', 'orchard', 'horizon', 'mirror', 'sunrise', 'feather', 'pebble', 'lantern', 'murmur', 'coast', 'compass', 'ember', 'gather', 'crystal', 'hollow', 'garden', 'canyon', 'ocean', 'vivid', 'bloom', 'twilight', 'bridge', 'solstice', 'breeze', 'fable', 'signal', 'copper', 'saffron', 'dawn', 'forest', 'stream', 'lullaby', 'shiver', 'echo', 'gentle', 'starlit', 'winter', 'summer', 'autumn', 'spring', 'traveler', 'grace', 'beacon', 'satin', 'velvet', 'wisdom', 'ripple', 'glow', 'thistle', 'hush', 'sapphire', 'travel', 'memory', 'moment', 'promise', 'pattern', 'curious', 'delicate', 'balance', 'steady', 'serene', 'pioneer', 'voyage', 'motion', 'friendship', 'journey', 'future', 'legend', 'spirit', 'robin', 'moss', 'eagle', 'falcon', 'flame', 'stitch', 'ribbon', 'shadow', 'bottle', 'window', 'cinder', 'marble', 'prayer', 'velour', 'sailor', 'planet', 'orbit', 'galaxy', 'comet', 'nebula', 'spark', 'blooming', 'wildflower', 'frost', 'mist', 'rain', 'drizzle', 'midnight', 'sunset', 'dusk', 'glacier', 'pine', 'cedar', 'olive', 'willow', 'ivy', 'lily', 'rose', 'violet', 'crocus', 'daisy', 'briar', 'thorn', 'stone', 'leaves', 'branch', 'root', 'mossy', 'luminous', 'distant', 'patient', 'careful', 'gentle', 'brisk', 'smiling', 'steady', 'noble', 'fading', 'bright', 'soft', 'warm', 'cool', 'calm', 'clear', 'simple', 'fragrant', 'fancy', 'honest', 'grateful', 'curious', 'eager', 'restful', 'joyful', 'peaceful', 'merry', 'true', 'kind', 'brave', 'open', 'tender', 'loyal', 'faithful', 'thoughtful', 'humble', 'ready', 'swift', 'mild', 'tiny', 'swiftly', 'quietly', 'carefully', 'brightly', 'gracefully', 'softly', 'warmly', 'calmly', 'honestly', 'easily', 'slowly', 'gently', 'patiently', 'suddenly', 'safely', 'lovely', 'joyfully', 'morning', 'evening', 'afternoon', 'tonight', 'yesterday', 'tomorrow', 'behind', 'within', 'beyond', 'through', 'across', 'toward', 'around', 'inside', 'outside', 'always', 'never', 'often', 'sometimes', 'together', 'alone', 'before', 'after', 'because', 'while', 'under', 'over', 'between', 'without', 'within', 'during', 'beside', 'except', 'nearly', 'already', 'homeward', 'window', 'street', 'market', 'library', 'village', 'castle', 'garden', 'kitchen', 'studio', 'office', 'bridge', 'pathway', 'corridor', 'porch', 'balcony', 'cottage', 'meadow', 'hillside', 'valley', 'riverbank', 'mountain', 'cloudline', 'starfield', 'sunbeam', 'moonlight', 'daylight', 'nightfall', 'sunshine', 'rainfall', 'snowfall', 'breeze', 'thaw', 'frost', 'mist', 'fog', 'smoke', 'spark', 'crackle', 'rustle', 'flutter', 'glide', 'sail', 'drift', 'roam', 'wander', 'linger', 'settle', 'gather', 'savor', 'enjoy', 'notice', 'imagine', 'believe', 'remember', 'create', 'discover', 'pursue', 'support', 'encourage', 'inspire', 'comfort', 'guide', 'welcome', 'adore', 'respect', 'appreciate', 'observe', 'reflect', 'listen', 'continue', 'practice', 'improve', 'master', 'learn', 'study', 'share', 'connect', 'build', 'nurture', 'protect', 'cherish', 'rejoice', 'dream', 'hope', 'trust', 'gladly', 'eagerly', 'courageously', 'steadily', 'clearly', 'boldly', 'gently', 'daily', 'again', 'suddenly', 'finally', 'softly', 'brightly', 'brighten', 'shimmer', 'glimmering', 'luminous', 'vibrant', 'glowing', 'golden', 'silvered', 'crimson', 'azure', 'ivory', 'emerald', 'sienna', 'coral', 'amber', 'lavender', 'plum', 'fuchsia', 'indigo']

const passageCatalog = passages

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

function calculateConsistency(rawSpeeds, accuracyPercent = 0, correctionRatio = 0) {
  const speeds = (rawSpeeds || []).filter((s) => typeof s === 'number' && isFinite(s) && s > 0)

  // Start from 0% consistency and increase as we collect meaningful samples.
  if (speeds.length < 2) return 0

  const mean = speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length
  if (mean <= 0) return 0

  const variance = speeds.reduce((sum, speed) => sum + (speed - mean) ** 2, 0) / speeds.length
  const standardDeviation = Math.sqrt(variance)
  const cv = standardDeviation / mean

  // Map coefficient of variation (CV) to a speed-based score (0..100), lower CV -> higher score
  // Use a slightly stricter cap so erratic typing is penalized more.
  const cappedCv = Math.min(cv, 1.5)
  const speedScore = Math.max(0, Math.min(100, (1 - cappedCv / 1.5) * 100))

  // Flow score: penalize the ratio of corrections (0..1). Lower correctionRatio -> higher flow.
  const flowScore = Math.max(0, Math.min(100, (1 - Math.max(0, Math.min(1, correctionRatio))) * 100))

  // Combine speed stability, accuracy, and flow into final consistency.
  // Default weights: speed 50%, accuracy 40%, flow 10%.
  const consistency = Math.round(speedScore * 0.5 + Math.max(0, Math.min(100, accuracyPercent)) * 0.4 + flowScore * 0.1)
  return consistency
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
  })
  const [savedSnapshot, setSavedSnapshot] = useState(null)
  const [sessionHistory, setSessionHistory] = useState([])
  const [openFAQIndex, setOpenFAQIndex] = useState(-1)
  const [isPortrait, setIsPortrait] = useState(false)
  const [testMode, setTestMode] = useState('words')
  const [goalValue, setGoalValue] = useState(30)
  const [sampleText, setSampleText] = useState(() => passageCatalog['words-30'][0])
  const [passageIndex, setPassageIndex] = useState(0)
  const startTimeRef = useRef(null)
  const inputRef = useRef(null)
  const speedSamplesRef = useRef([])
  const lastSampledSecondRef = useRef(-1)
  const lastSampledTypedLengthRef = useRef(0)
  const [lockIndex, setLockIndex] = useState(null)
  const errorPositionsRef = useRef(new Set())
  const [activeKeys, setActiveKeys] = useState([])
  const [capsLockOn, setCapsLockOn] = useState(false)
  const finalConsistencyRef = useRef(null)
  const prevCompletedRef = useRef(false)
  const typingState = useMemo(() => resolveTypingEntries(sampleText, typedValue, lockIndex), [sampleText, typedValue, lockIndex])
  const wordStats = useMemo(() => countWordStats(typingState.entries), [typingState.entries])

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
    const totalExpected = sampleText.replace(/ /g, '').length || 1
    const minutes = elapsedSeconds / 60 || 0.0001
    const wpm = Math.max(0, Math.round(totalTypedNonSpace / 5 / minutes))
    const cpm = Math.max(0, Math.round(totalTypedNonSpace / minutes))
    const rawSpeed = Math.max(0, Math.round(totalTypedNonSpace / minutes))

    // Count historical mistakes - only for non-space characters
    const errorIndices = Array.from(errorPositionsRef.current || []).filter((i) => {
      const entry = typingState.entries[i]
      return entry && entry.sampleChar !== ' ' && i < typingState.entries.length
    })
    const wrongCharsEver = errorIndices.length
    const correctCharsEver = Math.max(0, totalTypedNonSpace - wrongCharsEver)
    const rawAccuracy = Math.min(100, Math.max(0, Math.round((correctCharsEver / totalExpected) * 100)))
    const correctionRatio = totalTypedNonSpace > 0 ? Math.max(0, Math.min(1, wrongCharsEver / totalTypedNonSpace)) : 0
    const currentSecond = Math.floor(elapsedSeconds)

    if (started && !completed && elapsedSeconds > 0 && currentSecond > (speedSamplesRef.current.at(-1)?.second ?? -1)) {
      speedSamplesRef.current = [...speedSamplesRef.current, { second: currentSecond, speed: rawSpeed }].slice(-12)
    }

    const consistency = finalConsistencyRef.current ?? calculateConsistency(speedSamplesRef.current.map((entry) => entry.speed), rawAccuracy, correctionRatio)

    setMetrics({
      wpm,
      cpm,
      rawSpeed,
      rawAccuracy,
      consistency,
      elapsedSeconds: `${elapsedSeconds.toFixed(1)}s`,
      totalChars: totalTypedNonSpace,
      correctChars: correctCharsEver,
      wrongChars: wrongCharsEver,
      totalWords: wordStats.totalWords,
      correctWords: wordStats.correctWords,
      incorrectWords: wordStats.incorrectWords,
    })
  }, [typingState, elapsedSeconds, started, completed, sampleText, wordStats])

  useEffect(() => {
    if (!completed) return

    const entry = {
      id: Date.now(),
      mode: testMode,
      goal: goalValue,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      rawSpeed: metrics.rawSpeed,
      consistency: metrics.consistency,
      elapsedSeconds: metrics.elapsedSeconds,
      timestamp: new Date().toLocaleString(),
    }

    setSessionHistory((history) => {
      const nextHistory = [entry, ...history].slice(0, 12)
      window.localStorage.setItem('typing-test-history', JSON.stringify(nextHistory))
      return nextHistory
    })
    window.sessionStorage.setItem('typing-test-snapshot', JSON.stringify(metrics))
  }, [completed, metrics, testMode, goalValue])

  // Freeze final consistency when the test first completes so it doesn't change
  // due to small metric fluctuations after completion.
  useEffect(() => {
    if (completed && !prevCompletedRef.current) {
      const totalTyped = typingState.entries.filter((entry) => entry.status !== 'pending').length
      const totalExpected = sampleText.length || 1
      const errorIndices = Array.from(errorPositionsRef.current || []).filter((i) => i < totalTyped)
      const wrongCharsEver = errorIndices.length
      const correctCharsEver = Math.max(0, totalTyped - wrongCharsEver)
      const rawAccuracy = Math.min(100, Math.max(0, Math.round((correctCharsEver / totalExpected) * 100)))
      finalConsistencyRef.current = calculateConsistency(speedSamplesRef.current.map((entry) => entry.speed), rawAccuracy, totalTyped > 0 ? Math.max(0, Math.min(1, wrongCharsEver / totalTyped)) : 0)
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
  }, [goalValue, testMode])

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
    setMetrics({ wpm: 0, cpm: 0, rawSpeed: 0, rawAccuracy: 100, consistency: 100, elapsedSeconds: '0.0s' })
    setActiveKey(null)
    startTimeRef.current = null
    speedSamplesRef.current = []
    errorPositionsRef.current = new Set()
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

  const applyMode = (mode, value) => {
    setIsResultsTransitioning(false)
    setTransitionLeaving(false)
    const bank = passageCatalog[`${mode}-${value}`]
    const nextIndex = (passageIndex + 1) % bank.length
    setTestMode(mode)
    setGoalValue(value)
    setSampleText(bank[nextIndex])
    setPassageIndex(nextIndex)
    setTypedValue('')
    setStarted(false)
    setCompleted(false)
    setElapsedSeconds(0)
    setMetrics({ wpm: 0, cpm: 0, rawSpeed: 0, rawAccuracy: 100, consistency: 100, elapsedSeconds: '0.0s' })
    setActiveKey(null)
    startTimeRef.current = null
    speedSamplesRef.current = []
    errorPositionsRef.current = new Set()
    finalConsistencyRef.current = null
    setLockIndex(null)
  }

  const handleRestart = () => {
    applyMode(testMode, goalValue)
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
    const nextTypedValue = computed.entries.slice(0, computed.currentIndex).map((entry) => entry.typedChar ?? '').join('')

    if (computed.entries.some((entry) => entry.status === 'wrong')) {
      computed.entries.forEach((entry, index) => {
        // Only track errors for non-space characters
        if (entry.status === 'wrong' && entry.sampleChar !== ' ') {
          errorPositionsRef.current.add(index)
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

  const modeLabel = testMode === 'words' ? `${goalValue} words` : `${goalValue} sec`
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
          <section className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-slate-950/95 px-4 py-10 text-center backdrop-blur-sm">
            <div className="w-full max-w-[420px] rounded-[2rem] border border-slate-800 bg-slate-900/95 p-6 shadow-2xl shadow-black/50 ring-1 ring-cyan-500/20">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-3xl bg-cyan-500/10 text-cyan-300">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
                  <path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm6 12l4.5-4.5H13V8h-2v3.5H5.5L10 16z" />
                </svg>
              </div>
              <h1 className="text-2xl font-semibold text-white">Please rotate your device</h1>
              <p className="mt-4 text-slate-300">JustMyType is best viewed in landscape on smaller screens. Rotate your phone or tablet to continue with the typing experience.</p>
              <p className="mt-4 text-sm text-slate-400">Once your device is in landscape, the page will refresh automatically so the app launches correctly.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 inline-flex items-center justify-center rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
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
          ) : (
            renderInfoPage('History', 'Recent typing sessions', sessionHistory.length > 0 ? sessionHistory.map((entry) => `${entry.timestamp} • ${entry.mode === 'words' ? `${entry.goal} words` : `${entry.goal} min`} • ${entry.wpm} WPM • ${entry.consistency}% consistency`) : ['No sessions recorded yet. Finish a test to see your history here.'])
          )
        ) : (
          <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
            <section className="space-y-6" data-animate>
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
                    timeOptions={timeOptions}
                    onTextChange={handleChange}
                    onViewHistory={() => handlePageChange('history')}
                    inputRef={inputRef}
                    capsLockOn={capsLockOn}
                  />
                  <Keyboard activeKeys={activeKeys} />
                </>
              ) : (
                <ResultsCard stats={metrics} modeLabel={modeLabel} onRestart={handleRestart} />
              )}
            </section>

            {!completed && (
              <footer className="mt-8 rounded-[2rem] border border-slate-800/80 bg-slate-950/80 px-6 py-8" data-animate>
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <p className="text-sm uppercase tracking-[0.3em] text-slate-500">About</p>
                    <p className="max-w-xl text-sm text-slate-400">This website is a simple typing test site built to help you test and improve your typing skills.</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-3 text-sm text-slate-400 lg:ml-auto">
                    <button type="button" onClick={() => handlePageChange('faq')} className="transition hover:text-white">FAQs</button>
                    <button type="button" onClick={() => handlePageChange('privacy')} className="transition hover:text-white">Privacy Policy</button>
                    <button type="button" onClick={() => handlePageChange('contact')} className="transition hover:text-white">Contact</button>
                    <div className="ml-2 flex flex-wrap gap-2">
                      <div className="relative">
                        <div className="absolute inset-0 rounded-2xl border border-white/10 bg-black/20 shadow-2xl backdrop-blur-xl" />
                        <div className="relative flex items-end gap-x-2 p-2">
                          <a href="https://github.com/HaydrianTumbagahon/typing-test" target="_blank" rel="noreferrer" className="relative" aria-label="JustMyType GitHub">
                            <div style={{ clipPath: 'url(#squircleClip)' }} className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-xl border border-gray-600/50 bg-gradient-to-br from-gray-700 to-gray-900 shadow-lg transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-110 hover:shadow-2xl">
                              <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                              </svg>
                            </div>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex justify-center border-t border-slate-800/80 pt-6">
                  <p className="text-sm text-slate-500">Created by ryven</p>
                </div>
              </footer>
            )}
          </div>
        )}
      </main>
    </>
  )
}

export default App
