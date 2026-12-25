import { createContext, use } from 'react'

export interface AdvisorPanel {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

export const AdvisorContext = createContext<AdvisorPanel | null>(null)

/** Opens and closes the advisor panel from anywhere in the store. */
export function useAdvisor(): AdvisorPanel {
  const panel = use(AdvisorContext)
  if (!panel) throw new Error('useAdvisor must be used inside <StoreLayout>')
  return panel
}
