import { useEffect, useRef, useState } from 'react'
import { Button } from './components/Button'
import { Keyboard } from './components/Keyboard'
import { LoadingScreen } from './components/LoadingScreen'
import { ResultsCard } from './components/ResultsCard'
import { TypingPanel } from './components/TypingPanel'

const wordOptions = [10, 30, 50, 100]
const timeOptions = [1, 3, 5, 10]
const wordPool = [
  'breeze', 'lantern', 'quiet', 'silver', 'meadow', 'candle', 'whisper', 'timber', 'river', 'velvet', 'pillow', 'glimmer', 'aurora', 'harbor', 'desert', 'thunder', 'orchard', 'horizon', 'mirror', 'sunrise', 'feather', 'pebble', 'lantern', 'murmur', 'coast', 'compass', 'ember', 'gather', 'crystal', 'hollow', 'garden', 'canyon', 'ocean', 'vivid', 'bloom', 'twilight', 'bridge', 'solstice', 'breeze', 'fable', 'signal', 'copper', 'saffron', 'dawn', 'forest', 'stream', 'lullaby', 'shiver', 'echo', 'gentle', 'starlit', 'winter', 'summer', 'autumn', 'spring', 'traveler', 'grace', 'beacon', 'satin', 'velvet', 'wisdom', 'ripple', 'glow', 'thistle', 'hush', 'sapphire', 'travel', 'memory', 'moment', 'promise', 'pattern', 'curious', 'delicate', 'balance', 'steady', 'serene', 'pioneer', 'voyage', 'motion', 'friendship', 'journey', 'future', 'legend', 'spirit', 'robin', 'moss', 'eagle', 'falcon', 'flame', 'stitch', 'ribbon', 'shadow', 'bottle', 'window', 'cinder', 'marble', 'prayer', 'velour', 'sailor', 'planet', 'orbit', 'galaxy', 'comet', 'nebula', 'spark', 'blooming', 'wildflower', 'frost', 'mist', 'rain', 'drizzle', 'midnight', 'sunset', 'dusk', 'glacier', 'pine', 'cedar', 'olive', 'willow', 'ivy', 'lily', 'rose', 'violet', 'crocus', 'daisy', 'briar', 'thorn', 'stone', 'leaves', 'branch', 'root', 'mossy', 'luminous', 'distant', 'patient', 'careful', 'gentle', 'brisk', 'smiling', 'steady', 'noble', 'fading', 'bright', 'soft', 'warm', 'cool', 'calm', 'clear', 'simple', 'fragrant', 'fancy', 'honest', 'grateful', 'curious', 'eager', 'restful', 'joyful', 'peaceful', 'merry', 'true', 'kind', 'brave', 'open', 'tender', 'loyal', 'faithful', 'thoughtful', 'humble', 'ready', 'swift', 'mild', 'tiny', 'swiftly', 'quietly', 'carefully', 'brightly', 'gracefully', 'softly', 'warmly', 'calmly', 'honestly', 'easily', 'slowly', 'gently', 'patiently', 'suddenly', 'safely', 'lovely', 'joyfully', 'morning', 'evening', 'afternoon', 'tonight', 'yesterday', 'tomorrow', 'behind', 'within', 'beyond', 'through', 'across', 'toward', 'around', 'inside', 'outside', 'always', 'never', 'often', 'sometimes', 'together', 'alone', 'before', 'after', 'because', 'while', 'under', 'over', 'between', 'without', 'within', 'during', 'beside', 'except', 'nearly', 'already', 'homeward', 'window', 'street', 'market', 'library', 'village', 'castle', 'garden', 'kitchen', 'studio', 'office', 'bridge', 'pathway', 'corridor', 'porch', 'balcony', 'cottage', 'meadow', 'hillside', 'valley', 'riverbank', 'mountain', 'cloudline', 'starfield', 'sunbeam', 'moonlight', 'daylight', 'nightfall', 'sunshine', 'rainfall', 'snowfall', 'breeze', 'thaw', 'frost', 'mist', 'fog', 'smoke', 'spark', 'crackle', 'rustle', 'flutter', 'glide', 'sail', 'drift', 'roam', 'wander', 'linger', 'settle', 'gather', 'savor', 'enjoy', 'notice', 'imagine', 'believe', 'remember', 'create', 'discover', 'pursue', 'support', 'encourage', 'inspire', 'comfort', 'guide', 'welcome', 'adore', 'respect', 'appreciate', 'observe', 'reflect', 'listen', 'continue', 'practice', 'improve', 'master', 'learn', 'study', 'share', 'connect', 'build', 'nurture', 'protect', 'cherish', 'rejoice', 'dream', 'hope', 'trust', 'gladly', 'eagerly', 'courageously', 'steadily', 'clearly', 'boldly', 'gently', 'daily', 'again', 'suddenly', 'finally', 'softly', 'brightly', 'brighten', 'shimmer', 'glimmering', 'luminous', 'vibrant', 'glowing', 'golden', 'silvered', 'crimson', 'azure', 'ivory', 'emerald', 'sienna', 'coral', 'amber', 'lavender', 'plum', 'fuchsia', 'indigo']

function createPassage(targetWords, seed) {
  const words = []
  const safeSeed = seed % 100000
  let index = safeSeed

  while (words.length < targetWords) {
    const poolWord = wordPool[index % wordPool.length]
    words.push(poolWord)
    index += 1 + (safeSeed % 7)
  }

  const passage = words.slice(0, targetWords).join(' ')
  return passage.charAt(0).toUpperCase() + passage.slice(1) + '.'
}

function buildPassageCatalog() {
  const catalog = {}
  for (const wordsCount of wordOptions) {
    catalog[`words-${wordsCount}`] = Array.from({ length: 30 }, (_, index) => createPassage(wordsCount, 1000 + index * 13 + wordsCount))
  }
  for (const minutes of timeOptions) {
    const wordTarget = minutes * 80
    catalog[`time-${minutes}`] = Array.from({ length: 30 }, (_, index) => createPassage(wordTarget, 3000 + index * 17 + minutes))
  }
  return catalog
}

const passageCatalog = buildPassageCatalog()

function calculateConsistency(rawSpeeds) {
  if (!rawSpeeds.length) return 100

  const mean = rawSpeeds.reduce((sum, speed) => sum + speed, 0) / rawSpeeds.length
  if (mean <= 0) return 100

  const variance = rawSpeeds.reduce((sum, speed) => sum + (speed - mean) ** 2, 0) / rawSpeeds.length
  const standardDeviation = Math.sqrt(variance)
  const cv = standardDeviation / mean

  return Math.max(0, Math.min(100, Math.round(100 - cv * 100)))
}

function App() {
  const [activePage, setActivePage] = useState('home')
  const [isLoading, setIsLoading] = useState(true)
  const [isPageTransitioning, setIsPageTransitioning] = useState(false)
  const [isResultsTransitioning, setIsResultsTransitioning] = useState(false)
  const [transitionLeaving, setTransitionLeaving] = useState(false)
  const [typedValue, setTypedValue] = useState('')
  const [started, setStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [activeKey, setActiveKey] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [metrics, setMetrics] = useState({ wpm: 0, cpm: 0, rawSpeed: 0, consistency: 0, elapsedSeconds: '0.0s' })
  const [savedSnapshot, setSavedSnapshot] = useState(null)
  const [sessionHistory, setSessionHistory] = useState([])
  const [isPortrait, setIsPortrait] = useState(false)
  const [testMode, setTestMode] = useState('words')
  const [goalValue, setGoalValue] = useState(30)
  const [sampleText, setSampleText] = useState(() => passageCatalog['words-30'][0])
  const [passageIndex, setPassageIndex] = useState(0)
  const startTimeRef = useRef(null)
  const inputRef = useRef(null)
  const speedSamplesRef = useRef([])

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

  useEffect(() => {
    const updateOrientation = () => {
      setIsPortrait(window.innerHeight >= window.innerWidth)
    }

    updateOrientation()
    window.addEventListener('resize', updateOrientation)
    return () => window.removeEventListener('resize', updateOrientation)
  }, [])

  useEffect(() => {
    if (!started || completed) return undefined

    const interval = window.setInterval(() => {
      setElapsedSeconds((value) => {
        const nextValue = value + 0.1
        if (testMode === 'time' && nextValue >= goalValue * 60) {
          setCompleted(true)
          return goalValue * 60
        }
        return nextValue
      })
    }, 100)

    return () => window.clearInterval(interval)
  }, [started, completed, goalValue, testMode])

  useEffect(() => {
    const totalTyped = typedValue.length
    const correctChars = [...typedValue].filter((char, index) => char === sampleText[index]).length
    const minutes = elapsedSeconds / 60 || 0.0001
    const wpm = Math.max(0, Math.round(totalTyped / 5 / minutes))
    const cpm = Math.max(0, Math.round(totalTyped / minutes))
    const rawSpeed = Math.max(0, Math.round(totalTyped / minutes))
    const accuracyBase = totalTyped === 0 ? 100 : Math.round((correctChars / Math.max(1, totalTyped)) * 100)
    const rawAccuracy = Math.min(100, Math.max(0, accuracyBase))
    const currentSecond = Math.floor(elapsedSeconds)

    if (started && !completed && elapsedSeconds > 0 && currentSecond > (speedSamplesRef.current.at(-1)?.second ?? -1)) {
      speedSamplesRef.current = [...speedSamplesRef.current, { second: currentSecond, speed: rawSpeed }].slice(-12)
    }

    const consistency = calculateConsistency(speedSamplesRef.current.map((entry) => entry.speed))

    setMetrics({
      wpm,
      cpm,
      rawSpeed,
      rawAccuracy,
      consistency,
      elapsedSeconds: `${elapsedSeconds.toFixed(1)}s`,
    })
  }, [typedValue, elapsedSeconds, sampleText, started, completed])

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

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Tab') {
        event.preventDefault()
        handleRestart()
        return
      }

      const key = event.key
      if (key === 'Backspace') {
        setActiveKey('backspace')
        window.setTimeout(() => setActiveKey(null), 160)
        return
      }

      if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
        setActiveKey(key.toLowerCase())
        window.setTimeout(() => setActiveKey(null), 180)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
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
  }, [activePage])

  const handlePageChange = (nextPage) => {
    if (nextPage === activePage) return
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
  }

  const handleRestart = () => {
    applyMode(testMode, goalValue)
  }

  const handleChange = (event) => {
    const nextValue = event.target.value
    if (!started) setStarted(true)
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now()
    }

    if (nextValue.length <= sampleText.length) {
      setTypedValue(nextValue)
      if (nextValue.length === sampleText.length) {
        setIsResultsTransitioning(true)
        setTransitionLeaving(false)
        window.setTimeout(() => {
          setCompleted(true)
          setTransitionLeaving(true)
          window.setTimeout(() => {
            setIsResultsTransitioning(false)
            setTransitionLeaving(false)
          }, 420)
        }, 350)
      }
    }
  }

  const modeLabel = testMode === 'words' ? `${goalValue} words` : `${goalValue} min`

  const renderInfoPage = (title, description, bullets) => (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10 sm:px-8">
        <Button
          type="button"
          onClick={() => handlePageChange('home')}
          variant="secondary"
          className="mb-6 inline-flex w-fit items-center"
        >
          ← Back to typing test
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
      {(isLoading || isPageTransitioning || isResultsTransitioning || transitionLeaving) ? <LoadingScreen isLeaving={transitionLeaving} /> : null}
      <main className="min-h-screen bg-slate-950 text-slate-100">
        {activePage !== 'home' ? (
          activePage === 'faq'
            ? renderInfoPage('FAQs', 'Helpful answers for your typing sessions', [
                'Choose a challenge and begin typing to see your live words per minute and accuracy.',
                'Press Tab at any time to restart the current test with a fresh passage.',
                'The typing test keeps each new round compact, focused, and easy to repeat.',
              ])
            : activePage === 'privacy'
              ? renderInfoPage('Privacy Policy', 'Your data stays simple and local', [
                  'Typing sessions are stored only in your browser tab for short-term feedback.',
                  'No personal account is required and no private information is collected.',
                  'You can clear your browser storage at any time to remove the latest session snapshot.',
                ])
              : activePage === 'contact'
                ? renderInfoPage('Contact', 'Say hello and share ideas', [
                    'Reach out if you want new challenges, better pacing modes, or more curated passages.',
                    'The site is designed to stay lightweight while still feeling polished and motivating.',
                    'Use the back button any time to jump right back to a fresh test.',
                  ])
                : renderInfoPage('History', 'Recent typing sessions', sessionHistory.length > 0 ? sessionHistory.map((entry) => `${entry.timestamp} • ${entry.mode === 'words' ? `${entry.goal} words` : `${entry.goal} min`} • ${entry.wpm} WPM • ${entry.consistency}% consistency`) : ['No sessions recorded yet. Finish a test to see your history here.'])
        ) : isPortrait ? (
          <section className="flex min-h-screen items-center justify-center px-6 py-16 text-center" data-animate>
            <div className="max-w-md rounded-[2rem] border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-black/30">
              <h1 className="text-2xl font-semibold text-white">Rotate your device</h1>
              <p className="mt-3 text-slate-400">This typing experience is best enjoyed in landscape mode on tablets and phones.</p>
            </div>
          </section>
        ) : (
          <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
            <section className="space-y-6" data-animate>
              {!completed ? (
                <>
                  <TypingPanel
                    sampleText={sampleText}
                    typedValue={typedValue}
                    currentIndex={typedValue.length}
                    started={started}
                    completed={completed}
                    elapsedSeconds={elapsedSeconds}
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
                  />
                  <Keyboard activeKey={activeKey} />
                </>
              ) : (
                <ResultsCard stats={metrics} modeLabel={modeLabel} onRestart={handleRestart} />
              )}
            </section>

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
                        <a href="https://github.com/HaydrianTumbagahon/typing-test" target="_blank" rel="noreferrer" className="relative" aria-label="GitHub">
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
                <p className="text-sm text-slate-500">Created by Ryven</p>
              </div>
            </footer>
          </div>
        )}
      </main>
    </>
  )
}

export default App
