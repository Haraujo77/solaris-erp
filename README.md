# Solaris ERP

ERP financeiro leve para empresas brasileiras de engenharia elétrica e instalação de painéis solares.

## Stack

- Next.js 16 + TypeScript
- TailwindCSS 4
- Prisma + SQLite (desenvolvimento) / PostgreSQL (produção)
- Interface em português (Brasil), valores em BRL

## Demo online

**Site:** https://haraujo77.github.io/solaris-erp/

> A vitrine no GitHub Pages apresenta o projeto. A aplicação interativa completa (banco de dados, formulários) roda localmente ou em plataforma com Node.js (Vercel, Railway, etc.).

## Início rápido

```bash
npm install
npm run db:seed   # cria banco + dados de demonstração
npm run dev       # http://localhost:3000
```

## Módulos do MVP

- Dashboard financeiro com caixa, resultados e projetos críticos
- Projetos/obras solares com margem prevista e real
- Cadastros: clientes, fornecedores, funcionários, prestadores
- Contas a pagar e receber com movimentos financeiros
- Folha gerencial, pró-labore, comissões
- Impostos e despesas administrativas
- Centros de custo e DRE gerencial simplificada
- Exportação CSV de relatórios

## Dados de demonstração

O seed inclui 5 projetos com cenários distintos:
- Margem alta (SOL-2026-001)
- Margem apertada (SOL-2026-002)
- Margem negativa (SOL-2026-003)
- Caixa pressionado (SOL-2026-004)
- Cliente inadimplente (SOL-2026-005)

## PostgreSQL em produção

Altere `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

E configure `DATABASE_URL` no `.env`.
