'use client'

import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { classesApi, sessionsApi, ClassData, SessionData } from '@/lib/api'
import { useStored } from '@/lib/useStored'

// ── Helpers ────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function StatusBadge({ status }: { status: SessionData['status'] }) {
  const map = {
    SCHEDULED: { label: 'Agendada', cls: 'bg-amber-50 text-amber-700' },
    LIVE: { label: 'Ao vivo', cls: 'bg-red-50 text-red-600' },
    ENDED: { label: 'Encerrada', cls: 'bg-slate-100 text-slate-500' },
    CANCELLED: { label: 'Cancelada', cls: 'bg-white text-slate-500' },
  }
  const { label, cls } = map[status]
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${cls}`}>
      {status === 'LIVE' && (
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
      )}
      {label}
    </span>
  )
}

// ── Modal de criação ───────────────────────────────────────────────────────

function CreateSessionModal({
  classId,
  onClose,
  onCreated,
}: {
  classId: string
  onClose: () => void
  onCreated: (session: SessionData) => void
}) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!date || !time) {
      setError('Preencha a data e o horário.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const scheduledAt = new Date(`${date}T${time}:00`).toISOString()
      const session = await sessionsApi.create({ classId, scheduledAt })
      onCreated(session)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar sessão.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,31,61,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="card w-full max-w-md p-8 shadow-2xl"
      >
        <h2 className="text-lg font-bold mb-1">Nova sessão</h2>
        <p className="text-sm text-slate-500 mb-6">Agende uma nova aula ao vivo para a turma.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="session-date">
              Data
            </label>
            <input
              id="session-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
              className="input"
            />
          </div>

          <div>
            <label className="label" htmlFor="session-time">
              Horário
            </label>
            <input
              id="session-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="input"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              id="cancel-session-btn"
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="confirm-create-session-btn"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'Agendando...' : 'Agendar sessão'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Session card ───────────────────────────────────────────────────────────

function SessionCard({
  session,
  onEnter,
}: {
  session: SessionData
  onEnter: (id: string) => void
}) {
  const canEnter = session.status === 'SCHEDULED' || session.status === 'LIVE'

  return (
    <div className="p-4 rounded-xl bg-slate-50 hover:bg-brand-50 transition-colors flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        {/* Date block */}
        <div className="shrink-0 w-12 h-12 rounded-xl bg-white flex flex-col items-center justify-center text-center border border-slate-200">
          <span className="text-[10px] text-slate-500 leading-none uppercase">
            {new Date(session.scheduledAt).toLocaleDateString('pt-BR', { month: 'short' })}
          </span>
          <span className="text-base font-bold text-slate-900 leading-none mt-0.5">
            {new Date(session.scheduledAt).getDate()}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-slate-900">
              {formatDate(session.scheduledAt)}
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-sm text-slate-600">{formatTime(session.scheduledAt)}</span>
          </div>
          <div className="mt-1">
            <StatusBadge status={session.status} />
          </div>
        </div>
      </div>

      {canEnter && (
        <button
          id={`enter-session-${session.id}-btn`}
          onClick={() => onEnter(session.id)}
          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
            session.status === 'LIVE'
              ? 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'
              : 'bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white'
          }`}
        >
          {session.status === 'LIVE' ? '🔴 Entrar ao vivo' : '▶ Entrar'}
        </button>
      )}
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function ClassSessionsPage() {
  const params = useParams()
  const router = useRouter()
  const classId = params.classId as string

  const [cls, setCls] = useState<ClassData | null>(null)
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const storedName = useStored('kamble_user_name')
  const storedRole = useStored('kamble_user_role')
  const userName = storedName ?? ''

  useEffect(() => {
    if (storedName === undefined) return
    if (!storedName || storedRole !== 'TEACHER') {
      router.replace('/auth/login')
      return
    }

    Promise.all([
      classesApi.findById(classId),
      sessionsApi.byClass(classId),
    ])
      .then(([classData, sessionList]) => {
        setCls(classData)
        setSessions(sessionList)
      })
      .catch(() => router.replace('/dashboard/teacher'))
      .finally(() => setLoading(false))
  }, [classId, router, storedName, storedRole])

  function handleSessionCreated(newSession: SessionData) {
    setSessions((prev) =>
      [...prev, newSession].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
      ),
    )
    setShowModal(false)
  }

  function handleEnter(sessionId: string) {
    router.push(`/session/${sessionId}`)
  }

  const initial = userName.charAt(0).toUpperCase()

  const upcoming = sessions.filter((s) => s.status === 'SCHEDULED' || s.status === 'LIVE')
  const past = sessions.filter((s) => s.status === 'ENDED' || s.status === 'CANCELLED')

  return (
    <div className="min-h-screen bg-mist">
      {/* ── Sidebar ──────────────────────────────────────────── */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col z-40">
        <div className="p-6 border-b border-slate-200">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
              K
            </div>
            <span className="font-semibold text-lg">Kamble</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: '/dashboard/teacher', label: 'Início', icon: '🏠' },
            { href: '/dashboard/teacher/classes', label: 'Minhas Turmas', icon: '📚' },
            { href: '/dashboard/teacher/students', label: 'Alunos', icon: '🎓' },
            { href: '/dashboard/teacher/assignments', label: 'Tarefas', icon: '📝' },
            { href: '/dashboard/teacher/materials', label: 'Materiais', icon: '📂' },
            { href: '/dashboard/teacher/earnings', label: 'Ganhos', icon: '💰' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs">
              {initial || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-900 truncate">{userName || '—'}</div>
              <div className="text-xs text-slate-500">Professor</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main ─────────────────────────────────────────────── */}
      <main className="ml-64 p-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link href="/dashboard/teacher" className="hover:text-slate-700 transition-colors">
            Dashboard
          </Link>
          <span>›</span>
          <span className="text-slate-600">
            {loading ? '...' : cls?.name ?? 'Turma'}
          </span>
          <span>›</span>
          <span className="text-slate-700">Sessões</span>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              {loading ? (
                <span className="inline-block h-8 w-48 rounded-lg bg-slate-100 animate-pulse" />
              ) : (
                `${cls?.name} — Sessões`
              )}
            </h1>
            <p className="text-slate-500 text-sm">
              {loading
                ? 'Carregando...'
                : `${upcoming.length} sessão${upcoming.length !== 1 ? 'ões' : ''} agendada${upcoming.length !== 1 ? 's' : ''} · Nível ${cls?.level}`}
            </p>
          </div>

          <button
            id="open-create-session-btn"
            onClick={() => setShowModal(true)}
            disabled={loading}
            className="shrink-0 btn-soft disabled:opacity-50"
          >
            + Nova sessão
          </button>
        </div>

        {/* Sessions list */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Upcoming */}
            <div className="card rounded-2xl p-6">
              <h2 className="font-semibold text-sm text-slate-600 uppercase tracking-wide mb-4">
                Próximas & ao vivo
              </h2>
              {upcoming.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="text-3xl mb-3">📅</div>
                  <p className="text-slate-600 font-medium mb-1">Nenhuma sessão agendada</p>
                  <p className="text-slate-500 text-sm mb-4">
                    Crie uma sessão para os alunos poderem entrar.
                  </p>
                  <button
                    id="empty-create-session-btn"
                    onClick={() => setShowModal(true)}
                    className="btn-soft"
                  >
                    + Criar primeira sessão
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.map((s) => (
                    <SessionCard key={s.id} session={s} onEnter={handleEnter} />
                  ))}
                </div>
              )}
            </div>

            {/* Past */}
            {past.length > 0 && (
              <div className="card rounded-2xl p-6">
                <h2 className="font-semibold text-sm text-slate-600 uppercase tracking-wide mb-4">
                  Histórico
                </h2>
                <div className="space-y-3">
                  {past.map((s) => (
                    <SessionCard key={s.id} session={s} onEnter={handleEnter} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Modal ────────────────────────────────────────────── */}
      {showModal && (
        <CreateSessionModal
          classId={classId}
          onClose={() => setShowModal(false)}
          onCreated={handleSessionCreated}
        />
      )}
    </div>
  )
}
