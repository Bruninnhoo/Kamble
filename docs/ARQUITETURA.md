# Arquitetura

Retrato do código em novembro de 2026. Os problemas citados aqui têm etapa definida no [roteiro](ROTEIRO.md).

## Visão geral

```mermaid
flowchart LR
  P[Navegador do professor] -- REST --> API
  A[Navegador do aluno] -- REST --> API
  P -- "Socket.IO /calls" --> API
  A -- "Socket.IO /calls" --> API
  P <-- "WebRTC: áudio e vídeo" --> A
  API[API NestJS] --> DB[(PostgreSQL)]
  API --> FS[uploads/ em disco]
```

Áudio e vídeo vão direto entre os navegadores (WebRTC em malha). Além do REST, a API troca os sinais de conexão e mantém sincronizados o livro, a lousa e o chat.

## Monorepo

| Caminho    | Conteúdo                                 |
| ---------- | ---------------------------------------- |
| `apps/api` | NestJS 11, Prisma 6, Socket.IO           |
| `apps/web` | Next.js 16, React 19, Tailwind 4, pdf.js |

As tarefas são executadas com Turborepo e pnpm workspaces.

### API

| Módulo     | Responsabilidade                                      |
| ---------- | ----------------------------------------------------- |
| `auth`     | Cadastro, login, refresh token, guards de JWT e papel |
| `users`    | Perfil e consulta de usuários                         |
| `classes`  | Turmas e livros                                       |
| `sessions` | Aulas (REST) e sala em tempo real (gateway)           |
| `prisma`   | Acesso ao banco                                       |

### Web

| Caminho em `apps/web/src`   | Responsabilidade                                           |
| --------------------------- | ---------------------------------------------------------- |
| `lib/api.ts`                | Cliente HTTP, sessão em `localStorage` e sua renovação     |
| `lib/socket.ts`             | Conexão Socket.IO                                          |
| `lib/useWebRTC.ts`          | Mídia, conexões entre participantes, chat e estado da aula |
| `lib/useBook.ts`            | Livro e lousa sincronizados                                |
| `components/BookViewer.tsx` | Renderização do PDF e camada de desenho                    |
| `app/session/[id]`          | Sala de aula                                               |
| `app/classes/[id]`          | Turma e livros                                             |

## Modelo de dados

```mermaid
erDiagram
  User ||--o| Teacher : "é"
  User ||--o| Student : "é"
  User ||--o{ RefreshToken : possui
  Teacher ||--o{ Class : leciona
  Teacher ||--o{ Session : conduz
  Class ||--o{ Enrollment : tem
  Student ||--o{ Enrollment : tem
  Class ||--o{ Session : agenda
  Class |o--o{ Book : usa
```

Uma `Session` é uma aula, com estado `SCHEDULED`, `LIVE`, `ENDED` ou `CANCELLED`.

O schema também tem `ClassSchedule`, `Assignment`, `AssignmentSubmission` e `Payment`, sem uso nos apps e fora do [escopo](ESCOPO.md).

## Rotas REST

Prefixo `/api/v1`. O Swagger fica em `/api/docs`.

| Rota                                  | Acesso                                  |
| ------------------------------------- | --------------------------------------- |
| `POST /auth/register`                 | Público                                 |
| `POST /auth/login`                    | Público                                 |
| `POST /auth/refresh`                  | Quem tem o refresh token                |
| `POST /auth/logout`                   | Quem tem o refresh token                |
| `GET /users/me`                       | Usuário logado                          |
| `GET /users`                          | `ADMIN`                                 |
| `GET /users/:id`                      | Próprio usuário ou `ADMIN`              |
| `POST /classes`                       | `TEACHER`                               |
| `GET /classes/my`                     | `TEACHER`                               |
| `GET /classes/enrolled`               | `STUDENT`                               |
| `GET /classes/:id`                    | Professor da turma ou aluno matriculado |
| `POST /classes/:id/books`             | Professor da turma                      |
| `GET /classes/:id/books`              | Professor da turma ou aluno matriculado |
| `GET /classes/:id/books/:bookId/file` | Professor da turma ou aluno matriculado |
| `GET /classes/:classId/sessions`      | Professor da turma ou aluno matriculado |
| `POST /sessions`                      | Professor da turma                      |
| `GET /sessions/:id`                   | Professor da turma ou aluno matriculado |
| `PATCH /sessions/:id/start`           | Professor da aula                       |
| `PATCH /sessions/:id/end`             | Professor da aula                       |

Quem está fora recebe 403; turma, aula ou usuário inexistente, 404.

### Limite de requisições

Por IP, com o `HttpThrottlerGuard` (`apps/api/src/throttler`): 60 por minuto em todas as rotas e 10 por minuto nas rotas `/auth`. O `/health` fica de fora. Acima do limite, a resposta é 429.

### Sessão no cliente

O access token vale 15 minutos, e o refresh token, 7 dias, com rotação a cada uso. O `lib/api.ts` renova a sessão quando faltam menos de 30 segundos para o access token vencer, ou depois de um 401, e repete a chamada. Chamadas simultâneas esperam a mesma renovação. Se ela falha, a sessão é limpa e o navegador vai para o login. O socket pede um token válido a cada conexão.

## Eventos de socket

Namespace `/calls`, autenticado com o access token na conexão.

### Do navegador para a API

| Evento                                              | Quem pode                                                           | Efeito                                     |
| --------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------ |
| `join-room`                                         | Professor da aula ou aluno matriculado, se a aula não foi cancelada | Entra na sala, se a aula não foi encerrada |
| `leave-room`                                        | Qualquer conectado                                                  | Sai da sala                                |
| `offer`, `answer`, `ice-candidate`                  | Na sala, e só para quem também está nela                            | Repassa o sinal ao destinatário            |
| `session-started`, `session-ended`                  | Professor da aula                                                   | Muda o estado da aula                      |
| `book-open`, `book-page`, `draw-clear`, `pen-grant` | Professor na sala                                                   | Controla livro, lousa e caneta             |
| `draw-stroke`                                       | Na sala: professor ou quem tem a caneta                             | Desenha                                    |
| `chat-message`                                      | Na sala                                                             | Envia mensagem à sala                      |

No `join-room`, quem entra numa aula ao vivo recebe `session-live`, e quem tenta entrar numa aula encerrada recebe `session-finished` e fica fora da sala. Assim, o estado da aula volta depois de recarregar a página.

### Da API para o navegador

`room-peers`, `room-state`, `peer-joined`, `peer-left`, `offer`, `answer`, `ice-candidate`, `session-live`, `session-finished`, `book-page`, `draw-stroke`, `draw-clear`, `pen-grant`, `chat-message` e `error`.

### Entrada na sala

```mermaid
sequenceDiagram
  participant A as Aluno
  participant API
  participant P as Professor
  A->>API: join-room
  API->>A: room-peers e room-state
  API->>P: peer-joined
  A->>API: offer
  API->>P: offer
  P->>API: answer
  API->>A: answer
  P-->>A: áudio e vídeo (WebRTC)
  A-->>P: áudio e vídeo (WebRTC)
```

Quem entra liga para quem já está na sala. A troca de `ice-candidate` foi omitida do diagrama.

## Decisões

| Decisão                                  | Motivo                                                                          | Consequência                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Vídeo em malha, sem servidor de mídia    | Simples e sem custo para turmas pequenas                                        | Cada participante envia o vídeo para todos os outros |
| Estado da sala na memória da API         | Suficiente para uma instância                                                   | Some ao reiniciar; não permite várias instâncias     |
| Traços em coordenadas relativas à página | Alinham em qualquer tamanho de tela                                             | O cliente recalcula as posições ao desenhar          |
| PDF servido por rota autenticada         | Só a turma acessa o livro                                                       | O navegador baixa o arquivo com o token              |
| Token em `localStorage`                  | Permite sessão por aba na demo planejada; cookies são compartilhados entre abas | Exposto a XSS; limite conhecido                      |

## Limites conhecidos

- Só há STUN: em algumas redes o vídeo não conecta sem TURN.
- PDFs ficam no disco da API, e muitas hospedagens apagam esse disco a cada deploy.
- O upload de até 50 MB passa pela memória da API.
- O chat não é guardado: some ao recarregar a página.
- Atrás de um proxy, o limite de requisições vê o IP do proxy até o Express confiar nele (tarefa 4.7).
