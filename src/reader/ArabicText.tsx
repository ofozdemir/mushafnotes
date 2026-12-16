import { Fragment } from 'react'
import { splitArabicText } from '../lib/arabic'

const HIGHLIGHT_CLASS = 'text-red-700 dark:text-red-400'

interface ArabicTextProps {
  text: string
  colorize?: boolean
}

/**
 * Renders Arabic text with optional Lafzatullah/Rabb whole-word coloring and
 * standalone waqf mark coloring. Only whole whitespace-separated segments are
 * ever wrapped in spans, so letter joining (shaping) is never broken.
 */
export function ArabicText({ text, colorize = true }: ArabicTextProps) {
  if (!colorize) return <>{text}</>

  const segments = splitArabicText(text)
  const needsMarkup = segments.some(
    (segment) => segment.kind === 'waqf' || (segment.kind === 'word' && segment.lafzatullah),
  )
  if (!needsMarkup) return <>{text}</>

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.kind === 'space') return <Fragment key={index}>{segment.text}</Fragment>
        if (segment.kind === 'waqf' || segment.lafzatullah) {
          return (
            <span key={index} className={HIGHLIGHT_CLASS}>
              {segment.text}
            </span>
          )
        }
        return <Fragment key={index}>{segment.text}</Fragment>
      })}
    </>
  )
}
