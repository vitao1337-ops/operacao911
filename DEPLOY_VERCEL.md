# Operação911 — Publicação na Vercel

Este pacote contém o código da RUN01, preparado para GitHub e Vercel. **Não é um deploy já realizado.**

## 1. Enviar ao GitHub
O repositório `vitao1337-ops/operacao911` foi identificado como vazio em 10/10/2026. Extraia este ZIP no computador. Abra a pasta `operacao911` (a que contém `package.json`). Envie **os arquivos internos**, preservando os subdiretórios, para esse repositório. Não envie o ZIP fechado como um único arquivo: a Vercel precisa ler o código.

No terminal dessa pasta, se o repositório continuar vazio e você tiver Git autenticado:

```powershell
git init -b main
git remote add origin https://github.com/vitao1337-ops/operacao911.git
git status --short
git add .
git diff --cached --stat
git commit -m "Operacao911 RUN01: fundacao da plataforma"
git push -u origin main
```

Se `origin` já existir, confira `git remote -v` antes de qualquer alteração. Se o GitHub já contiver commits, não use `force push`; interrompa a receita e compare o histórico. **Nunca envie** `.env.local`, segredos, `node_modules` ou chaves de servidor.

## 2. Vincular a Vercel
Na equipe correta `vita1s-projects`, importe `vitao1337-ops/operacao911` como **novo projeto** `operacao911`. Framework **Vite**, raiz `./`, comando `npm run build`, saída `dist`, e Node **22.x** ou mais recente compatível. Não reutilize o projeto Arcane911.

Configure as variáveis para Production (e Preview, se houver):

- `VITE_SUPABASE_URL` = a URL do projeto exclusivo Operação911 indicada em `.env.example`.
- `VITE_SUPABASE_PUBLISHABLE_KEY` = a chave **publishable** do mesmo projeto indicada em `.env.example`.

O prefixo `VITE_` torna esses valores públicos no navegador. Nunca cole `service_role` ou outra chave secreta em uma variável `VITE_`. As migrations existentes **já foram aplicadas** segundo o README original; não as reaplique como parte do deploy do frontend.

## 3. Conferir após publicar
- Verificar `/`, `/login`, `/cadastro`, `/demonstracao/inicio` e refresh nessas rotas.
- Testar login real, logout, redirecionamento e perfil com o Supabase da Operação911.
- Em Supabase Auth, adicionar o domínio de produção do novo site à lista permitida de Site URL / Redirect URLs; manter `http://localhost:5173` para desenvolvimento.
- Não disponibilizar pagamento real nem assinatura: nesta RUN01 os contratos comerciais ainda não têm checkout.

## Limites da conferência
O ZIP original traz relatório de 08/10/2026 de lint, testes e build aprovados. Ao preparar este pacote, não foi possível baixar dependências neste ambiente sem acesso ao npm; portanto, os testes **não foram reexecutados aqui**. `vercel.json` foi acrescentado para fallback de SPA. Os arquivos de build antigo (`dist/`) foram omitidos deste ZIP: a Vercel fará build do código atual.
