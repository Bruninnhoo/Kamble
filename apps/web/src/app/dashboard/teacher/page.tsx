'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { clearSession, classesApi, ClassData } from '@/lib/api'
import { useStored } from '@/lib/useStored'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function TeacherDashboard() {
  const router = useRouter()
  const storedName = useStored('kamble_user_name')
  const storedRole = useStored('kamble_user_role')
  const userName = storedName ?? ''
  const [classes, setClasses] = useState<ClassData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (storedName === undefined) return
    if (!storedName || storedRole !== 'TEACHER') {
      router.replace('/auth/login')
      return
    }

    classesApi.myClasses()
      .then(setClasses)
      .catch(() => setClasses([]))
      .finally(() => setLoading(false))
  }, [router, storedName, storedRole])

  function handleLogout() {
    clearSession()
    router.push('/auth/login')
  }

  const firstName = userName.split(' ')[0]
  const initial = userName.charAt(0).toUpperCase()

  const totalStudents = classes.reduce((acc, c) => acc + (c.studentsCount ?? 0), 0)
  const activeClasses = classes.filter((c) => c.status === 'ACTIVE').length

  const stats = [
    { label: 'Turmas ativas', value: String(activeClasses), icon: '📚' },
    { label: 'Alunos', value: String(totalStudents), icon: '🎓' },
    { label: 'Total de turmas', value: String(classes.length), icon: '🏫' },
  ]

  return (
    <div className="min-h-screen bg-mist">
      {/* ── Sidebar ──────────────────────────────────────── */}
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
            { href: '/dashboard/teacher', label: 'Início', icon: '🏠', active: true },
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${item.active
                ? 'bg-brand-50 text-brand-600 font-medium'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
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
          <button
            onClick={handleLogout}
            id="sidebar-logout-btn"
            className="mt-2 flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all w-full"
          >
            <span>🚪</span> Sair
          </button>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────── */}
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">
              {firstName ? `${getGreeting()}, ${firstName}! 👨‍🏫` : ''}
            </h1>
            <p className="text-slate-500 text-sm">
              {loading ? 'Carregando...' : `Você tem ${activeClasses} turma${activeClasses !== 1 ? 's' : ''} ativa${activeClasses !== 1 ? 's' : ''}.`}
            </p>
          </div>
          <Link
            href="/dashboard/teacher/classes/new"
            id="create-class-btn"
            className="btn-soft"
          >
            + Nova turma
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="card rounded-2xl p-5">
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-extrabold text-brand-600">
                {loading ? '—' : stat.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Classes list */}
        <div className="card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold">Minhas turmas</h2>
            <Link href="/dashboard/teacher/classes" id="view-all-classes-link" className="text-xs text-brand-600 hover:text-brand-700 transition-colors">
              Ver todas →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : classes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="text-4xl mb-3">📚</div>
              <p className="text-slate-600 font-medium mb-1">Nenhuma turma criada ainda</p>
              <p className="text-slate-500 text-sm mb-4">Crie sua primeira turma para começar a ensinar.</p>
              <Link
                href="/dashboard/teacher/classes/new"
                className="btn-soft"
              >
                + Criar primeira turma
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {classes.slice(0, 5).map((cls) => (
                <div key={cls.id} className="p-4 rounded-xl bg-slate-50 hover:bg-brand-50 transition-colors group">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-xs shrink-0">
                        {cls.level}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-900">{cls.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {cls.studentsCount ?? 0}/{cls.maxStudents} alunos · {cls.status === 'ACTIVE' ? 'Ativa' : cls.status === 'FULL' ? 'Lotada' : 'Inativa'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Link
                        href={`/dashboard/teacher/classes/${cls.id}/sessions`}
                        id={`sessions-class-${cls.id}-btn`}
                        className="text-xs text-brand-600 hover:text-brand-700 px-3 py-1.5 rounded-lg hover:bg-brand-50 transition-all duration-200 font-medium"
                      >
                        Sessões
                      </Link>
                      <Link
                        href={`/classes/${cls.id}`}
                        id={`manage-class-${cls.id}-btn`}
                        className="text-xs text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-all duration-200"
                      >
                        Gerenciar
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
