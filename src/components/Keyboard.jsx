import { useLayoutEffect, useRef, useState } from 'react'

const compactRows = [
  ['escape', '`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'backspace'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['capslock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
  ['shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift'],
  ['control', 'meta', 'alt', 'space', 'alt', 'meta', 'menu', 'control'],
]

const splitRows = [
  ['escape', '`', '1', '2', '3', '4', '5', 'gap', '6', '7', '8', '9', '0', '-', '=', 'backspace'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'gap', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['capslock', 'a', 's', 'd', 'f', 'g', 'gap', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
  ['shift', 'z', 'x', 'c', 'v', 'gap', 'b', 'n', 'm', ',', '.', '/', 'shift'],
  ['control', 'meta', 'alt', 'space', 'alt', 'meta', 'control'],
]

const fullRows = [
  ['escape', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'printscreen', 'scrolllock', 'pause'],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'backspace', 'insert', 'home', 'pageup', 'numlock', 'num/', 'num*', 'num-'],
  ['tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\', 'delete', 'end', 'pagedown', 'num7', 'num8', 'num9', 'num+'],
  ['capslock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter', 'num4', 'num5', 'num6'],
  ['shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift', 'up', 'num1', 'num2', 'num3', 'numenter'],
  ['control', 'meta', 'alt', 'space', 'alt', 'meta', 'menu', 'control', 'left', 'down', 'right', 'num0', 'num.'],
]

const widths = {
  backspace: 68, tab: 52, capslock: 62, enter: 62, shift: 78, control: 48, meta: 42, alt: 42,
  space: 168, escape: 38, insert: 42, delete: 42, home: 42, end: 42, pageup: 42, pagedown: 42,
  printscreen: 46, scrolllock: 42, pause: 38, numlock: 38, 'num/': 36, 'num*': 36, 'num-': 36,
  'num+': 36, numenter: 36, 'num.': 36, menu: 38, up: 36, down: 36, left: 36, right: 36,
}

const labels = {
  escape: 'esc', backspace: 'delete', tab: 'tab', capslock: 'caps', enter: 'enter', shift: 'shift',
  control: 'ctrl', meta: 'win', alt: 'alt', space: '', menu: 'menu', printscreen: 'prtsc',
  scrolllock: 'scroll', pageup: 'pg up', pagedown: 'pg dn', numlock: 'num',
  'num/': '/', 'num*': '*', 'num-': '-', 'num+': '+', numenter: 'enter', 'num.': '.',
  num0: '0', num1: '1', num2: '2', num3: '3', num4: '4', num5: '5', num6: '6', num7: '7', num8: '8', num9: '9',
  up: '^', down: 'v', left: '<', right: '>', f1: 'F1', f2: 'F2', f3: 'F3', f4: 'F4', f5: 'F5', f6: 'F6',
  f7: 'F7', f8: 'F8', f9: 'F9', f10: 'F10', f11: 'F11', f12: 'F12',
}

const shiftedCharacters = {
  '`': '~', '1': '!', '2': '@', '3': '#', '4': '$', '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')',
  '-': '_', '=': '+', '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?',
}

function rowsForLayout(layout) {
  if (layout === '100') return fullRows
  if (layout === 'split' || layout === 'ergo') return splitRows
  return compactRows
}

export function Keyboard({ activeKeys = [], layout = '60', onVirtualKeyPress = () => {} }) {
  const keyboardRef = useRef(null)
  const [keyboardScaleX, setKeyboardScaleX] = useState(1)
  const [shiftActive, setShiftActive] = useState(false)
  const [capsLockActive, setCapsLockActive] = useState(false)
  const rows = rowsForLayout(layout)

  useLayoutEffect(() => {
    const keyboard = keyboardRef.current
    if (!keyboard) return undefined

    const updateScale = () => {
      const rowWidths = [...keyboard.querySelectorAll('.keyboard-row')].map((row) => row.scrollWidth)
      const widestRow = Math.max(0, ...rowWidths)
      const nextScale = widestRow > 0 ? Math.min(1, keyboard.clientWidth / widestRow) : 1
      setKeyboardScaleX((currentScale) => Math.abs(currentScale - nextScale) < .005 ? currentScale : nextScale)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(keyboard)
    return () => observer.disconnect()
  }, [layout])

  const handleKeyPress = (key) => {
    if (key === 'shift') {
      setShiftActive((active) => !active)
      return
    }
    if (key === 'capslock') {
      setCapsLockActive((active) => !active)
      return
    }
    if (key === 'backspace') {
      onVirtualKeyPress('Backspace')
      return
    }

    let character = key === 'space' ? ' ' : /^num\d$/.test(key) ? key.slice(-1) : key
    if (character.length !== 1) return
    if (/[a-z]/i.test(character)) {
      character = shiftActive !== capsLockActive ? character.toUpperCase() : character.toLowerCase()
    } else if (shiftActive && shiftedCharacters[character]) {
      character = shiftedCharacters[character]
    }

    onVirtualKeyPress(character)
    if (shiftActive) setShiftActive(false)
  }

  return (
    <div ref={keyboardRef} className={`keyboard-display keyboard-layout-${layout} mt-6 overflow-x-auto p-4 sm:p-6`} style={{ '--keyboard-scale-x': keyboardScaleX }} aria-label={`${layout} percent visual keyboard`}>
      <div className="keyboard-rows">
        {rows.map((row, rowIndex) => (
          <div key={`${layout}-${rowIndex}`} className={`keyboard-row keyboard-row-${rowIndex}`}>
            {row.map((key, keyIndex) => {
              if (key === 'gap') return <span key={`gap-${keyIndex}`} className="keyboard-split-gap" aria-hidden="true" />
              const activeKey = key.startsWith('num') && /^num[0-9]$/.test(key) ? key.slice(-1) : key
              const isActive = activeKeys.includes(activeKey) || (key === 'shift' && shiftActive) || (key === 'capslock' && capsLockActive)
              const label = labels[key] ?? key
              const width = widths[key] ?? (key.startsWith('f') && /^f\d+$/.test(key) ? 32 : key.startsWith('num') ? 36 : 40)
              const isFunction = key.startsWith('f') && /^f\d+$/.test(key)
              const ariaLabel = key === 'space' ? 'Space' : key === 'backspace' ? 'Backspace' : key === 'capslock' ? 'Caps Lock' : label || key

              return (
                <button
                  type="button"
                  key={`${rowIndex}-${keyIndex}-${key}`}
                  data-key={key}
                  aria-label={ariaLabel}
                  aria-pressed={key === 'shift' ? shiftActive : key === 'capslock' ? capsLockActive : undefined}
                  onClick={() => handleKeyPress(key)}
                  className={`keyboard-key ${widths[key] ? 'is-wide' : ''} ${isFunction ? 'is-function' : ''} ${isActive ? 'is-active' : ''}`}
                  style={{ flexBasis: `${width}px`, width: `${width}px` }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
