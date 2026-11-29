import Link from 'next/link'
import Icon, { type IconName } from '@/components/Icon'
import Logo from '@/components/Logo'
import Navbar from '@/components/Navbar'

const features: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'video',
    title: 'Vídeo ao vivo',
    description: 'Professor e alunos se veem e se ouvem em tempo real, direto no navegador.',
  },
  {
    icon: 'book',
    title: 'Livro sincronizado',
    description: 'O professor abre o livro em PDF e troca a página. A turma inteira acompanha.',
  },
  {
    icon: 'pen',
    title: 'Lousa sobre o livro',
    description: 'O professor desenha em cima da página e pode passar a caneta para um aluno.',
  },
  {
    icon: 'screen',
    title: 'Tela compartilhada',
    description: 'Dá para mostrar a tela e o áudio de uma aba, junto com o microfone.',
  },
  {
    icon: 'chat',
    title: 'Chat da turma',
    description: 'Dúvidas e respostas por escrito, sem interromper quem está falando.',
  },
  {
    icon: 'calendar',
    title: 'Aulas agendadas',
    description: 'O professor marca o dia e o horário e abre a sala quando a aula começa.',
  },
]

const audiences = [
  {
    title: 'Para alunos',
    intro: 'Você entra na aula e encontra tudo no mesmo lugar.',
    items: [
      'Assista à aula ao vivo e converse com o professor e a turma',
      'Acompanhe o livro na página em que o professor está',
      'Escreva na lousa quando o professor liberar a caneta',
      'Abra os livros da turma para estudar fora da aula',
    ],
    cta: { label: 'Criar conta de aluno', href: '/auth/register' },
  },
  {
    title: 'Para professores',
    intro: 'Você organiza a turma e conduz a aula sem trocar de janela.',
    items: [
      'Crie turmas e defina o nível, do A1 ao C2',
      'Envie os livros em PDF que a turma vai usar',
      'Agende as aulas e abra a sala no horário',
      'Conduza a aula com vídeo, livro, lousa e tela compartilhada',
    ],
    cta: { label: 'Criar conta de professor', href: '/auth/register?role=teacher' },
  },
]

const steps = [
  { title: 'Crie sua conta', description: 'Escolha se você é aluno ou professor.' },
  {
    title: 'Monte a turma',
    description: 'O professor cria a turma, envia o livro e agenda as aulas.',
  },
  {
    title: 'Entre na sala',
    description: 'No horário da aula, todos se encontram na mesma sala, ao vivo.',
  },
]

/** Illustration of the classroom. Names and messages are examples. */
function ClassroomPreview() {
  const people = [
    { name: 'Professora', initial: 'S', tile: 'bg-brand-100', avatar: 'bg-brand-600 text-white' },
    { name: 'João', initial: 'J', tile: 'bg-amber-50', avatar: 'bg-amber-400 text-amber-950' },
    { name: 'Ana', initial: 'A', tile: 'bg-emerald-50', avatar: 'bg-emerald-500 text-white' },
  ]

  return (
    <div className="relative mx-auto w-full max-w-xl" aria-hidden>
      {/* Soft shapes behind the window */}
      <div className="absolute -top-8 -right-6 h-40 w-40 rounded-full bg-brand-200/60 blur-2xl" />
      <div className="absolute -bottom-10 -left-8 h-48 w-48 rounded-full bg-sky-200/60 blur-2xl" />

      <div className="card relative overflow-hidden rounded-3xl">
        {/* Window bar */}
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <span className="text-xs font-medium text-slate-500">Sala de aula · Inglês B1</span>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Ao vivo
          </span>
        </div>

        <div className="grid grid-cols-5 gap-3 p-4">
          {/* Book page with a pen stroke */}
          <div className="relative col-span-3 rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold tracking-wide text-brand-600 uppercase">Unit 4</p>
            <p className="mt-1 text-sm font-bold text-ink">Past simple</p>
            <div className="mt-3 space-y-2">
              <span className="block h-2 w-full rounded-full bg-slate-100" />
              <span className="block h-2 w-11/12 rounded-full bg-slate-100" />
              <span className="block h-2 w-4/5 rounded-full bg-slate-100" />
            </div>
            <p className="relative mt-4 inline-block text-sm text-slate-700">
              I <span className="font-semibold text-ink">visited</span> London last year.
              <svg
                viewBox="0 0 120 12"
                className="absolute -bottom-2 left-2 h-3 w-20 text-brand-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M2 8c14-6 26 4 40-1s22-5 34 0 26 2 42-3" />
              </svg>
            </p>
            <div className="mt-5 space-y-2">
              <span className="block h-2 w-full rounded-full bg-slate-100" />
              <span className="block h-2 w-3/5 rounded-full bg-slate-100" />
            </div>
            <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-md shadow-brand-600/30">
              <Icon name="pen" className="h-4 w-4" />
            </span>
          </div>

          {/* Video tiles */}
          <div className="col-span-2 flex flex-col gap-2">
            {people.map((p) => (
              <div
                key={p.name}
                className={`flex flex-1 items-center gap-2 rounded-2xl px-3 py-2.5 ${p.tile}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${p.avatar}`}
                >
                  {p.initial}
                </span>
                <span className="truncate text-xs font-semibold text-slate-700">{p.name}</span>
              </div>
            ))}
          </div>

          {/* Chat */}
          <div className="col-span-5 space-y-2 rounded-2xl bg-mist p-3">
            <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs text-slate-700 shadow-sm">
              <span className="font-semibold text-brand-700">Professora:</span> Who can read the
              next sentence?
            </p>
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-3 py-2 text-xs text-white">
              I can try!
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-2 border-t border-slate-100 px-4 py-3">
          {(['mic', 'video', 'screen', 'chat'] as const).map((name) => (
            <span
              key={name}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
            >
              <Icon name={name} className="h-4 w-4" />
            </span>
          ))}
          <span className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Icon name="leave" className="h-4 w-4" />
          </span>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-b from-mist to-white px-5 pt-28 pb-20 sm:px-6 lg:pt-36 lg:pb-28">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div className="animate-fade-up">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-1.5 text-sm font-medium text-brand-700">
              <span className="h-2 w-2 rounded-full bg-brand-500" />
              Sala de aula de inglês ao vivo
            </p>

            <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              A aula de inglês inteira em <span className="text-brand-600">uma só sala</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
              O Kamble junta vídeo, chat, livro e lousa em uma sala de aula online. O professor
              conduz a aula e a turma acompanha tudo ao mesmo tempo, direto no navegador.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/auth/register" className="btn-primary px-7 py-3.5 text-base">
                Criar conta
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
              <Link
                href="/auth/register?role=teacher"
                className="btn-secondary px-7 py-3.5 text-base"
              >
                Sou professor
              </Link>
            </div>

            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['Sem instalar nada', 'Livro na mesma página para todos', 'Lousa compartilhada'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="animate-fade-up delay-200">
            <ClassroomPreview />
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section id="features" className="scroll-mt-20 px-5 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow mb-3">O que tem na sala</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Tudo o que a aula precisa, sem alternar entre janelas
            </h2>
            <p className="mt-4 text-slate-600">
              Em vez de uma chamada de vídeo, um PDF aberto e um grupo de mensagens, a aula acontece
              em um lugar só.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="card p-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <Icon name={feature.icon} className="h-6 w-6" />
                </span>
                <h3 className="mb-2 text-lg font-bold text-ink">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── For whom ─────────────────────────────────────────── */}
      <section id="for-whom" className="scroll-mt-20 bg-mist px-5 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow mb-3">Para quem é</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Feito para quem aprende e para quem ensina
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {audiences.map((audience) => (
              <div key={audience.title} className="card flex flex-col p-8">
                <h3 className="text-2xl font-extrabold text-ink">{audience.title}</h3>
                <p className="mt-2 text-slate-600">{audience.intro}</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {audience.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                        <Icon name="check" className="h-3 w-3" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href={audience.cta.href} className="btn-soft mt-8 self-start">
                  {audience.cta.label}
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section id="how-it-works" className="scroll-mt-20 px-5 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="eyebrow mb-3">Como funciona</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Três passos até a primeira aula
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="relative text-center md:px-4">
                {i < steps.length - 1 && (
                  <span className="absolute top-6 left-[calc(50%+2.25rem)] hidden h-px w-[calc(100%-4.5rem)] border-t-2 border-dashed border-brand-200 md:block" />
                )}
                <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white shadow-md shadow-brand-600/25">
                  {i + 1}
                </span>
                <h3 className="mb-2 text-lg font-bold text-ink">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Final call ───────────────────────────────────────── */}
      <section className="px-5 pb-20 sm:px-6 lg:pb-28">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-brand-600 px-6 py-14 text-center sm:px-12">
          <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Vamos para a aula?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-brand-100">
              Crie sua conta, entre em uma turma e participe da aula ao vivo.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/auth/register"
                className="btn bg-white px-7 py-3.5 text-base text-brand-700 hover:bg-brand-50"
              >
                Criar conta
              </Link>
              <Link
                href="/auth/login"
                className="btn border border-white/40 px-7 py-3.5 text-base text-white hover:bg-white/10"
              >
                Já tenho uma conta
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 px-5 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <Logo size="sm" />
          <p className="text-sm text-slate-500">
            Sala de aula de inglês ao vivo. Projeto de portfólio.
          </p>
        </div>
      </footer>
    </div>
  )
}
