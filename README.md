# Count HR — Sistema de Gestão de RH

Count HR é um microSaaS completo para gestão de Recursos Humanos, criado com foco em portfólio e validação prática. O projeto simula fluxos reais de RH com dashboards, cadastros, relatórios e controles de acesso, rodando 100% no front-end (React + Vite) com dados mockados em localStorage.

---

## 🚀 Principais Funcionalidades

- **Dashboard executivo (KPIs de RH)** – visão consolidada de performance.
- **Cadastrar Funcionário** – formulário completo com configuração de ponto.
- **Gestão de Funcionários** – busca, paginação e status.
- **PDI (Reuniões 1:1)** – histórico, gráficos e exportação de registros.
- **Desligamento com geração de documentos** – aviso/carta via `window.print`.
- **Ponto Eletrônico + Banco de Horas (mock)** – tabelas, gráficos e ações de descanso.
- **Folha de Pagamento (mock)** – cards e detalhamento de custos.
- **Relatórios (CSV/PDF)** – múltiplos layouts com dados simulados.
- **Sidebar colapsável + responsiva** – com persistência em localStorage.
- **Controle de usuários, permissões e login** – modos demo e restrito.
- **Tema claro/escuro** – toggle persistente.
- **Chat interno** – mock/planejado para integração futura.

---

## 🧰 Tecnologias Utilizadas

- React + Vite  
- TailwindCSS  
- Context API  
- Recharts  
- LocalStorage  
- JavaScript (ES6)

---

## ▶️ Como Rodar o Projeto

```bash
# 1. Instalar dependências
npm install

# 2. Rodar em desenvolvimento
npm run dev

# 3. Expor na rede local
npm run dev -- --host
```

---

## 📁 Estrutura de Pastas (resumida)

```
├─ public/
├─ src/
│  ├─ components/      # componentes reutilizáveis (Topbar, Sidebar, Charts, Logo, etc.)
│  ├─ pages/           # páginas completas (Dashboard, Employees, Payroll, Reports, Login…)
│  ├─ ui/              # elementos visuais específicos (ex.: Sidebar)
│  ├─ context/         # AuthContext, ThemeContext
│  ├─ lib/             # mocks e helpers (permissions, mockEmployees, mockTimeClock…)
│  └─ main.jsx         # ponto de entrada
└─ README.md
```

---

## 🔐 Login & Permissões

- **Modo demonstração (padrão)**: qualquer e-mail/senha permite entrar e acessar tudo.
- **Modo restrito**: desabilitando o demo (env `VITE_DEMO_MODE=false`), o login valida usuários cadastrados em Settings; cada perfil recebe permissões específicas (dashboard, funcionários, cadastros, PDI, etc.).  
- Permissões são persistidas em localStorage e aplicadas tanto na sidebar quanto nas rotas protegidas.

---

## 📊 Geração de Relatórios

- Exportações CSV/PDF usam dados mockados em memória.
- Os fluxos simulam o processo real, permitindo evoluir facilmente para um backend REST/GraphQL.
- Endpoints reais podem substituir os mocks em `src/lib` (ex.: `mockData`, `mockTimeClock`, `mockOffboarding`).

---

## 🔭 Próximos Passos / Roadmap

1. Integração com API (cadastro/edição de colaboradores, PDI, desligamentos).  
2. Integração real de ponto eletrônico (REP/Geo).  
3. Chat com IA (assistente interno) usando APIs externas.  
4. Autenticação real com JWT/OAuth e refresh tokens.

---

## 📄 Licença

Projeto licenciado sob **MIT License** – sinta-se livre para usar, adaptar e evoluir.

--- 

Feito com 💙 para mostrar o poder do React + Tailwind em produtos de RH. Se este projeto ajudou você, considere dar uma estrela no repositório!✨
