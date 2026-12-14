# Mooca 1211 • Compras da reforma

Aplicação Next.js (App Router) + TypeScript + Tailwind + Supabase (PostgreSQL) que substitui o protótipo
`index.html`, mantendo as mesmas regras de negócio, métricas, filtros e dados iniciais — agora com login,
banco compartilhado, sub-itens com links, últimos locais acessados e backup JSON/CSV.

## Atualizando um banco que já existe

Quando uma versão nova trouxer arquivos em `supabase/migrations`, rode **antes de publicar**:

```bash
npm run db:setup
```

Ele aplica só as migrations que ainda não rodaram e mantém os dados. A `0002_quotes.sql` cria a tabela de
orçamentos e converte os valores "Orçado" já digitados em orçamentos escolhidos.

## Funcionalidades

| Rota | O que tem |
|---|---|
| `/login` | E-mail + senha. Sessão em cookie JWT assinado (`HttpOnly`, `SameSite=Lax`, `Secure` em produção). |
| `/` | KPIs do protótipo (gasto, orçado, falta pagar, concluídas + barra), aviso de pendências, **últimos locais acessados** com resumo por cômodo, panorama por ambiente e próximas compras. |
| `/compras/[id]` | Página do item: **vários orçamentos** (fornecedor, valor, prazo, frete e instalação, pagamento, validade, contato/WhatsApp, link), régua de preços, destaques de menor preço, mais rápido e vencendo, escolha do orçamento, produtos com link e detalhes. |
| `/compras` | Busca, filtro por ambiente e situação (refletidos na URL), criar/editar/excluir, **sub-itens com link** (nome, URL, qtd., valor unitário, comprado), modo **Manual** ou **Somar sub-itens**, marcar sub-item como comprado direto na tabela. |
| `/marcenaria` | Referência R13 completa (110 linhas • 271 peças • 74,7144 m²), busca e filtro por ambiente. Não soma no financeiro. |
| `/dados` | Exportar backup JSON, exportar CSV (BOM UTF-8, separador `;`), importar backup (aceita também o JSON do protótipo antigo, versão 1). |

Regras preservadas do protótipo: "Gasto registrado" soma todo `paid` informado; "Orçamentos" soma `quote` dos itens ativos;
"Falta pagar" = Σ max(0, orçado − pago) dos cotados não comprados (ou comprados com pagamento registrado);
"Concluídas" = Comprado / ativos (ativos = tudo menos *Não se aplica*); quantidade comprada não pode exceder a prevista;
valores aceitam "1.234,56" ou "1234.56".

## Arquitetura (DDD)

- **domain** — entidades (`BudgetItem` agregado raiz com `PurchaseSubItem`), value objects (`Money` em centavos, `Email`, `Url` só http/https), enum `PurchaseStatus`, serviços de domínio (`BudgetSummaryCalculator` reproduz as métricas do HTML) e interfaces de repositório. Sem dependências de framework.
- **application** — casos de uso (`LoginUseCase`, `BudgetItemService`, `RecentAmbientService`, `BackupExportService`, `CarpentryService`), DTOs, validação com zod e portas (`PasswordHasher`, `IdGenerator`, `BackupSerializer`).
- **infrastructure** — PostgreSQL (`postgres`), repositórios, bcrypt, sessão JWT (`jose`), serialização JSON/CSV, seed e o *composition root* (`container.ts`).
- **presentation** — Server Actions, views e componentes. Cada componente em `components/shared` tem o visual (`.tsx`) separado da lógica (`use*.ts` / `*.controller.ts` / `*.styles.ts`). `src/app` contém só as rotas finas do App Router, que delegam para `presentation`.

```
mooca-1211/
├── scripts/
│   ├── db-setup.ts
│   └── generate-seed-sql.ts
├── src/
│   ├── app/
│   │   ├── (app)/
│   │   │   ├── compras/
│   │   │   │   └── page.tsx
│   │   │   ├── dados/
│   │   │   │   └── page.tsx
│   │   │   ├── marcenaria/
│   │   │   │   └── page.tsx
│   │   │   ├── error.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── loading.tsx
│   │   │   └── page.tsx
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   └── export/
│   │   │       └── [format]/
│   │   │           └── route.ts
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   └── not-found.tsx
│   ├── application/
│   │   ├── dto/
│   │   │   ├── ActionResult.ts
│   │   │   ├── BackupDTO.ts
│   │   │   ├── BudgetItemDTO.ts
│   │   │   ├── BudgetItemInput.ts
│   │   │   ├── CarpentryDTO.ts
│   │   │   ├── RecentAmbientDTO.ts
│   │   │   └── UserDTO.ts
│   │   ├── errors/
│   │   │   └── ApplicationError.ts
│   │   ├── mappers/
│   │   │   ├── budgetItemMapper.ts
│   │   │   └── userMapper.ts
│   │   ├── ports/
│   │   │   ├── BackupSerializer.ts
│   │   │   ├── IdGenerator.ts
│   │   │   └── PasswordHasher.ts
│   │   ├── services/
│   │   │   ├── BackupExportService.ts
│   │   │   ├── BudgetItemService.ts
│   │   │   ├── CarpentryService.ts
│   │   │   ├── LoginUseCase.ts
│   │   │   ├── RecentAmbientService.ts
│   │   │   └── UserQueryService.ts
│   │   ├── validation/
│   │   │   ├── backupSchema.ts
│   │   │   └── budgetItemSchema.ts
│   │   └── index.ts
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── AmbientAccess.ts
│   │   │   ├── BudgetItem.ts
│   │   │   ├── CarpentrySpec.ts
│   │   │   ├── PurchaseSubItem.ts
│   │   │   └── User.ts
│   │   ├── enums/
│   │   │   └── PurchaseStatus.ts
│   │   ├── repositories/
│   │   │   ├── AmbientAccessRepository.ts
│   │   │   ├── BudgetItemRepository.ts
│   │   │   ├── CarpentrySpecRepository.ts
│   │   │   └── UserRepository.ts
│   │   ├── services/
│   │   │   ├── AmbientSummarizer.ts
│   │   │   └── BudgetSummaryCalculator.ts
│   │   ├── shared/
│   │   │   └── DomainError.ts
│   │   ├── value-objects/
│   │   │   ├── Email.ts
│   │   │   ├── Money.ts
│   │   │   └── Url.ts
│   │   └── index.ts
│   ├── infrastructure/
│   │   ├── auth/
│   │   │   ├── session.ts
│   │   │   └── sessionToken.ts
│   │   ├── backup/
│   │   │   └── DefaultBackupSerializer.ts
│   │   ├── config/
│   │   │   └── env.ts
│   │   ├── database/
│   │   │   ├── client.ts
│   │   │   └── createSqlClient.ts
│   │   ├── repositories/
│   │   │   ├── PgAmbientAccessRepository.ts
│   │   │   ├── PgBudgetItemRepository.ts
│   │   │   ├── PgCarpentrySpecRepository.ts
│   │   │   └── PgUserRepository.ts
│   │   ├── security/
│   │   │   ├── BcryptPasswordHasher.ts
│   │   │   └── CryptoIdGenerator.ts
│   │   ├── seed/
│   │   │   ├── seedData.ts
│   │   │   └── seedDatabase.ts
│   │   └── container.ts
│   ├── presentation/
│   │   ├── actions/
│   │   │   ├── ambient.actions.ts
│   │   │   ├── auth.actions.ts
│   │   │   ├── backup.actions.ts
│   │   │   ├── budget.actions.ts
│   │   │   └── runAction.ts
│   │   ├── components/
│   │   │   └── shared/
│   │   │       ├── AuthLayout/
│   │   │       │   ├── AuthLayout.content.ts
│   │   │       │   ├── AuthLayout.tsx
│   │   │       │   └── index.ts
│   │   │       ├── BudgetItemModal/
│   │   │       │   ├── BudgetItemModal.tsx
│   │   │       │   ├── index.ts
│   │   │       │   └── useBudgetItemModal.ts
│   │   │       ├── ConfirmModal/
│   │   │       │   ├── ConfirmModal.tsx
│   │   │       │   ├── index.ts
│   │   │       │   └── useConfirmModal.ts
│   │   │       ├── hooks/
│   │   │       │   └── useDialog.ts
│   │   │       ├── KpiCard/
│   │   │       │   ├── index.ts
│   │   │       │   ├── KpiCard.controller.ts
│   │   │       │   └── KpiCard.tsx
│   │   │       ├── LoadingSpinner/
│   │   │       │   ├── index.ts
│   │   │       │   ├── LoadingSpinner.tsx
│   │   │       │   └── LoadingSpinner.variants.ts
│   │   │       ├── MainLayout/
│   │   │       │   ├── index.ts
│   │   │       │   ├── MainLayout.config.ts
│   │   │       │   └── MainLayout.tsx
│   │   │       ├── NavMenu/
│   │   │       │   ├── index.ts
│   │   │       │   ├── navItems.ts
│   │   │       │   ├── NavMenu.tsx
│   │   │       │   └── useNavMenu.ts
│   │   │       ├── PageHeader/
│   │   │       │   ├── index.ts
│   │   │       │   ├── PageHeader.tsx
│   │   │       │   └── PageHeader.types.ts
│   │   │       ├── RecentAmbientsCard/
│   │   │       │   ├── index.ts
│   │   │       │   ├── RecentAmbientsCard.controller.ts
│   │   │       │   └── RecentAmbientsCard.tsx
│   │   │       ├── StatusBadge/
│   │   │       │   ├── index.ts
│   │   │       │   ├── StatusBadge.styles.ts
│   │   │       │   └── StatusBadge.tsx
│   │   │       └── index.ts
│   │   ├── lib/
│   │   │   ├── cn.ts
│   │   │   └── format.ts
│   │   └── views/
│   │       ├── carpentry/
│   │       │   ├── CarpentryView.tsx
│   │       │   └── useCarpentryView.ts
│   │       ├── dashboard/
│   │       │   ├── dashboard.controller.ts
│   │       │   └── DashboardView.tsx
│   │       ├── data/
│   │       │   ├── DataView.tsx
│   │       │   └── useDataView.ts
│   │       ├── login/
│   │       │   ├── LoginForm.tsx
│   │       │   └── useLoginForm.ts
│   │       ├── purchases/
│   │       │   ├── purchasesFilters.ts
│   │       │   ├── PurchasesView.tsx
│   │       │   └── usePurchasesView.ts
│   │       └── summary/
│   │           ├── summaryKpis.controller.ts
│   │           └── SummaryKpis.tsx
│   └── middleware.ts
├── supabase/
│   ├── migrations/
│   │   └── 0001_init.sql
│   └── seed.sql
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
```

## 1. Criar o banco no Supabase

1. Crie um projeto em <https://supabase.com> (região **South America (São Paulo)** recomendada).
2. Em **Project Settings → Database → Connection string**, copie:
   - **Transaction pooler** (porta **6543**) → `DATABASE_URL`
   - **Session pooler** (porta **5432**) → `DIRECT_URL`
3. Crie as tabelas e o seed — escolha **uma** opção:
   - **Pelo terminal (recomendado):**
     ```bash
     cp .env.example .env.local   # preencha DATABASE_URL, DIRECT_URL e SESSION_SECRET
     npm install
     npm run db:setup             # aplica supabase/migrations + seed (idempotente)
     ```
   - **Pelo SQL Editor do Supabase:** cole e rode `supabase/migrations/0001_init.sql` e depois `supabase/seed.sql`.

O seed cria os 2 usuários, os 21 itens de compra (só se a tabela estiver vazia) e as 110 linhas da R13.
As senhas ficam apenas como hash bcrypt (custo 12). O RLS fica ligado sem políticas, o que bloqueia a API REST
pública do Supabase — a aplicação acessa o banco só pelo servidor.

## 2. Rodar localmente

```bash
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

## 3. Publicar na Vercel

1. Suba o projeto para o GitHub (ex.: `renanguedesgs/meu-apto-mooca-1211`).
2. Na Vercel: **Add New → Project → Import** o repositório (framework detectado: Next.js).
3. Em **Environment Variables** (Production e Preview), cadastre:
   - `DATABASE_URL` — string do **Transaction pooler** (porta 6543)
   - `SESSION_SECRET` — gere com `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`
   - opcionais: `SESSION_TTL_DAYS` (padrão 7), `DATABASE_POOL_MAX` (padrão 5)
4. **Deploy.** Para a função ficar perto do banco, em **Settings → Functions → Function Region** escolha `gru1` (São Paulo).

## Segurança

- Senhas com bcrypt; o hash nunca sai do servidor (DTOs não o incluem).
- Login com mensagem genérica e verificação de hash mesmo para e-mail inexistente (evita enumeração por tempo).
- Middleware (Edge) bloqueia rotas sem sessão; páginas, rotas de API e **todas** as Server Actions revalidam a sessão no banco.
- Links de sub-itens aceitam só `http(s)` e abrem com `target="_blank" rel="noopener noreferrer"`.
- CSV protegido contra injeção de fórmulas; importação de backup validada (zod) e atômica (transação).
- **Recomendado:** depois do primeiro acesso, troque a senha padrão compartilhada. Para isso, gere um hash
  (`node -e "console.log(require('bcryptjs').hashSync('NOVA_SENHA', 12))"`) e atualize `app_users.password_hash` no Supabase.

## Design

As telas seguiram o guia [unslop](https://github.com/heydamir/unslop), de Damir Sokolovsky (CC BY 4.0):
interface neutra, cor nas ilustrações dos cômodos e na régua de preços, e a trena como detalhe de assinatura.
