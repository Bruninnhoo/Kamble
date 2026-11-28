# Handoff

Atualizado em 28/11/2026, ao fim da Etapa 3. Ao retomar o projeto, comece por aqui.

## Onde paramos

A Etapa 3 está na branch `fix/security-session`, com um commit por tarefa:

- Turmas, aulas e usuários só aparecem para quem tem direito; os outros recebem 403.
- As requisições têm limite.
- Chat e sinais só circulam dentro da sala.
- Cada login gera um refresh token próprio.
- O web renova a sessão sozinho.
- A sala recupera o estado da aula ao recarregar e recusa aula encerrada.

O web passou a ter testes, com Vitest. Os problemas que impediam a publicação estão resolvidos no código.

## Antes da Etapa 4

1. Faça o teste manual do critério de pronto, com a API e o web rodando:
   - um usuário de fora da turma abre `/classes/<id>` ou `/session/<id>` e recebe 403;
   - uma sessão aberta passa de 15 minutos e continua navegando sem novo login;
   - recarregar a sala durante uma aula ao vivo volta para a aula ao vivo;
   - abrir uma aula encerrada mostra "Aula encerrada".
2. Abra o PR de `fix/security-session` para a `main` e faça o merge depois do CI verde.

### Dados de teste

O banco local tinha, em 26/11, um professor (`prof@kamble.test`), um aluno (`aluno@kamble.test`), ambos com a senha `senha1234`, e a "Turma Teste", com uma aula agendada e o aluno matriculado. Para o 403, cadastre um terceiro usuário fora da turma. Para entrar na sala como aluno, abra numa janela anônima a URL `/session/<id>` da aula, porque ainda não há botão (5.4).

## Próxima tarefa

**4.1: comparar opções de hospedagem e registrar a decisão**, na [Etapa 4](ROTEIRO.md#etapa-4-hospedagem-e-cd). A API precisa de um servidor sempre ligado, por causa do WebSocket e do estado da sala em memória.

## Verificado em 28/11/2026

| Verificação           | Resultado                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------- |
| Lint, tipos, testes   | Passam nos dois apps, sem avisos de lint                                                     |
| Testes da API         | 33, com Jest: acesso a turmas, aulas e usuários, limite de requisições, sala e refresh token |
| Testes do web         | 5, com Vitest: renovação da sessão no `lib/api.ts`                                           |
| Build                 | Passa nos dois apps                                                                          |
| Limite de requisições | Testado com um app Nest de verdade: 429 no 11º login; `/health` fora do limite               |
| Refresh token         | O teste falha sem a correção e passa com ela                                                 |
| CI da branch          | Não executado: o PR ainda não foi aberto                                                     |
| Teste manual          | Não executado: este clone não tinha `.env` nem banco configurado                             |
| Teste e2e             | Não executado                                                                                |

## Ambiente

- O passo a passo está no [README](../README.md#rodar-localmente).
- O Postgres do Compose usa a porta **5432**. Outro container na mesma porta precisa estar parado. O PostgreSQL 18 instalado na máquina escuta na 5434 e não é usado.
- Node local: 24.16. pnpm: 9.15.4.
- Na Etapa 3, o projeto foi clonado em `Projects/Kamble/Kamble`, onde o `pnpm` não estava no PATH. Ali, os comandos rodaram com `npx pnpm@9.15.4`. Esse clone ainda não tem `apps/api/.env` nem `apps/web/.env.local`.
- A falha `readStream must be readable` do `pnpm install`, vista em 24/11, não se repetiu desde então (tarefa 2.10). Se voltar, anote a versão do Node e do pnpm.
- O `apps/api/.env` tem `JAVA_SERVICE_URL`, que o código não usa.
- Matrícula à mão: `INSERT INTO enrollments (id, "studentId", "classId")`, com o `id` da tabela `students`, e não o de `users`.

## CI/CD

- `ci` roda em todo PR e na `main`: instalação, migrations, divergência do schema, lint, tipos, testes dos dois apps, build e imagem.
- `publish` roda só na `main`, depois do `ci`, e publica `ghcr.io/bruninnhoo/kamble-api:<SHA do commit>`. É o único job com permissão de escrita.
- O Dependabot abre PRs mensais e, nos pacotes, ignora versões principais.
- O CodeQL roda pela configuração padrão do GitHub.

## Problemas conhecidos

| #   | Problema                                                                                              | Onde                                           | Tarefa    |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------- |
| 1   | Aluno não tem caminho até a sala                                                                      | painel do aluno                                | 5.4       |
| 2   | Não há como matricular um aluno pela interface                                                        | API e web                                      | Etapa 6   |
| 3   | Sem câmera nem microfone, não se entra na aula; numa aula encerrada, a câmera é pedida antes do aviso | `apps/web/src/app/session/[id]/page.tsx`       | 7.1 e 7.2 |
| 4   | O container leva 10 segundos para parar, e a imagem tem 773 MB                                        | `apps/api/src/main.ts` e `apps/api/Dockerfile` | 4.6       |
| 5   | Atrás do proxy da hospedagem, todos dividiriam o mesmo limite de requisições                          | `apps/api/src/main.ts`                         | 4.7       |
| 6   | O chat aceita mensagem de qualquer tipo e tamanho                                                     | `apps/api/src/sessions/sessions.gateway.ts`    | 9.3       |
| 7   | A checagem de membro da turma está repetida                                                           | `classes.service.ts` e `sessions.service.ts`   | 9.4       |

O item 5 precisa estar resolvido antes do primeiro deploy público.

## Decisões tomadas

- Projeto de portfólio, sem lançamento comercial.
- Documentação em português, commits em inglês.
- Commits pequenos, uma branch e um PR por etapa, merge commit.
- Todos os commits são feitos pelo autor.
- A publicação da imagem é um job do `ci.yml`, e não um workflow separado, para depender diretamente do `ci`.
- O Prisma CLI é dependência de produção, para a imagem aplicar as migrations.
- CI antes das novas telas; deploy público só depois da Etapa 3.
- Matrícula por link, tela de preparação e demo por visitante.
- Token em `localStorage` e, na demo, em `sessionStorage`, para haver um papel por aba.
- O ESLint não roda o Prettier; a formatação fica fora do lint.
- No web, o `localStorage` é lido com `useSyncExternalStore` (`lib/useStored.ts`), e não com `useEffect` + `setState`, que o lint do React 19 recusa.
- Fora da turma, a resposta é 403; turma, aula ou usuário inexistente, 404.
- Limite de requisições por IP: 60 por minuto em geral, 10 por minuto em `/auth`, sem limite no `/health`. O guard ignora o socket, porque o `ThrottlerGuard` só entende HTTP.
- O web renova a sessão no `lib/api.ts`, antes do vencimento e depois de um 401, com uma renovação por vez, porque o refresh token é rotativo.
- Testes do web com Vitest, que roda TypeScript sem configuração.
- O `baseUrl` saiu do `tsconfig` da API: o TypeScript 6 do VS Code o marca como obsoleto, e nenhum import dependia dele.

## Decisões em aberto

- Hospedagem (4.1). A API precisa de servidor sempre ligado, por causa do WebSocket e do estado em memória.
- Armazenamento dos PDFs (4.2).
- Licença do repositório.

## Ao terminar uma etapa

1. Atualize "Onde paramos", "Próxima tarefa" e "Verificado em".
2. Remova os problemas resolvidos.
3. Marque as tarefas e o estado da etapa no [roteiro](ROTEIRO.md).
