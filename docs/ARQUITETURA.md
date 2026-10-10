# Arquitetura · Operação911

## Fronteiras da aplicação

O React Router separa área pública, demonstração, aluno autenticado e administração. Páginas são carregadas sob demanda. O `AuthProvider` valida a identidade com `getUser()`, busca o perfil e consulta o papel administrativo por RPC; `ProtectedRoute` protege a navegação. A autorização dos dados acontece também no Postgres, por RLS e grants.

O `LearningProvider` usa dois caminhos explícitos: demonstração local ou dados do Supabase autorizado. Falhas na conexão real exibem erro e opção de tentar novamente. Não há substituição silenciosa por conteúdo fictício nem uso de outro banco. O armazenamento da sessão usa uma chave exclusiva da Operação911.

## Modelo de dados

| Entidade | Responsabilidade |
| --- | --- |
| `auth.users` / `profiles` | Identidade e campos pessoais. Perfil criado automaticamente por trigger. |
| `private.user_roles` | Papel administrativo mantido pelo backend. `editor` reservado para expansão, sem permissões concedidas nesta run. |
| `products` | Produto educacional: curso, coleção ou membership. |
| `courses` → `course_modules` → `lessons` | Organização pública do currículo publicado. |
| `lesson_contents` | Corpo e referência de vídeo separados do currículo, com acesso autorizado. |
| `materials` / `material_contents` | Metadados e conteúdo dos prompts, guias e checklists. |
| `lesson_progress` | Progresso por usuário e aula, posição de vídeo e atualização. |
| `purchases` / `purchase_items` | Registro futuro de compra e produtos adquiridos. |
| `entitlements` | Direito de acesso com vigência, expiração e revogação. |
| `subscriptions` | Estrutura futura de recorrência, sem cobrança ou jobs. |
| `private.payment_events` | Livro de eventos verificados, com unicidade de provedor/evento. |

Migrations:

1. `20261008223616_operacao911_foundation.sql`: tabelas, índices, funções, triggers, grants e políticas RLS.
2. `20261008223632_operacao911_demo_curriculum.sql`: currículo fictício, sem usuários, papéis ou compras.
3. `20261008224548_operacao911_explicit_backend_policies.sql`: intenção explícita de acesso de backend às tabelas privadas.
4. `20261009012945_operacao911_metodo911_positioning.sql`: atualiza somente textos de curso/produto para o Método 911, preservando IDs, rotas, usuários e progresso.

Todas já foram aplicadas exclusivamente no projeto `alvhxdjqndpmlumlyxoy`.

## Autorização

- Metadados publicados de cursos e materiais podem aparecer no catálogo.
- Conteúdo de curso exige sessão e curso livre ou direito válido; aula explicitamente marcada como preview pode ser pública.
- Direitos vencidos, revogados ou ligados a compra sem status pago não liberam acesso.
- Perfil e progresso ficam restritos ao próprio usuário. O aluno não pode editar cursos, conceder acesso nem atribuir papéis.
- O frontend só pode atualizar `display_name`, `bio` e `goal` do próprio perfil.
- As tabelas privadas não são expostas pela API pública. Funções auxiliares têm `search_path` vazio e execução limitada.
- As RPCs públicas retornam somente autorização do usuário atual. Não recebem um usuário arbitrário para decidir seu papel.
- O papel de administrador vem de `private.user_roles`, nunca de `user_metadata`, `.env` ou localStorage.

Uma equipe confiável poderá atribuir o primeiro administrador **depois de confirmar o UUID da conta real**, pelo SQL Editor do mesmo projeto ou backend equivalente:

```sql
-- Modelo para revisão; não executado nesta run.
-- Troque o UUID pelo usuário verificado no Auth de alvhxdjqndpmlumlyxoy.
insert into private.user_roles(user_id, role)
values ('UUID_DA_CONTA_VERIFICADA'::uuid, 'admin')
on conflict (user_id) do update set role = excluded.role;
```

Não existe endpoint no navegador para executar essa atribuição. O painel inicial exibe contagens e permite editar título, subtítulo, descrição e publicação dos cursos existentes. Criação completa de currículo, upload de mídia e gestão comercial ficam para etapas posteriores.

## Conteúdo e mídia

Os roteiros demonstrativos são texto simples, sem HTML dinâmico. O primeiro vídeo, as legendas e os seis arquivos Markdown são locais e públicos porque são demonstrativos. Conteúdo real protegido é obtido após autorização no banco. Materiais privados são baixados a partir do corpo autorizado, sem link público permanente.

Quando houver gravações comerciais, o armazenamento/servidor de vídeo também deverá exigir autorização ou entregar URLs com validade limitada. RLS sobre a referência de vídeo não protege, por si só, um arquivo hospedado publicamente. Streaming protegido, upload e transcodificação não foram implementados nesta run.

O caderno usa localStorage separado por usuário ou demonstração. Não contém uma implementação de sincronização remota. Progresso autenticado, por sua vez, é persistido em `lesson_progress` e o cliente só confirma a alteração após resposta bem-sucedida.

## Integração comercial futura

`src/contracts/commerce.ts` define o contrato conceitual do processador, sem código ativo de pagamento. A implementação futura deverá validar a autenticidade no backend, identificar a compra/produto pelo provedor, vincular o usuário de forma confiável, gravar evento e compra de forma idempotente e conceder o direito na mesma transação. Reembolso e chargeback devem revogar o acesso.

O contrato não afirma um formato concreto de assinatura ou webhook da Kiwify; esses detalhes deverão ser confirmados com a documentação do provedor no momento da implementação. Nenhum segredo comercial entra no frontend.

## Estilos e evolução

Tokens ficam em `src/styles/tokens.css`; componentes e páginas mantêm CSS Modules próprios. DM Sans sustenta a leitura e Newsreader dá personalidade editorial. Fontes são empacotadas, sem requisição a serviço externo de fontes. Animações respeitam `prefers-reduced-motion`, campos têm rótulos, existem estados de carregamento/erro/vazio e a sala de aula tem navegação por teclado nas abas.

O modelo suporta múltiplos produtos. A composição visual desta run prioriza o curso inaugural; novas capas e ferramentas completas de criação de currículo poderão evoluir sem misturar lógica de clínica ou bancos de outros projetos.
