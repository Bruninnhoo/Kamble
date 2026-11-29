'use client'

import { useState, FormEvent, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { authApi, saveSession } from '@/lib/api'
import Logo from '@/components/Logo'

const roles = [
  { id: 'STUDENT' as const, label: 'Sou aluno', description: 'Quero aprender inglês', icon: '🎓' },
  { id: 'TEACHER' as const, label: 'Sou professor', description: 'Quero dar aulas na plataforma', icon: '👨‍🏫' },
]

// ─── Componente interno que usa useSearchParams ───────────────────────────────
function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Pré-seleciona o papel via ?role=teacher (vindo da landing page)
  const initialRole = searchParams.get('role')?.toUpperCase() === 'TEACHER' ? 'TEACHER' : 'STUDENT'

  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>(initialRole)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }
    if (password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.')
      return
    }

    setLoading(true)

    try {
      const data = await authApi.register(name, email, password, role)
      saveSession(data)

      if (data.user.role === 'TEACHER') {
        router.push('/dashboard/teacher')
      } else {
        router.push('/dashboard/student')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form id="register-form" onSubmit={handleSubmit} className="space-y-5">
      {/* Seletor de papel */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">Você é…</label>
        <div className="grid grid-cols-2 gap-3">
          {roles.map((r) => (
            <label
              key={r.id}
              htmlFor={`role-${r.id}`}
              className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                role === r.id
                  ? 'border-brand-600 bg-brand-50 ring-4 ring-brand-100'
                  : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/50'
              }`}
            >
              <input
                id={`role-${r.id}`}
                type="radio"
                name="role"
                value={r.id}
                checked={role === r.id}
                onChange={() => setRole(r.id)}
                className="sr-only"
              />
              <span className="text-2xl">{r.icon}</span>
              <div className="text-center">
                <div className="text-sm font-medium text-slate-900">{r.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{r.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="name" className="label">
          Nome completo
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="João Silva"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
        />
      </div>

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
        <label htmlFor="password" className="label">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Mínimo 8 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label">
          Confirmar senha
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Repita a senha"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="input"
        />
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div
          id="register-error"
          role="alert"
          className="alert-error flex items-center gap-2"
        >
          <span aria-hidden>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <button
        id="register-submit-btn"
        type="submit"
        disabled={loading}
        className="btn-primary w-full py-3.5 text-base"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Criando conta...
          </>
        ) : (
          'Criar conta'
        )}
      </button>

      <p className="text-xs text-slate-500 text-center">
        Ao criar sua conta, você concorda com os{' '}
        <Link href="/terms" className="text-slate-600 hover:text-brand-700 transition-colors underline">
          Termos de Uso
        </Link>{' '}
        e{' '}
        <Link href="/privacy" className="text-slate-600 hover:text-brand-700 transition-colors underline">
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────
export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-mist">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="card p-6 sm:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink mb-2">Crie sua conta</h1>
            <p className="text-slate-600">Leva um minuto. Depois é só entrar na sua turma.</p>
          </div>

          {/* Suspense necessário por causa do useSearchParams */}
          <Suspense fallback={<div className="h-96 animate-pulse bg-slate-100 rounded-2xl" />}>
            <RegisterForm />
          </Suspense>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Já tem uma conta?{' '}
          <Link
            href="/auth/login"
            id="go-to-login-link"
            className="text-brand-600 hover:text-brand-700 font-medium transition-colors"
          >
            Entrar
          </Link>
        </p>
      </div>
    </div>
  )
}
