'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import Logo from './Logo'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-slate-200/80 bg-white/90 shadow-sm shadow-brand-900/5 backdrop-blur'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
        <Logo />

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="#features" className="transition-colors hover:text-brand-700">
            O que tem na sala
          </Link>
          <Link href="#for-whom" className="transition-colors hover:text-brand-700">
            Para quem é
          </Link>
          <Link href="#how-it-works" className="transition-colors hover:text-brand-700">
            Como funciona
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/auth/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-brand-700"
          >
            Entrar
          </Link>
          <Link href="/auth/register" className="btn-primary">
            Criar conta
          </Link>
        </div>
      </div>
    </nav>
  )
}
