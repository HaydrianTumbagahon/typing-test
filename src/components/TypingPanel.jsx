import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'

const modeLabels = { words: 'Words', time: 'Time', quotes: 'Quotes' }
const caretStyles = [
  { key: 'thin', label: 'Thin vertical' },
  { key: 'thick', label: 'Thick vertical' },
  { key: 'underline', label: 'Underline' },
  { key: 'cover', label: 'Letter cover' },
]
const caretFrameRates = [30, 60, 120]
const keyboardLayouts = [
  { key: '60', label: 'Compact 60%', detail: 'Essential keys only' },
  { key: '100', label: 'Full 100%', detail: 'Function row and numpad' },
  { key: 'split', label: 'Split', detail: 'Separated hand zones' },
  { key: 'ergo', label: 'Ergonomic', detail: 'Curved, staggered rows' },
]

function CaretMotionPreview({ fps, style }) {
  const [position, setPosition] = useState(5)

  useEffect(() => {
    const interval = 1000 / fps
    const startedAt = performance.now()
    let lastUpdate = startedAt
    let frameId

    const animate = (time) => {
      if (time - lastUpdate >= interval) {
        lastUpdate = time
        const phase = ((time - startedAt) % 2200) / 2200
        setPosition(5 + phase * 88)
      }
      frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [fps])

  return (
    <div className="caret-motion-preview" aria-label={`Caret motion preview at ${fps} frames per second`}>
      <span className={`caret-preview-runner caret-${style}`} style={{ left: `${position}%` }}>A</span>
      <span className="caret-preview-caption">Motion preview · {fps} FPS</span>
    </div>
  )
}
const paletteOptions = [
  { name: 'Blue', key: 'blue', tones: [{ key: 'light', label: 'Light', color: '#dce9ff' }, { key: 'mid', label: 'Mid', color: '#253a5b' }, { key: 'dark', label: 'Dark', color: '#0b1526' }] },
  { name: 'Green', key: 'green', tones: [{ key: 'light', label: 'Light', color: '#dcefe3' }, { key: 'mid', label: 'Mid', color: '#244434' }, { key: 'dark', label: 'Dark', color: '#0b1811' }] },
  { name: 'Red', key: 'red', tones: [{ key: 'light', label: 'Light', color: '#f7dfdf' }, { key: 'mid', label: 'Mid', color: '#542e32' }, { key: 'dark', label: 'Dark', color: '#1c0d10' }] },
]
const fontOptions = [
  { label: 'Roboto Mono', value: '"Roboto Mono", monospace', stack: '"Roboto Mono", monospace' },
  { label: 'System Sans', value: '"Segoe UI", sans-serif', stack: '"Segoe UI", sans-serif' },
  { label: 'Inter', value: 'Inter, "Segoe UI", sans-serif', stack: 'Inter, "Segoe UI", sans-serif' },
  { label: 'Arial', value: 'Arial, sans-serif', stack: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, Arial, sans-serif', stack: 'Helvetica, Arial, sans-serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif', stack: 'Verdana, sans-serif' },
  { label: 'Trebuchet', value: '"Trebuchet MS", sans-serif', stack: '"Trebuchet MS", sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif', stack: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif', stack: '"Times New Roman", serif' },
  { label: 'Garamond', value: 'Garamond, serif', stack: 'Garamond, serif' },
  { label: 'Courier New', value: '"Courier New", monospace', stack: '"Courier New", monospace' },
  { label: 'Lucida Console', value: '"Lucida Console", monospace', stack: '"Lucida Console", monospace' },
  { label: 'Tahoma', value: 'Tahoma, sans-serif', stack: 'Tahoma, sans-serif' },
  { label: 'Palatino', value: 'Palatino, serif', stack: 'Palatino, serif' },
  { label: 'Bookman', value: '"Bookman Old Style", serif', stack: '"Bookman Old Style", serif' },
]

function Icon({ name }) {
  const paths = {
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></>,
    reset: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></>,
    settings: <><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" /></>,
    speed: <><path d="M4 16a8 8 0 1 1 16 0" /><path d="m12 12 3-3" /><path d="M6 16h.01M12 5v.01M18 16h.01" /></>,
    accuracy: <><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></>,
    consistency: <><path d="M5 12h14M12 5v14" /><circle cx="12" cy="12" r="9" /></>,
  }

  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

export function TypingPanel({
  sampleText,
  typedValue,
  entries,
  currentIndex,
  completed,
  timerLabel,
  metrics,
  onRestart,
  onModeChange,
  testMode,
  goalValue,
  wordOptions,
  wordDifficultyOptions,
  timeOptions,
  quoteOptions,
  onTextChange,
  inputRef,
  onViewHistory,
  settings,
  onSettingsChange,
  onClearProgress,
  capsLockOn = false,
}) {
  const [isSwitching, setIsSwitching] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [actionsOpen, setActionsOpen] = useState(false)
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
  const [passageRevision, setPassageRevision] = useState(0)
  const [caretPosition, setCaretPosition] = useState(null)
  const [isCompactRowMode, setIsCompactRowMode] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 960 : false)
  const [compactOffset, setCompactOffset] = useState(0)
  const [compactSideWidth, setCompactSideWidth] = useState(0)
  const viewportRef = useRef(null)
  const compactTrackRef = useRef(null)
  const compactActiveWordRef = useRef(null)
  const activeCharacterRef = useRef(null)
  const caretTargetRef = useRef(null)
  const caretPositionRef = useRef(null)
  const options = testMode === 'words' ? wordOptions : testMode === 'time' ? timeOptions : quoteOptions

  const measureCaretTarget = () => {
    const character = activeCharacterRef.current
    const viewport = viewportRef.current
    if (!character || !viewport) return null
    const characterBounds = character.getBoundingClientRect()
    const viewportBounds = viewport.getBoundingClientRect()
    return {
      x: characterBounds.left - viewportBounds.left,
      y: characterBounds.top - viewportBounds.top,
      width: characterBounds.width,
      height: characterBounds.height,
    }
  }

  useLayoutEffect(() => {
    const target = measureCaretTarget()
    caretTargetRef.current = target
    if (target && !settings.smoothCaret) {
      caretPositionRef.current = target
      setCaretPosition(target)
    }
    if (!target) {
      caretPositionRef.current = null
      setCaretPosition(null)
    }
  }, [currentIndex, sampleText, completed, compactOffset, settings.caretStyle, settings.smoothCaret])

  useEffect(() => {
    if (!settings.smoothCaret || completed || !caretTargetRef.current) {
      if (!settings.smoothCaret) {
        const target = caretTargetRef.current
        caretPositionRef.current = target
        setCaretPosition(target)
      }
      return undefined
    }

    const interval = 1000 / settings.caretFps
    let lastUpdate = 0
    let frameId

    const animate = (time) => {
      if (time - lastUpdate >= interval) {
        const delta = lastUpdate === 0 ? interval : time - lastUpdate
        lastUpdate = time
        const target = caretTargetRef.current
        const current = caretPositionRef.current ?? target
        const amount = 1 - Math.exp(-delta / 72)
        const next = {
          x: current.x + (target.x - current.x) * amount,
          y: current.y + (target.y - current.y) * amount,
          width: current.width + (target.width - current.width) * amount,
          height: current.height + (target.height - current.height) * amount,
        }
        const remaining = Math.abs(target.x - next.x) + Math.abs(target.y - next.y)
        if (remaining < .3) {
          caretPositionRef.current = target
          setCaretPosition(target)
          return
        }
        caretPositionRef.current = next
        setCaretPosition(next)
      }
      frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [currentIndex, sampleText, completed, compactOffset, settings.smoothCaret, settings.caretFps])

  const changeMode = (mode, value) => {
    setIsSwitching(true)
    window.setTimeout(() => {
      setPassageRevision((revision) => revision + 1)
      onModeChange(mode, value)
      window.setTimeout(() => setIsSwitching(false), 220)
    }, 180)
  }

  const restartTest = () => {
    setPassageRevision((revision) => revision + 1)
    onRestart()
  }

  useEffect(() => {
    const handleResize = () => setIsCompactRowMode(window.innerWidth <= 960)
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const compactWords = useMemo(() => {
    const words = []
    const matcher = /\S+/g
    let match = matcher.exec(sampleText)
    while (match) {
      words.push({ text: match[0], startIndex: match.index })
      match = matcher.exec(sampleText)
    }
    return words
  }, [sampleText])

  const activeCompactWordIndex = useMemo(() => {
    if (!compactWords.length) return 0
    const wordIndex = compactWords.findIndex((word) => currentIndex <= word.startIndex + word.text.length)
    return wordIndex < 0 ? compactWords.length - 1 : wordIndex
  }, [currentIndex, compactWords])

  useLayoutEffect(() => {
    if (!isCompactRowMode) return undefined
    const viewport = viewportRef.current
    if (!viewport) return undefined

    const updateSideWidth = () => {
      const nextWidth = viewport.clientWidth / 2
      setCompactSideWidth((currentWidth) => Math.abs(currentWidth - nextWidth) < .5 ? currentWidth : nextWidth)
    }

    updateSideWidth()
    const observer = new ResizeObserver(updateSideWidth)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [isCompactRowMode])

  useLayoutEffect(() => {
    if (!isCompactRowMode) {
      setCompactOffset(0)
      return undefined
    }

    const viewport = viewportRef.current
    const track = compactTrackRef.current
    const activeWord = compactActiveWordRef.current

    if (!viewport || !track || !activeWord) {
      return undefined
    }

    const viewportRect = viewport.getBoundingClientRect()
    const activeRect = activeWord.getBoundingClientRect()
    const trackRect = track.getBoundingClientRect()
    const activeCenter = activeRect.left - trackRect.left + activeRect.width / 2
    const trackBaseLeft = trackRect.left - viewportRect.left - compactOffset
    const targetOffset = viewportRect.width / 2 - trackBaseLeft - activeCenter
    const maxLeft = Math.min(0, viewportRect.width - trackRect.width)

    setCompactOffset(Math.min(0, Math.max(maxLeft, targetOffset)))
    return undefined
  }, [isCompactRowMode, currentIndex, sampleText, compactWords.length, compactSideWidth])

  const visibleDisplayChars = useMemo(() => {
    const lines = []
    let line = []
    let lineLength = 0
    let sampleIndex = 0

    for (const token of sampleText.match(/\S+|\s+/g) ?? []) {
      if (line.length > 0 && lineLength + token.length > 56) {
        lines.push(line)
        line = []
        lineLength = 0
      }
      for (const char of token) {
        line.push({ char, globalIndex: sampleIndex })
        sampleIndex += 1
      }
      lineLength += token.length
    }
    if (line.length > 0) lines.push(line)

    const activeLine = Math.max(0, lines.findIndex((currentLine) => {
      const first = currentLine[0]?.globalIndex ?? 0
      const last = currentLine[currentLine.length - 1]?.globalIndex ?? first
      return currentIndex >= first && currentIndex <= last + 1
    }))
    const startLine = Math.max(0, Math.min(activeLine, lines.length - 3))

    return lines.slice(startLine, startLine + 3).flatMap((currentLine, lineIndex, visibleLines) => [
      ...currentLine.map((item, columnIndex) => ({ ...item, rowIndex: lineIndex, columnIndex })),
      ...(lineIndex < visibleLines.length - 1 ? [{ isBreak: true }] : []),
    ])
  }, [sampleText, currentIndex])

  return (
    <div className={`typing-layout ${capsLockOn ? 'has-caps-warning' : ''} ${isSwitching ? 'is-switching' : ''} ${settings.smoothCaret ? 'is-smooth-caret' : ''}`}>
      {createPortal((
        <div className="test-actions-wrap">
          <Button
            type="button"
            onClick={() => setActionsOpen((open) => !open)}
            variant="secondary"
            className="icon-button menu-button"
            title="Test menu"
            aria-label="Open test menu"
            aria-expanded={actionsOpen}
            aria-haspopup="menu"
          >
            <Icon name="menu" />
          </Button>
          {actionsOpen && (
            <div className="test-actions-menu" role="menu" aria-label="Test actions">
              <button type="button" role="menuitem" onClick={() => { setActionsOpen(false); setSettingsOpen(true) }}><Icon name="settings" />Settings</button>
              <button type="button" role="menuitem" onClick={() => { setActionsOpen(false); onViewHistory() }}><Icon name="history" />History</button>
              <button type="button" role="menuitem" onClick={() => { setActionsOpen(false); restartTest() }}><Icon name="reset" />Restart test</button>
            </div>
          )}
        </div>
      ), document.body)}
      <nav className="mode-nav" aria-label="Test mode">
        <div className="mode-tabs" role="tablist">
          {Object.entries(modeLabels).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={testMode === mode}
              className={`mode-tab ${testMode === mode ? 'is-active' : ''}`}
              onClick={() => changeMode(mode, mode === 'words' ? wordOptions[1] : mode === 'time' ? timeOptions[0] : quoteOptions[1])}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mode-options" aria-label={`${modeLabels[testMode]} options`}>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              className={`mode-option ${goalValue === option ? 'is-active' : ''}`}
              aria-pressed={goalValue === option}
              onClick={() => changeMode(testMode, option)}
            >
              {option}{testMode === 'words' ? ' words' : testMode === 'time' ? ' sec' : ''}
            </button>
          ))}
        </div>
      </nav>

      <div className="test-header">
        {timerLabel !== 'Ready' && <span className="test-timer">{timerLabel}</span>}
        <div className="test-actions desktop-actions">
          <Button type="button" onClick={() => setSettingsOpen(true)} variant="secondary" className="icon-button" title="Settings" aria-label="Open settings">
            <Icon name="settings" />
          </Button>
          <Button type="button" onClick={onViewHistory} variant="secondary" className="icon-button" title="View history" aria-label="View history">
            <Icon name="history" />
          </Button>
          <Button type="button" onClick={restartTest} variant="secondary" className="icon-button" title="Restart test" aria-label="Restart test">
            <Icon name="reset" />
          </Button>
        </div>
      </div>

      <div className={`live-stats ${completed ? 'is-complete' : ''}`} aria-label="Live statistics">
        <div className="live-stat"><Icon name="speed" /><span>WPM</span><strong>{metrics.wpm}</strong></div>
        <div className="live-stat"><Icon name="accuracy" /><span>Accuracy</span><strong>{metrics.rawAccuracy}%</strong></div>
        <div className="live-stat"><Icon name="consistency" /><span>Consistency</span><strong>{metrics.consistency}%</strong></div>
      </div>

      {capsLockOn && <div className="caps-warning">Caps Lock is on</div>}

      <div ref={viewportRef} className={`typing-viewport ${isCompactRowMode ? 'is-compact' : ''}`} onClick={() => inputRef?.current?.focus()}>
        {isCompactRowMode ? (
          <p key={`${sampleText}-${passageRevision}-${settings.wordDifficulty}`} ref={compactTrackRef} className="typing-text compact-text-track" aria-label="Typing passage" style={{ transform: `translate3d(${compactOffset}px, 0, 0)` }}>
            <span className="compact-edge" aria-hidden="true" style={{ width: `${compactSideWidth}px` }} />
            {compactWords.map((word, index) => (
              <span
                key={`${word.startIndex}-${index}`}
                ref={index === activeCompactWordIndex ? compactActiveWordRef : null}
                className={`compact-word ${index === activeCompactWordIndex ? 'is-active' : ''}`}
              >
                {word.text.split('').map((char, charIndex) => {
                  const globalIndex = word.startIndex + charIndex
                  const entry = entries?.[globalIndex]
                  const isActive = globalIndex === currentIndex && !completed
                  const typedChar = entry?.typedChar ?? typedValue?.[globalIndex]
                  const state = entry?.status === 'correct' ? 'is-correct' : entry?.status === 'wrong' ? 'is-wrong' : isActive ? 'is-active' : 'is-pending'

                  return (
                    <span
                      ref={isActive ? activeCharacterRef : null}
                      key={`${globalIndex}-${charIndex}`}
                      className={`typing-char passage-intro-char ${state} ${isActive ? `caret-${settings.caretStyle}` : ''}`}
                      style={{ '--passage-delay': `${Math.min(globalIndex, 52) * 8}ms` }}
                    >
                      {char}
                      {entry?.status === 'wrong' && typedChar ? <small>{typedChar}</small> : null}
                    </span>
                  )
                })}
                {compactWords[index + 1] && Array.from(
                  { length: compactWords[index + 1].startIndex - word.startIndex - word.text.length },
                  (_, spaceIndex) => {
                    const globalIndex = word.startIndex + word.text.length + spaceIndex
                    const entry = entries?.[globalIndex]
                    const isActive = globalIndex === currentIndex && !completed
                    const typedChar = entry?.typedChar ?? typedValue?.[globalIndex]
                    const state = entry?.status === 'correct' ? 'is-correct' : entry?.status === 'wrong' ? 'is-wrong' : isActive ? 'is-active' : 'is-pending'

                    return (
                      <span
                        ref={isActive ? activeCharacterRef : null}
                        key={`space-${globalIndex}`}
                        className={`typing-char passage-intro-char ${state} ${isActive ? `caret-${settings.caretStyle}` : ''}`}
                        style={{ '--passage-delay': `${Math.min(globalIndex, 52) * 8}ms` }}
                      >
                        {'\u00a0'}
                        {entry?.status === 'wrong' && typedChar ? <small>{typedChar}</small> : null}
                      </span>
                    )
                  },
                )}
              </span>
            ))}
            <span className="compact-edge" aria-hidden="true" style={{ width: `${compactSideWidth}px` }} />
          </p>
        ) : (
          <p key={`${sampleText}-${passageRevision}-${settings.wordDifficulty}`} className="typing-text" aria-label="Typing passage">
            {visibleDisplayChars.map((item, index) => {
              if (item.isBreak) return <br key={`break-${index}`} />
              const entry = entries?.[item.globalIndex]
              const isActive = item.globalIndex === currentIndex && !completed
              const typedChar = entry?.typedChar ?? typedValue?.[item.globalIndex]
              const state = entry?.status === 'correct' ? 'is-correct' : entry?.status === 'wrong' ? 'is-wrong' : isActive ? 'is-active' : 'is-pending'

              return (
                <span
                  ref={isActive ? activeCharacterRef : null}
                  key={`${item.globalIndex}-${index}`}
                  className={`typing-char passage-intro-char ${state} ${isActive ? `caret-${settings.caretStyle}` : ''}`}
                  style={{ '--passage-delay': `${item.rowIndex * 125 + Math.min(item.columnIndex, 40) * 11}ms` }}
                >
                  {item.char === ' ' ? '\u00a0' : item.char}
                  {entry?.status === 'wrong' && typedChar ? <small>{typedChar}</small> : null}
                </span>
              )
            })}
          </p>
        )}
        <textarea
          ref={inputRef}
          id="typing-input"
          aria-label="Type the passage"
          value={typedValue}
          onChange={onTextChange}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className="typing-input-overlay"
        />
        {settings.smoothCaret && !completed && caretPosition && (
          <span
            aria-hidden="true"
            className={`typing-caret-overlay caret-${settings.caretStyle}`}
            style={{
              left: 0,
              top: 0,
              width: `${caretPosition.width}px`,
              height: `${caretPosition.height}px`,
              transform: `translate3d(${caretPosition.x}px, ${caretPosition.y}px, 0)`,
            }}
          />
        )}
      </div>

      {settingsOpen && createPortal((
        <div
          className="settings-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSettingsOpen(false)
          }}
        >
          <section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" onKeyDown={(event) => event.key === 'Escape' && setSettingsOpen(false)}>
            <header className="settings-header">
              <div><p>PERSONALIZE</p><h2 id="settings-title">Settings</h2></div>
              <button type="button" className="settings-close" onClick={() => setSettingsOpen(false)} aria-label="Close settings">×</button>
            </header>

            <section className="settings-section" aria-labelledby="palette-title">
              <div className="settings-section-heading"><h3 id="palette-title">Color palette</h3><span>Choose a hue and tone</span></div>
              <div className="palette-list">
                {paletteOptions.map((palette) => (
                  <div className="palette-row" key={palette.key}>
                    <span className="palette-name">{palette.name}</span>
                    <div className="palette-tones">
                      {palette.tones.map((tone) => {
                        const selected = settings.palette === palette.key && settings.tone === tone.key
                        return (
                          <button
                            key={tone.key}
                            type="button"
                            className={`palette-choice ${selected ? 'is-selected' : ''}`}
                            aria-pressed={selected}
                            aria-label={`${tone.label} ${palette.name}`}
                            onClick={() => onSettingsChange({ ...settings, palette: palette.key, tone: tone.key })}
                          >
                            <span className="palette-swatch" style={{ '--swatch-color': tone.color }} />
                            <span>{tone.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="settings-section" aria-labelledby="caret-title">
              <div className="settings-section-heading"><h3 id="caret-title">Active character</h3><span>Choose your caret style</span></div>
              <div className="caret-options" role="group" aria-labelledby="caret-title">
                {caretStyles.map((style) => (
                  <button
                    key={style.key}
                    type="button"
                    className={`caret-option ${settings.caretStyle === style.key ? 'is-selected' : ''}`}
                    aria-pressed={settings.caretStyle === style.key}
                    onClick={() => onSettingsChange({ ...settings, caretStyle: style.key })}
                  >
                    <span className={`caret-preview caret-${style.key}`} aria-hidden="true">A</span>
                    <span>{style.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <label className="contrast-setting">
              <span><strong>High contrast</strong><small>Increase separation between text and surfaces</small></span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(event) => onSettingsChange({ ...settings, highContrast: event.target.checked })}
              />
              <span className="contrast-switch" aria-hidden="true" />
            </label>

            <label className="contrast-setting smooth-caret-toggle">
              <span><strong>Smooth caret</strong><small>Glide between characters while typing</small></span>
              <input
                type="checkbox"
                checked={settings.smoothCaret}
                onChange={(event) => onSettingsChange({ ...settings, smoothCaret: event.target.checked })}
              />
              <span className="contrast-switch" aria-hidden="true" />
            </label>

            {settings.smoothCaret && (
              <section className="settings-section caret-motion-settings" aria-labelledby="caret-motion-title">
                <div className="settings-section-heading"><h3 id="caret-motion-title">Motion rate</h3><span>Higher rates update more often</span></div>
                <div className="fps-options" role="group" aria-labelledby="caret-motion-title">
                  {caretFrameRates.map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      className={`fps-option ${settings.caretFps === fps ? 'is-selected' : ''}`}
                      aria-pressed={settings.caretFps === fps}
                      onClick={() => onSettingsChange({ ...settings, caretFps: fps })}
                    >
                      {fps} FPS
                    </button>
                  ))}
                </div>
                <CaretMotionPreview fps={settings.caretFps} style={settings.caretStyle} />
              </section>
            )}

            <section className="settings-section" aria-labelledby="keyboard-layout-title">
              <div className="settings-section-heading"><h3 id="keyboard-layout-title">Keyboard layout</h3><span>Change the on-screen board</span></div>
              <div className="keyboard-layout-options" role="group" aria-labelledby="keyboard-layout-title">
                {keyboardLayouts.map((layout) => (
                  <button
                    key={layout.key}
                    type="button"
                    className={`keyboard-layout-choice ${settings.keyboardLayout === layout.key ? 'is-selected' : ''}`}
                    aria-pressed={settings.keyboardLayout === layout.key}
                    onClick={() => onSettingsChange({ ...settings, keyboardLayout: layout.key })}
                  >
                    <span className={`keyboard-layout-glyph layout-glyph-${layout.key}`} aria-hidden="true"><i /><i /><i /></span>
                    <span className="keyboard-layout-copy"><strong>{layout.label}</strong><small>{layout.detail}</small></span>
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-section" aria-labelledby="word-difficulty-title">
              <div className="settings-section-heading"><h3 id="word-difficulty-title">Word test difficulty</h3><span>Start easy, then raise the challenge</span></div>
              <div className="word-difficulty-options" role="group" aria-labelledby="word-difficulty-title">
                {wordDifficultyOptions.map((difficulty) => (
                  <button
                    key={difficulty.key}
                    type="button"
                    className={`word-difficulty-choice ${settings.wordDifficulty === difficulty.key ? 'is-selected' : ''}`}
                    aria-pressed={settings.wordDifficulty === difficulty.key}
                    onClick={() => onSettingsChange({ ...settings, wordDifficulty: difficulty.key })}
                  >
                    <strong>{difficulty.label}</strong>
                    <small>{difficulty.detail}</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-section progress-section" aria-labelledby="progress-title">
              <div className="settings-section-heading"><h3 id="progress-title">Progress data</h3><span>History, personal bests, and saved results</span></div>
              <button type="button" className="clear-progress-button" onClick={() => setClearConfirmOpen(true)}>Clear all progress</button>
            </section>

            <section className="settings-section" aria-labelledby="font-family-title">
              <div className="settings-section-heading"><h3 id="font-family-title">Website font</h3><span>Choose your interface style</span></div>
              <div className="font-picker-grid" role="group" aria-labelledby="font-family-title">
                {fontOptions.map((font) => (
                  <button
                    key={font.value}
                    type="button"
                    className={`font-picker-item ${settings.fontFamily === font.value ? 'is-selected' : ''}`}
                    aria-pressed={settings.fontFamily === font.value}
                    style={{ fontFamily: font.stack }}
                    onClick={() => onSettingsChange({ ...settings, fontFamily: font.value })}
                  >
                    <span>{font.label}</span>
                  </button>
                ))}
              </div>
            </section>

          </section>
          {clearConfirmOpen && (
            <div className="clear-data-backdrop" onClick={(event) => event.target === event.currentTarget && setClearConfirmOpen(false)}>
              <section
                className="clear-data-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="clear-data-title"
                aria-describedby="clear-data-description"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.stopPropagation()
                    setClearConfirmOpen(false)
                  }
                }}
              >
                <h3 id="clear-data-title">Clear all progress?</h3>
                <p id="clear-data-description">This permanently removes your saved history, fastest WPM, accuracy records, and current test progress. Your appearance and test preferences will stay unchanged.</p>
                <div className="clear-data-actions">
                  <button type="button" className="clear-data-cancel" onClick={() => setClearConfirmOpen(false)}>Keep progress</button>
                  <button type="button" className="clear-data-confirm" onClick={() => { onClearProgress(); setClearConfirmOpen(false); setSettingsOpen(false) }}>Clear progress</button>
                </div>
              </section>
            </div>
          )}
        </div>
      ), document.body)}
    </div>
  )
}
