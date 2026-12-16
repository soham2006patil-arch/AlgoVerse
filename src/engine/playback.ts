import { useEffect, useState } from 'react'
export function usePlayback(end: number, initial = 0) {
  const [index, set] = useState(Math.min(initial, end))
  const [running, play] = useState(false)
  const [speed, rate] = useState(1)
  const delay = 1000 / speed
  useEffect(() => {
    if (!running) return
    if (index >= end) {
      play(false)
      return
    }
    const timer = setTimeout(() => set(index + 1), delay)
    return () => clearTimeout(timer)
  }, [running, index, end, delay])
  function seek(i: number) {
    play(false)
    set(Math.max(0, Math.min(i, end)))
  }
  function toggle() {
    if (index === end) set(0)
    play(!running)
  }
  return { index, end, running, speed, rate, seek, toggle, delay }
}
export type Playback = ReturnType<typeof usePlayback>
