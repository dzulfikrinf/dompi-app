import React from 'react'

type DompiMascotProps = {
  width?: number
  height?: number
  className?: string
}

export function DompiMascot({
  width = 34,
  height = 31,
  className = '',
}: DompiMascotProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 110"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="16" r="12" fill="#F2B544" />
      <rect x="8" y="22" width="104" height="80" rx="26" fill="#19A98A" />
      <rect x="8" y="22" width="104" height="38" rx="26" fill="#0E7C66" />
      <circle cx="60" cy="60" r="9" fill="#34D3A5" />
      <circle cx="42" cy="80" r="9" fill="#ffffff" />
      <circle cx="78" cy="80" r="9" fill="#ffffff" />
      <circle cx="43" cy="81" r="4.5" fill="#0F1B2D" />
      <circle cx="79" cy="81" r="4.5" fill="#0F1B2D" />
    </svg>
  )
}
