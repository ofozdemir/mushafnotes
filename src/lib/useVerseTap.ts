import {
  useCallback,
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'

const LONG_PRESS_MS = 500
const MOVE_TOLERANCE = 12

const isInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(target.closest('button, a, input, select, textarea, [data-verse-action-ignore]'))

export function useVerseTap(onOpen?: () => void) {
  const timerRef = useRef<number | undefined>(undefined)
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const longPressRef = useRef(false)
  const movedRef = useRef(false)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const open = useCallback(() => {
    if (onOpen) onOpen()
  }, [onOpen])

  const onTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      if (!onOpen || isInteractiveTarget(event.target)) return
      const touch = event.touches[0]
      if (event.touches.length !== 1 || !touch) return
      longPressRef.current = false
      movedRef.current = false
      startRef.current = { x: touch.clientX, y: touch.clientY }
      clearTimer()
      timerRef.current = window.setTimeout(() => {
        longPressRef.current = true
        startRef.current = null
        open()
      }, LONG_PRESS_MS)
    },
    [clearTimer, onOpen, open],
  )

  const onTouchMove = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      const start = startRef.current
      const touch = event.touches[0]
      if (!start || !touch) return
      if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > MOVE_TOLERANCE) {
        movedRef.current = true
        startRef.current = null
        clearTimer()
      }
    },
    [clearTimer],
  )

  const onTouchEnd = useCallback(() => {
    startRef.current = null
    clearTimer()
  }, [clearTimer])

  const onClick = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      if (!onOpen || isInteractiveTarget(event.target)) return
      if (longPressRef.current || movedRef.current) {
        longPressRef.current = false
        movedRef.current = false
        return
      }
      const selected = typeof window !== 'undefined' ? window.getSelection()?.toString() : ''
      if (selected) return
      open()
    },
    [onOpen, open],
  )

  const onContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      if (!onOpen || isInteractiveTarget(event.target)) return
      event.preventDefault()
      clearTimer()
      startRef.current = null
      open()
    },
    [clearTimer, onOpen, open],
  )

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onTouchCancel: onTouchEnd,
    onClick,
    onContextMenu,
  }
}
