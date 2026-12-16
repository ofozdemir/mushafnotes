import type { SVGProps } from 'react'

export function MosqueDomeMinaretIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M3 20v-6.2c0-2.1 2.3-3.8 4.1-5.7L9 6.2l1.9 1.9C12.7 10 15 11.7 15 13.8V20" />
      <path d="M9 6.2V4.2" />
      <path d="M7 20v-2.8a2 2 0 0 1 4 0V20" />
      <path d="M17.5 20V9l1.5-3.2L20.5 9v11" />
      <path d="M16.7 11.2h4.6" />
      <path d="M2 20h20" />
    </svg>
  )
}
