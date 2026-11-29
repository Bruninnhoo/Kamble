'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authApi, saveSession } from '@/lib/api'
import Logo from '@/components/Logo'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const data = await authApi.login(email, password)
      saveSession(data)

      if (data.user.role === 'TEACHER') {
        router.push('/dashboard/teacher')
      } else {
        router.push('/dashboard/student')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Credenciais inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel (decorativo) ─── */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-brand-600">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full" />
          <div className="absolute -bottom-32 -left-16 w-[28rem] h-[28rem] bg-white/10 rounded-full" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Logo tone="light" />

          <div className="max-w-md">
            <p className="text-3xl font-extrabold text-white leading-snug">
              Vídeo, chat, livro e lousa na mesma sala de aula.
            </p>
            <p className="mt-4 text-brand-100">
              Entre para acompanhar suas turmas e participar das aulas ao vivo.
            </p>
          </div>
        </div>
      </div>

      {/* ── Right Panel (formulário) ─── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-2">Bem-vindo de volta</h1>
            <p className="text-slate-600">Entre na sua conta para continuar.</p>
          </div>

          <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="label">
                E-mail
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Senha
                </label>
                <Link
                  href="/auth/forgot-password"
                  id="forgot-password-link"
                  className="text-sm text-brand-600 hover:text-brand-700 transition-colors"
                >
                  Esqueceu a senha?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
              />
            </div>

            {/* Mensagem de erro */}
            {error && (
              <div
                id="login-error"
                role="alert"
                className="alert-error flex items-center gap-2"
              >
                <span aria-hidden>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full py-3.5 text-base"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Não tem uma conta?{' '}
            <Link
              href="/auth/register"
              id="go-to-register-link"
              className="text-brand-600 hover:text-brand-700 font-medium transition-colors"
            >
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
