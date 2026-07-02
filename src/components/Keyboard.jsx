const rows = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
]

export function Keyboard({ activeKeys }) {
  return (
    <div className="mt-6 overflow-x-auto p-4 sm:p-6">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-2">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex flex-wrap justify-center gap-2">
            {row.map((key) => {
              const isActive = (activeKeys || []).includes(key.toLowerCase())
              return (
                <div
                  key={key}
                  className={`flex h-11 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'border-cyan-400 bg-cyan-500 text-slate-950 shadow-[0_0_0_2px_rgba(34,211,238,0.2)]'
                      : 'border-slate-700 bg-slate-950/80 text-slate-200'
                  }`}
                >
                  {key}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
