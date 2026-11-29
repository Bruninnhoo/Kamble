'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { classesApi, EnglishLevel } from '@/lib/api'

const LEVELS: EnglishLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export default function NewClassPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [level, setLevel] = useState<EnglishLevel>('B1')
  const [maxStudents, setMaxStudents] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const role = localStorage.getItem('kamble_user_role')
    if (role !== 'TEACHER') router.replace('/auth/login')
  }, [router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError('')

    try {
      await classesApi.create({ name: name.trim(), level, maxStudents })
      router.push('/dashboard/teacher')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar turma')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-mist flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Link
            href="/dashboard/teacher"
            className="text-sm text-slate-500 hover:text-slate-800 transition-colors inline-flex items-center gap-1"
          >
            ← Voltar ao dashboard
          </Link>
        </div>

        <div className="card rounded-2xl p-8">
          <div className="mb-6">
            <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 text-xl mb-4">
              📚
            </div>
            <h1 className="text-xl font-bold mb-1">Nova turma</h1>
            <p className="text-slate-500 text-sm">Preencha os dados para criar uma nova turma.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">
                Nome da turma
              </label>
              <input
                id="class-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Inglês B1 — Turma Manhã"
                required
                className="input"
              />
            </div>

            <div>
              <label className="label">
                Nível
              </label>
              <div className="grid grid-cols-6 gap-2">
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    id={`level-${l}-btn`}
                    onClick={() => setLevel(l)}
                    className={`py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      level === l
                        ? 'bg-brand-600 text-white border border-brand-600'
                        : 'bg-white text-slate-500 border border-slate-200 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">
                Máximo de alunos: <span className="text-brand-600">{maxStudents}</span>
              </label>
              <input
                id="max-students-input"
                type="range"
                min={1}
                max={30}
                value={maxStudents}
                onChange={(e) => setMaxStudents(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>1</span>
                <span>30</span>
              </div>
            </div>

            {error && (
              <div className="alert-error">
                {error}
              </div>
            )}

            <button
              id="create-class-submit-btn"
              type="submit"
              disabled={loading || !name.trim()}
              className="btn-primary w-full py-3"
            >
              {loading ? 'Criando...' : 'Criar turma'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
