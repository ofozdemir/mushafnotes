type QuranBookProps = {
  animated?: boolean
  className?: string
}

export function QuranBook({ animated = false, className }: QuranBookProps) {
  return (
    <svg
      viewBox="0 0 300 250"
      role="img"
      aria-label="Açık Kur'an kitabı"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="qb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5e0a8" />
          <stop offset="0.5" stopColor="#d4ad60" />
          <stop offset="1" stopColor="#a87d35" />
        </linearGradient>
        <linearGradient id="qb-cover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17634d" />
          <stop offset="1" stopColor="#082f24" />
        </linearGradient>
        <linearGradient id="qb-page-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="0.6" stopColor="#fbf3e2" />
          <stop offset="1" stopColor="#ead6b0" />
        </linearGradient>
        <linearGradient id="qb-page-right" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="0.6" stopColor="#fbf3e2" />
          <stop offset="1" stopColor="#ead6b0" />
        </linearGradient>
        <radialGradient id="qb-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e7c880" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#e7c880" stopOpacity="0.16" />
          <stop offset="1" stopColor="#e7c880" stopOpacity="0" />
        </radialGradient>
        <filter id="qb-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="9" stdDeviation="7" floodColor="#0a2e23" floodOpacity="0.25" />
        </filter>
      </defs>

      <circle cx="150" cy="112" r="112" fill="url(#qb-halo)" className={animated ? 'quran-halo' : undefined} />

      <g
        fill="none"
        stroke="url(#qb-gold)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.75"
        className={animated ? 'quran-rays' : undefined}
      >
        <path d="M150 12v20" />
        <path d="M102 22l8 17" />
        <path d="M198 22l-8 17" />
        <path d="M66 46l13 13" />
        <path d="M234 46l-13 13" />
      </g>

      <g fill="url(#qb-gold)" className={animated ? 'quran-sparkles' : undefined}>
        <path d="M56 58l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" />
        <path d="M246 80l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      </g>

      <g filter="url(#qb-shadow)" className={animated ? 'quran-float' : undefined}>
        <path
          d="M150 200 C120 178 76 170 36 184 L36 72 C76 58 120 66 150 90 Z"
          fill="url(#qb-cover)"
          stroke="url(#qb-gold)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M150 200 C180 178 224 170 264 184 L264 72 C224 58 180 66 150 90 Z"
          fill="url(#qb-cover)"
          stroke="url(#qb-gold)"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        <path d="M150 191 C122 171 82 164 46 177 L46 70 C82 58 122 65 150 87 Z" fill="#d8bf8e" />
        <path d="M150 191 C178 171 218 164 254 177 L254 70 C218 58 178 65 150 87 Z" fill="#d2b680" />

        <path
          d="M150 184 C124 165 86 157 52 169 L52 72 C86 60 124 67 150 88 Z"
          fill="url(#qb-page-left)"
          stroke="#c79f51"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M150 184 C176 165 214 157 248 169 L248 72 C214 60 176 67 150 88 Z"
          fill="url(#qb-page-right)"
          stroke="#c79f51"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        <g fill="none" stroke="#8a6a34" strokeWidth="4.2" strokeLinecap="round" opacity="0.6">
          <path className={animated ? 'quran-line quran-line-1' : undefined} d="M68 100 C88 94 114 97 134 109" />
          <path className={animated ? 'quran-line quran-line-2' : undefined} d="M68 120 C88 114 114 117 134 129" />
          <path className={animated ? 'quran-line quran-line-3' : undefined} d="M68 140 C88 134 114 137 134 149" />
          <path className={animated ? 'quran-line quran-line-4' : undefined} d="M74 159 C91 153 112 155 126 164" />
        </g>
        <g fill="none" stroke="#8a6a34" strokeWidth="4.2" strokeLinecap="round" opacity="0.6">
          <path className={animated ? 'quran-line quran-line-1' : undefined} d="M232 100 C212 94 186 97 166 109" />
          <path className={animated ? 'quran-line quran-line-2' : undefined} d="M232 120 C212 114 186 117 166 129" />
          <path className={animated ? 'quran-line quran-line-3' : undefined} d="M232 140 C212 134 186 137 166 149" />
          <path className={animated ? 'quran-line quran-line-4' : undefined} d="M226 159 C209 153 188 155 174 164" />
        </g>

        <path d="M150 88 L150 184" stroke="url(#qb-gold)" strokeWidth="4" strokeLinecap="round" />
        <path d="M150 90 C146 118 146 156 150 184" stroke="#8a6a34" strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
        <path d="M150 207 l6 6 -6 6 -6 -6 z" fill="url(#qb-gold)" />
      </g>
    </svg>
  )
}
