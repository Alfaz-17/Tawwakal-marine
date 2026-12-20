import React from 'react'
import Image from 'next/image'

interface LogoProps {
  className?: string
  variant?: 'light' | 'dark' | 'white'
  size?: 'sm' | 'md' | 'lg'
  priority?: boolean
}

export function Logo({ className = "", variant = 'dark', size = 'md', priority = true }: LogoProps) {
  const isWhite = variant === 'white'

  const sizeHeights = {
    sm: 'h-7 sm:h-9 max-w-[140px] sm:max-w-none',
    md: 'h-8 sm:h-11 max-w-[155px] sm:max-w-none',
    lg: 'h-11 sm:h-14 max-w-[190px] sm:max-w-none',
  }[size]

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-lg transition-all duration-200 ${
          isWhite
            ? 'bg-white px-2.5 py-1.5 shadow-xs border border-white/20'
            : ''
        }`}
      >
        <Image
          src="/logo.webp"
          alt="Tawwakal Marine & Automation"
          width={244}
          height={69}
          priority={priority}
          className={`${sizeHeights} w-auto object-contain`}
        />
      </div>
    </div>
  )
}
