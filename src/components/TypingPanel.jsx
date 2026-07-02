import { useEffect, useMemo, useRef } from 'react'
import { Button } from './Button'

export function TypingPanel({
  sampleText,
  typedValue,
  entries,
  currentIndex,
  started,
  completed,
  elapsedSeconds,
  timerLabel,
  metrics,
  modeLabel,
  onRestart,
  onModeChange,
  testMode,
  goalValue,
  wordOptions,
  timeOptions,
  onTextChange,
  inputRef,
  onViewHistory,
  capsLockOn = false,
}) {
  const viewportRef = useRef(null)
  const maxVisibleLines = 3
  const charsPerLine = 56

  const { visibleDisplayChars, currentLineIndex } = useMemo(() => {
    if (!sampleText) {
      return { visibleDisplayChars: [], currentLineIndex: 0 }
    }

    const safeCurrentIndex = Math.max(0, Math.min(currentIndex, sampleText.length))
    const tokens = sampleText.match(/\S+|\s+/g) ?? []
    const lines = []
    let currentLine = []
    let currentLineLength = 0

    const flushLine = () => {
      if (currentLine.length > 0) {
        lines.push(currentLine)
        currentLine = []
        currentLineLength = 0
      }
    }

    let sampleIndex = 0

    tokens.forEach((token) => {
      const isWhitespace = /^\s+$/.test(token)

      if (isWhitespace) {
        if (currentLine.length === 0) {
          return
        }

        if (currentLineLength + token.length <= charsPerLine) {
          for (const char of token) {
            currentLine.push({ char, globalIndex: sampleIndex })
            sampleIndex += 1
          }
          currentLineLength += token.length
        } else {
          flushLine()
        }
        return
      }

      if (currentLine.length > 0 && currentLineLength + token.length > charsPerLine) {
        flushLine()
      }

      if (currentLine.length === 0 || currentLineLength + token.length <= charsPerLine) {
        for (const char of token) {
          currentLine.push({ char, globalIndex: sampleIndex })
          sampleIndex += 1
        }
        currentLineLength += token.length
      }
    })

    flushLine()

    const startLine = Math.max(0, Math.min(lines.length - 1, Math.max(0, Math.floor(safeCurrentIndex / charsPerLine))))
    const visibleLines = lines.slice(startLine, startLine + maxVisibleLines)

    const displayChars = []
    let currentLineNumber = 0
    let currentLineStartIndex = 0

    visibleLines.forEach((line, lineIndex) => {
      for (const item of line) {
        displayChars.push(item)
      }

      if (lineIndex < visibleLines.length - 1) {
        displayChars.push({ char: '\n', globalIndex: null, isBreak: true })
      }
    })

    const currentLineMap = lines.findIndex((line) => {
      const firstIndex = line[0]?.globalIndex ?? 0
      const lastIndex = line[line.length - 1]?.globalIndex ?? firstIndex
      return safeCurrentIndex <= lastIndex + 1
    })

    return {
      visibleDisplayChars: displayChars,
      currentLineIndex: Math.max(0, currentLineMap === -1 ? lines.length - 1 : currentLineMap),
    }
  }, [sampleText, currentIndex, charsPerLine])

  useEffect(() => {
    const container = viewportRef.current
    if (!container) {
      return
    }

    const lineHeight = 36
    container.scrollTop = Math.max(0, currentLineIndex * lineHeight - 6)
  }, [currentLineIndex])

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-6 shadow-2xl shadow-black/30 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => onModeChange('words', 30)} className={`rounded-full px-3 py-1 text-sm transition ${testMode === 'words' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900/80 text-slate-400'}`}>
                Words
              </button>
              <button type="button" onClick={() => onModeChange('time', timeOptions?.[0] ?? 10)} className={`rounded-full px-3 py-1 text-sm transition ${testMode === 'time' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900/80 text-slate-400'}`}>
                Time
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {(testMode === 'words' ? wordOptions : timeOptions).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onModeChange(testMode, option)}
                  className={`rounded-full border px-3 py-1 text-sm transition ${goalValue === option ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300' : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-white'}`}
                >
                  {option} {testMode === 'words' ? 'words' : 'sec'}
                </button>
              ))}
            </div>
          </div>

            <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
              {timerLabel}
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
              {completed ? 'Complete' : (started ? 'In progress' : 'Ready')}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-sm text-slate-300">
              {modeLabel}
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="p-3 text-sm text-slate-300">
            <p className="text-slate-500">WPM</p>
            <p className="mt-1 text-xl font-semibold text-white">{metrics.wpm}</p>
          </div>
          <div className="p-3 text-sm text-slate-300">
            <p className="text-slate-500">CPM</p>
            <p className="mt-1 text-xl font-semibold text-white">{metrics.cpm}</p>
          </div>
          <div className="p-3 text-sm text-slate-300">
            <p className="text-slate-500">Raw accuracy</p>
            <p className="mt-1 text-xl font-semibold text-white">{metrics.rawAccuracy}%</p>
          </div>
          <div className="p-3 text-sm text-slate-300">
            <p className="text-slate-500">Consistency</p>
            <p className="mt-1 text-xl font-semibold text-white">{metrics.consistency}%</p>
          </div>
        </div>

        {capsLockOn && (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            <span className="font-semibold">Caps Lock is on</span>
            <span className="text-amber-200/80">Turn it off to avoid accidental capital letters.</span>
          </div>
        )}

        <div className="mt-6">
          <div
            ref={viewportRef}
            className="relative flex min-h-[10rem] max-h-[42vh] flex-col overflow-auto rounded-[1.5rem] border border-slate-800 bg-slate-950/80 p-6 shadow-inner shadow-black/20 transition focus-within:border-cyan-400 sm:p-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            onClick={() => inputRef?.current?.focus()}
          >
            <p className="whitespace-pre-wrap break-words text-center text-lg leading-9 text-slate-200 sm:text-xl">
              {visibleDisplayChars.map((item, index) => {
                if (item.isBreak) {
                  return <br key={`break-${index}`} />
                }
                const entry = entries?.[item.globalIndex]
                const typedChar = entry?.typedChar ?? typedValue?.[item.globalIndex]
                let stateClass = 'text-slate-300 opacity-60'

                if (item.globalIndex !== null && entry) {
                  stateClass = entry.status === 'correct' ? 'text-emerald-400 opacity-100' : entry.status === 'wrong' ? 'text-rose-400 opacity-100' : 'text-slate-300 opacity-60'
                } else if (item.globalIndex === currentIndex && !completed) {
                  stateClass = 'text-slate-100 opacity-100'
                }

                // Check if this word has any mistakes
                let wordHasMistake = false
                if (item.char !== ' ' && item.globalIndex !== null) {
                  let wordStart = item.globalIndex
                  while (wordStart > 0 && sampleText[wordStart - 1] !== ' ') {
                    wordStart -= 1
                  }
                  let wordEnd = item.globalIndex
                  while (wordEnd < sampleText.length && sampleText[wordEnd] !== ' ') {
                    wordEnd += 1
                  }
                  for (let i = wordStart; i < wordEnd; i++) {
                    if (entries?.[i]?.status === 'wrong') {
                      wordHasMistake = true
                      break
                    }
                  }
                }

                const isActive = item.globalIndex === currentIndex && !completed

                // Calculate underline style - only apply to non-space characters
                let underlineStyle = {}
                if (item.char !== ' ') {
                  if (isActive) {
                    underlineStyle = {
                      textDecorationLine: 'underline',
                      textDecorationColor: 'rgb(34, 211, 238)',
                      textUnderlineOffset: '2px',
                    }
                  } else if (wordHasMistake) {
                    underlineStyle = {
                      textDecorationLine: 'underline',
                      textDecorationColor: 'rgba(244, 63, 94, 0.6)',
                      textUnderlineOffset: '2px',
                    }
                  }
                }

                return (
                  <span key={`${item.char}-${index}`} className="inline-flex flex-col items-center px-[1px]">
                    <span 
                      className={`typing-char ${entry?.status === 'wrong' ? 'wrong' : ''} ${stateClass}`}
                      style={underlineStyle}
                    >
                      {item.char}
                    </span>
                    {/* show the wrong typed character below the sample char when present */}
                    {entry?.status === 'wrong' && typedChar ? (
                      <span className="mt-1 text-[10px] leading-[10px] text-rose-400 animate-pulse">{typedChar}</span>
                    ) : (
                      <span className="mt-1 text-[10px] leading-[10px] text-transparent">&nbsp;</span>
                    )}
                  </span>
                )
              })}
            </p>
            <textarea
              ref={inputRef}
              id="typing-input"
              value={typedValue}
              onChange={onTextChange}
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder=""
              className="absolute inset-0 h-full w-full resize-none overflow-hidden border-none bg-transparent p-5 text-transparent caret-transparent outline-none select-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            onClick={onViewHistory}
            variant="secondary"
            className="px-4 py-2 text-sm font-semibold"
          >
            History
          </Button>
          <Button
            type="button"
            onClick={onRestart}
            title="Quick restart: press Tab"
            variant="primary"
            className="px-4 py-2 text-sm font-semibold"
          >
            Restart test
          </Button>
        </div>
      </div>
    </div>
  )
}
