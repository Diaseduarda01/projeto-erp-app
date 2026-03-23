# Musa Spa App

Aplicação web para o **Musa Spa & Estética**, com:

- Landing page institucional
- Área administrativa com dashboard
- Gestão de agendamentos, serviços, clientes, campanhas e estoque
- Módulo de atendimento/automação via WhatsApp

---

##  Principais funcionalidades

- **Landing page** com seções de apresentação e contato
- **Login administrativo** com opção de acesso demo
- **Dashboard** com indicadores operacionais
- **Agenda semanal** e gestão de status dos atendimentos
- **Cadastro de serviços e clientes**
- **Campanhas** (rascunho, agendada, enviada)
- **Integração WhatsApp** (status, conversas, envio de mensagem)
- **Tema claro/escuro** e UI componentizada

---

## Stack técnica

- **React 18** + **TypeScript**
- **Vite 5**
- **React Router DOM 6**
- **TanStack Query**
- **Tailwind CSS**
- **shadcn/ui** + **Radix UI**
- **Vitest** + **Testing Library**

---

##  Estrutura resumida

```text
src/
	components/
		landing/         # Seções da página pública
		admin/           # Layout da área administrativa
		calendar/        # Componentes de agenda
		campaigns/       # Widgets e templates de campanhas
		clients/         # Componentes relacionados a clientes
		whatsapp/        # Interface de chat e recursos WhatsApp
		ui/              # Biblioteca de componentes reutilizáveis
	pages/
		Index.tsx        # Home pública
		Login.tsx        # Login
		admin/           # Páginas do painel administrativo
	lib/
		api.ts           # Cliente da API principal
		evolution-api.ts # Cliente da Evolution API (WhatsApp)
```

---

##  Pré-requisitos

- **Node.js 18+** (recomendado 20+)
- **npm** (ou Bun, se preferir)

---

##  Como rodar localmente

1. Clone o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd musa-spa-app
```

2. Instale as dependências

```bash
npm install
```

3. Crie o arquivo `.env` na raiz do projeto (exemplo abaixo)

```env
VITE_API_URL=http://localhost:8080/api
VITE_EVOLUTION_API_URL=http://localhost:8081
VITE_EVOLUTION_API_KEY=SuaChaveAqui
VITE_EVOLUTION_INSTANCE_NAME=musa spa
```

4. Inicie em modo desenvolvimento

```bash
npm run dev
```

Aplicação disponível em: `http://localhost:5173`

---

##  Scripts disponíveis

- `npm run dev` — inicia o servidor de desenvolvimento
- `npm run build` — gera build de produção
- `npm run build:dev` — gera build em modo development
- `npm run preview` — sobe servidor para pré-visualizar build
- `npm run lint` — executa lint com ESLint
- `npm run test` — executa testes uma vez (Vitest)
- `npm run test:watch` — testes em modo watch

---

##  Autenticação e modo demo

- A tela de login salva token e usuário no `localStorage`
- Para facilitar desenvolvimento, existe botão **"Entrar como Demo"**
- Credenciais de demonstração exibidas na própria tela de login

> Importante: em produção, utilize backend com autenticação real e armazenamento seguro de tokens.

---

##  Rotas principais

**Públicas**

- `/` — página inicial
- `/login` — autenticação

**Admin**

- `/admin` — dashboard
- `/admin/agendamentos`
- `/admin/servicos`
- `/admin/clientes`
- `/admin/whatsapp`
- `/admin/campanhas`
- `/admin/estoque`
- `/admin/configuracoes`

---

##  Testes

Para rodar os testes:

```bash
npm run test
```

Para modo observação:

```bash
npm run test:watch
```

---

##  Build de produção

```bash
npm run build
npm run preview
```

