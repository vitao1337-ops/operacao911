# Operação911 · RUN 01

Fundação da plataforma educacional da Nine One One. O primeiro curso é **Do Zero ao Sistema — Método 911 na Prática**. O conteúdo desta entrega é demonstrativo: 1 curso, 4 módulos, 12 aulas e 6 materiais. Há um vídeo local de apresentação de 18 segundos; as outras aulas têm roteiros fictícios e indicam que a gravação está pendente.

React + TypeScript + Vite, com CSS Modules, fontes locais e Supabase exclusivo. Não houve push, deploy, checkout, webhook ativo, criação de serviço pago ou consumo de API paga.

## Rodar em poucos passos

1. Extraia o ZIP e abra a pasta `operacao911`.
2. Use Node.js **22.12 ou superior** e npm. A primeira instalação precisa de internet.
3. No terminal dessa pasta:

```bash
npm ci
```

Copie `.env.example` para `.env.local`. No Windows:

```bat
copy .env.example .env.local
```

No macOS ou Linux:

```bash
cp .env.example .env.local
```

Depois:

```bash
npm run dev
```

Abra **http://localhost:5173**. Clique em **Explorar a plataforma** para conhecer a demonstração sem cadastrar uma conta.

No Windows, `INICIAR.bat` automatiza a instalação, a cópia do exemplo de configuração e a abertura do servidor. Ele não instala o Node.js nem abre serviços externos.

O ZIP também contém `dist/`, o build desta entrega. Depois de instalar as dependências, `npm run preview` permite conferir esse build em http://localhost:4173. Se mudar a configuração ou o código, execute `npm run build` antes de usar o preview.

## Posicionamento atualizado

**Método 911** é o nome da nossa abordagem. **Construção guiada por IA** explica a proposta: entender a ideia, dar contexto, construir uma etapa de cada vez e validar cada entrega. A Operação911 é a plataforma; o curso inaugural é **Do Zero ao Sistema — Método 911 na Prática**.

A revisão remove o termo anterior da comunicação da interface, do conteúdo atual de demonstração e dos dados atuais no Supabase. Migrations já aplicadas preservam seu histórico; uma quarta migration atualiza o posicionamento no banco. Ela também já foi aplicada no projeto exclusivo.

### Atualizar uma pasta que já está rodando

1. Encerre o servidor local com Ctrl+C.
2. Extraia o ZIP e copie o conteúdo de `operacao911` por cima da sua pasta atual. Preserve o seu `.env.local`, que não está no ZIP.
3. Execute novamente `INICIAR.bat` ou `npm run dev`.

Não há SQL para executar manualmente nesta revisão. O Supabase já está atualizado e a autenticação foi preservada.

## O que foi entregue

| Situação | Entrega |
| --- | --- |
| Funcional e verificado | Landing, login/cadastro navegáveis, dashboard demonstrativo, catálogo, curso, sala de aula, biblioteca e perfil. Progresso e anotações persistem na demonstração. Pesquisa, filtros, abertura e cópia de materiais. Edição do perfil demonstrativo. Bloqueio de rotas privadas e administrativas sem sessão. |
| Implementado e conectado | Cadastro/login por e-mail e senha, validação de sessão, perfil e progresso no Supabase, leitura de conteúdo sob RLS, papel administrativo consultado no servidor, painel com contagens e edição dos cursos existentes. Cadastro e login foram validados pelo usuário nesta revisão. Logout, retomada de sessão, sincronização de progresso entre dispositivos e uso do admin ainda precisam de validação específica. |
| Preparado | Produtos educacionais, compras, itens de compra, direitos de acesso, assinaturas futuras, registro idempotente de eventos e contrato para uma futura integração Kiwify. Migrations SQL e configuração de backend local. |
| Pendente | Conferir confirmação por e-mail, logout/retomada de sessão e sincronização entre dispositivos; designar o administrador pelo UUID correto; validar o painel logado; substituir roteiros e vídeo demonstrativos; conectar pagamento em outra run. |

Não existe usuário administrativo padrão, senha compartilhada, login fictício ou permissão administrativa concedida pela demonstração.

## Rotas

| Página | Rota real | Demonstração |
| --- | --- | --- |
| Landing | `/` | — |
| Login | `/login` | — |
| Cadastro | `/cadastro` | — |
| Dashboard | `/app/inicio` | `/demonstracao/inicio` |
| Catálogo | `/app/cursos` | `/demonstracao/cursos` |
| Curso | `/app/cursos/:slug` | `/demonstracao/cursos/:slug` |
| Sala de aula | `/app/aula/:slug/:lessonId` | `/demonstracao/aula/:slug/:lessonId` |
| Biblioteca | `/app/biblioteca` | `/demonstracao/biblioteca` |
| Perfil | `/app/perfil` | `/demonstracao/perfil` |
| Administração | `/admin` | Não disponível |

As áreas `/app/*` exigem sessão válida. `/admin` também exige papel `admin` mantido no backend. O estado de demonstração fica separado da sessão e dos dados reais. As anotações do caderno, inclusive com conta real, ficam somente no navegador; não há sincronização entre dispositivos nesta run.

## Supabase e isolamento

O único projeto remoto utilizado foi **`alvhxdjqndpmlumlyxoy`**, em `https://alvhxdjqndpmlumlyxoy.supabase.co`. O cliente recusa URL de outro projeto ou chave de servidor. `.env.example` contém somente URL e chave **publishable**, pública por definição. Não há `service_role`, chave secreta ou senha de banco no pacote.

As quatro migrations em `supabase/migrations/` **já foram aplicadas nesse projeto**. Não é necessário reaplicá-las para rodar o frontend. A implementação inicial criou somente o curso e os materiais demonstrativos, sem contas reais, administradores ou compras. O usuário confirmou posteriormente a criação de conta e o login. A revisão de posicionamento altera apenas textos do curso/produto, preservando os cadastros e o progresso existentes.

Para testar a confirmação de cadastro, confira no Auth do mesmo projeto:

- Site URL: `http://localhost:5173`.
- Redirect URLs: `http://localhost:5173/app/inicio` e `http://127.0.0.1:5173/app/inicio`.
- Confirmação por e-mail e disponibilidade do envio de e-mail, conforme a configuração da sua conta.

Essas configurações remotas de Auth não foram alteradas nesta entrega. Depois de confirmar uma conta e identificar seu UUID, a atribuição administrativa deve acontecer pelo backend confiável, como explicado em `docs/ARQUITETURA.md`.

O arquivo `supabase/config.toml` é uma base de ambiente local isolado. Docker e Supabase local não foram iniciados nesta run. O frontend permanece limitado ao projeto remoto autorizado; não há fallback automático para banco local ou outro projeto.

Sorriso Marcado foi inspecionado somente em leitura, para referência de acabamento visual e estrutura. Não foram reutilizados dados, lógica clínica, textos ou integrações. Arcane911 e os bancos anteriores não foram utilizados ou alterados.

## Estilos e identidade

`src/styles/tokens.css` centraliza cores, fontes, espaçamentos, raios, sombras, transições e camadas. São **17 arquivos `.module.css`**. O CSS global contém somente reset e regras base. Não há Tailwind, Bootstrap, CSS-in-JS, biblioteca pesada de UI ou `!important`.

A família visual do SM roxo aparece no fundo quente, atmosfera lavanda, glass discreto e profundidade leve. A identidade própria aparece na tipografia editorial, linguagem de construção, capas como cadernos e navegação de estudo. A sala de aula usa contraste escuro no player.

## Conferir os testes

```bash
npm run lint
npm run test
npm run check:styles
npm run build
```

Os quatro comandos passaram. O relatório completo, com limites de verificação, está em **`docs/RESULTADOS_TESTES.md`**.

Uma suíte Playwright com oito testes foi preparada em `tests/e2e/`. Para executá-la em um ambiente com navegador disponível:

```bash
npx playwright install chromium
npm run test:e2e
```

Essa suíte não foi executada nesta run: o download do Chromium do runner falhou. A verificação real de interface foi realizada em um navegador separado, incluindo as larguras de celular. Não confunda a suíte preparada com testes E2E aprovados.

## Organização

```text
src/components/       Componentes reutilizáveis e navegação
src/features/auth/    Sessão e proteção de rotas
src/features/learning/ Dados reais e demonstração isolada
src/pages/            Dez páginas e seus CSS Modules
src/styles/           Tokens e regras globais base
src/lib/              Tipos, cliente e lógica de progresso
src/data/             Conteúdo demonstrativo
src/contracts/        Contratos comerciais futuros
supabase/migrations/  SQL da fundação, currículo e políticas
public/demo/          Vídeo, legendas e materiais demonstrativos
tests/                Testes de lógica, RLS e suíte E2E
docs/                 Arquitetura, resultados e captura da interface
dist/                 Build verificado desta entrega
```

Destino previsto: `vitao1337-ops/operacao911`. Foi criado um repositório Git local em `main` com esse destino como `origin`, sem commit remoto, push ou deploy. O ZIP inclui todos os arquivos do projeto necessários para continuar; dependências instaladas, `.git`, caches e `.env.local` ficam de fora.
