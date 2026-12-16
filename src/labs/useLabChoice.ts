import { useSearchParams } from 'react-router-dom'

// Keep links shareable without saving answers, steps or personal inputs.
export function useLabChoice(slugs: string[], fallback = 0): [number, (index: number) => void] {
  const [params, set] = useSearchParams()
  const selected = slugs.indexOf(params.get('topic') ?? '')
  return [selected < 0 ? fallback : selected, (index) => set({ topic: slugs[index] }, { replace: true })]
}
