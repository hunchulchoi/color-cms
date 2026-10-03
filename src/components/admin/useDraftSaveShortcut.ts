'use client'

import { useEffect, useRef } from 'react'

export function useDraftSaveShortcut(
  target: Document | null | undefined,
  save: () => void,
) {
  const latestSave = useRef(save)
  useEffect(() => {
    latestSave.current = save
  }, [save])
  useEffect(() => {
    if (target === null) return
    const document = target || window.document
    const view = document.defaultView!
    let pending: number | undefined
    const listener = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (event.repeat) return
        if (pending !== undefined) view.clearTimeout(pending)
        // Puck rich text batches changes with a 200 ms maximum wait.
        // Read its latest state after that batch, including the last keystroke.
        pending = view.setTimeout(() => latestSave.current(), 250)
      }
    }
    document.addEventListener('keydown', listener, true)
    return () => {
      document.removeEventListener('keydown', listener, true)
      if (pending !== undefined) view.clearTimeout(pending)
    }
  }, [target])
}
