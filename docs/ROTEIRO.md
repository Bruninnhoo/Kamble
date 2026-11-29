# Roteiro

Cada etapa tem uma branch, um PR e um critério de pronto. Cada tarefa tem o tamanho de um commit. As regras de trabalho estão no [CONTRIBUTING](../CONTRIBUTING.md).

| Etapa                  | Estado    |
| ---------------------- | --------- |
| 0. Documentação        | Concluída |
| 1. Git, CI/CD e DevOps | Concluída |
| 2. Rodar e limpar      | Concluída |
| 3. Segurança e sessão  | Concluída |
| 3b. Novo visual        | Em revisão |
| 4. Hospedagem e CD     | Próxima   |
| 5. Tela da turma       | Planejada |
| 6. Convite             | Planejada |
| 7. Preparação          | Planejada |
| 8. Demo por visitante  | Planejada |
| 9. Fechamento          | Planejada |

## Etapa 0: Documentação

Branch `docs/project-foundation`.

- [x] 0.1 Versionar a pasta `docs/`
- [x] 0.2 Escopo
- [x] 0.3 Arquitetura
- [x] 0.4 Roteiro
- [x] 0.5 Guia de contribuição
- [x] 0.6 README
- [x] 0.7 Handoff

**Pronto quando:** os documentos estão na `main`, e a próxima tarefa é clara lendo só o handoff.

## Etapa 1: Git, CI/CD e DevOps

Branches `chore/devops-foundation`, `ci/delivery-pipeline` e `ci/publish-image`. A lógica do app não muda.

- [x] 1.1 `.gitattributes` com fim de linha LF
- [x] 1.2 `.nvmrc` com Node 24
- [x] 1.3 Remover `pnpm-lock.yaml.1778462830`
- [x] 1.4 `.env.example` nos dois apps, com exceção no `apps/web/.gitignore`, que hoje bloqueia `.env*`
- [x] 1.5 Scripts `typecheck` e `test` na raiz e tarefa `test` no Turborepo
- [x] 1.6 CI: instalação, typecheck, testes e build
- [x] 1.7 CI: migrations em um Postgres e divergência com o schema
- [x] 1.8 Dependabot mensal e agrupado
- [x] 1.9 Modelo de PR
- [x] 1.10 Postgres local com Docker Compose
- [x] 1.11 Imagem Docker da API
- [x] 1.12 CI: build da imagem
- [x] 1.13 Publicação da imagem no GHCR a partir da `main`
- [x] 1.14 Handoff e badge do CI
- [x] No GitHub, sem commit: regras da `main`, só merge commit, descrição e tópicos, alertas do Dependabot e CodeQL

**Pronto quando:** o CI está verde, a `main` está protegida e a imagem está no GHCR.

**Fora:** lint no CI (Etapa 2), imagem do web (depende da hospedagem) e deploy (Etapa 4).

## Etapa 2: Rodar e limpar

- [x] 2.1 Apontar o `.env` para o banco do Docker Compose e aplicar as migrations (local, sem commit)
- [x] 2.2 Corrigir a criação repetida de socket em `lib/socket.ts`
- [x] 2.3 Trocar o "Hello World" por `GET /health`, com teste
- [x] 2.4 Remover dependências e código sem uso
- [x] 2.5 Trocar os READMEs padrão dos apps
- [x] 2.6 Remover o depoimento fictício e as promessas fora do escopo
- [x] 2.7 Corrigir o lint da API
- [x] 2.8 Corrigir o lint do web
- [x] 2.9 Lint obrigatório no CI
- [x] 2.10 Investigar a falha do `pnpm install` no Windows
- [x] 2.11 Handoff

**Pronto quando:** professor e aluno se conectam localmente, com a matrícula feita à mão no banco, e o CI exige lint.

## Etapa 3: Segurança e sessão

Branch `fix/security-session`. Cada item leva o seu teste.

- [x] 3.1 Restringir `GET /classes/:id`
- [x] 3.2 Restringir a consulta de aulas
- [x] 3.3 Restringir `GET /users/:id`
- [x] 3.4 Limite de requisições
- [x] 3.5 Chat e sinais só entre participantes da sala
- [x] 3.6 Refresh token único
- [x] 3.7 Renovar a sessão no cliente
- [x] 3.8 Recuperar o estado da aula ao entrar e recusar aula encerrada
- [x] 3.9 Handoff

**Pronto quando:** um usuário de fora da turma recebe 403, e a sessão passa de 15 minutos sem novo login.

## Etapa 3b: Novo visual

Branch `feat/visual-redesign`. Só o web muda; nenhuma regra ou rota é alterada.

- [x] 3b.1 Tema claro, branco com azul: cores, fonte e classes de botão, cartão e campo
- [x] 3b.2 Landing page que explica para que serve o app, sem números inventados
- [x] 3b.3 Login e cadastro
- [x] 3b.4 Painéis, turma, nova turma e sessões
- [x] 3b.5 Sala de aula e leitor do livro
- [ ] 3b.6 Revisão do autor no navegador, com a API rodando

**Pronto quando:** todas as telas usam o tema novo, e lint, tipos, testes e build passam.

## Etapa 4: Hospedagem e CD

- [ ] 4.1 Comparar opções e registrar a decisão
- [ ] 4.2 Guardar os PDFs fora do disco da API
- [ ] 4.3 Configurar ambiente e segredos no GitHub
- [ ] 4.4 Deploy automático com migrations
- [ ] 4.5 Testar o retorno a uma versão anterior
- [ ] 4.6 Encerrar a API ao receber o sinal de parada e reduzir a imagem
- [ ] 4.7 `trust proxy` no Express, para o limite de requisições ver o IP de quem chama
- [ ] 4.8 Handoff

**Pronto quando:** um merge na `main` publica a nova versão, e `/health` responde.

## Etapa 5: Tela da turma

- [ ] 5.1 Aulas em `/classes/:id`
- [ ] 5.2 Agendamento em `/classes/:id` e remoção da rota antiga
- [ ] 5.3 Lista de alunos para o professor
- [ ] 5.4 "Entrar na aula" na turma e no painel do aluno
- [ ] 5.5 Remover links mortos
- [ ] 5.6 Painéis no celular
- [ ] 5.7 Handoff

**Pronto quando:** um aluno matriculado chega à sala pela interface.

## Etapa 6: Convite

- [ ] 6.1 `inviteCode` no banco, com preenchimento das turmas existentes
- [ ] 6.2 Consulta e entrada por código na API, com teste
- [ ] 6.3 Link de convite para o professor
- [ ] 6.4 Página `/join/:code`
- [ ] 6.5 Retorno após login ou cadastro, só para caminhos relativos
- [ ] 6.6 Handoff

**Pronto quando:** o aluno se matricula pelo link, sem duplicar e respeitando o limite da turma.

## Etapa 7: Preparação

- [ ] 7.1 Tela com prévia de câmera e microfone
- [ ] 7.2 Entrar só para assistir
- [ ] 7.3 Controles quando não há mídia
- [ ] 7.4 Handoff

**Pronto quando:** é possível entrar sem câmera e receber o áudio e o vídeo do professor.

## Etapa 8: Demo por visitante

- [ ] 8.1 Sessão por aba
- [ ] 8.2 PDF de exemplo escrito para o projeto
- [ ] 8.3 `POST /auth/demo` com limite por IP, com teste
- [ ] 8.4 Entrada do aluno em outra aba
- [ ] 8.5 Limpeza das contas de demo antigas, com teste
- [ ] 8.6 "Experimentar a demo" na landing page
- [ ] 8.7 Handoff

**Pronto quando:** um avaliador testa os dois papéis sozinho.

## Etapa 9: Fechamento

- [ ] 9.1 TURN
- [ ] 9.2 Teste manual em celular e entre redes diferentes
- [ ] 9.3 Validar tipo e tamanho da mensagem do chat, com teste
- [ ] 9.4 Unificar a checagem de membro da turma, hoje repetida em `classes` e `sessions`
- [ ] 9.5 Prints, vídeo e README final

**Pronto quando:** o vídeo conecta entre redes diferentes, e o README tem o link público.
