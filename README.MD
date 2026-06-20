# 💰 Guardei

> **Organize. Planeje. Realize.**

Aplicação web de finanças pessoais para controlar receitas, despesas e metas financeiras de forma simples e visual.

---

## 📋 Sobre o projeto

O **Guardei** é um sistema fullstack que permite:

- Registrar **transações** (receitas e despesas) por categoria
- Acompanhar **resumo financeiro** (total de receitas, despesas e saldo)
- Criar e acompanhar **metas financeiras**, com progresso visual
- Vincular transações diretamente a uma meta (a transação alimenta automaticamente o valor atual da meta)
- Visualizar tudo em um **dashboard** responsivo, com tema claro/escuro

---

## 🛠️ Tecnologias

### Backend
- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/) — servidor e rotas da API
- [PostgreSQL](https://www.postgresql.org/) (via [`pg`](https://www.npmjs.com/package/pg)) — banco de dados
- [dotenv](https://www.npmjs.com/package/dotenv) — variáveis de ambiente
- [cors](https://www.npmjs.com/package/cors) — liberação de requisições do frontend

### Frontend
- HTML5, CSS3 e JavaScript puro (sem frameworks)
- Layout responsivo com sidebar retrátil para mobile
- Tema claro/escuro com persistência em `localStorage`

---

## 📁 Estrutura do projeto

```
financeapp/
├── index.js          # Ponto de entrada, definição das rotas
├── controller.js      # Validações e regras de entrada das requisições
├── repository.js       # Acesso ao banco de dados (queries SQL)
├── database.js       # Configuração da conexão com o PostgreSQL
├── index.html         # Estrutura da interface
├── style.css         # Estilos (light/dark, responsivo)
├── script.js          # Lógica do frontend (fetch da API, renderização, filtros)
├── package.json
└── .env              # Variáveis de ambiente (não versionado)
```

---

## 🚀 Como rodar o projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- [PostgreSQL](https://www.postgresql.org/) instalado e rodando

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd financeapp
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure o banco de dados

Crie um banco chamado `FinanceApp` no PostgreSQL e rode o script abaixo para criar as tabelas e (opcionalmente) popular com dados de teste:

```sql
-- Criar tabelas
CREATE TABLE goals (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR,
  valor_de_objetivo DECIMAL(10,2),
  valor_atual DECIMAL(10,2),
  prazo_final DATE
);

CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  descricao VARCHAR,
  valor DECIMAL(10,2),
  tipo VARCHAR,
  categoria VARCHAR,
  data DATE,
  goal_id INTEGER REFERENCES goals(id)
);

-- Inserir dados de teste em transactions
INSERT INTO transactions (descricao, valor, tipo, categoria, data) VALUES
('Salário', 5000.00, 'income', 'Salário', '2025-06-01'),
('Renda Extra', 1500.00, 'income', 'Renda Extra', '2025-06-10'),
('Aluguel', 950.00, 'expense', 'Moradia', '2025-06-10'),
('Supermercado', 500.00, 'expense', 'Alimentação', '2025-06-07'),
('Lazer', 300.00, 'expense', 'Lazer', '2025-06-08');

-- Inserir dados de teste em goals
INSERT INTO goals (titulo, valor_de_objetivo, valor_atual, prazo_final) VALUES
('Viagem', 5000.00, 1200.00, '2025-12-21'),
('Notebook', 3000.00, 750.00, '2025-09-01');

-- Conferir os dados
SELECT * FROM transactions;
SELECT * FROM goals;
```

Para limpar os dados de teste e reiniciar os IDs, se precisar:

```sql
DELETE FROM transactions; ALTER SEQUENCE transactions_id_seq RESTART WITH 1;
DELETE FROM goals; ALTER SEQUENCE goals_id_seq RESTART WITH 1;
```

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL=postgresql://usuario:senha@localhost:5432/FinanceApp
PORT=8080
```

> Substitua `usuario` e `senha` pelas credenciais do seu PostgreSQL local. **Nunca** coloque a senha real aqui no README nem suba o arquivo `.env` para o repositório — ele já está listado no `.gitignore`.

### 5. Inicie o servidor
```bash
node index.js
```

O servidor estará rodando em `http://localhost:8080`.

### 6. Abra o frontend

Abra o arquivo `index.html` no navegador (ou sirva-o com uma extensão como **Live Server**).

> ⚠️ O frontend está configurado para consumir a API em `http://localhost:8080`. Caso mude a porta, atualize a constante `API` em `script.js`.

---

## 🔌 Rotas da API

### Transações

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/transactions` | Lista todas as transações |
| `GET` | `/transactions/:id` | Busca uma transação pelo ID |
| `GET` | `/transactions/summary` | Retorna total de receitas, despesas e saldo |
| `POST` | `/transactions` | Cria uma nova transação |

**Body de exemplo (`POST /transactions`):**
```json
{
  "descricao": "Salário",
  "valor": 3000,
  "tipo": "income",
  "categoria": "Renda Fixa",
  "data": "2026-06-01",
  "goal_id": null
}
```

> Se `categoria` for `"Metas"`, o campo `goal_id` é obrigatório e o valor da transação é somado automaticamente ao `valor_atual` da meta correspondente.

### Metas

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/goals` | Lista todas as metas |
| `POST` | `/goals` | Cria uma nova meta |

**Body de exemplo (`POST /goals`):**
```json
{
  "titulo": "Viagem para Europa",
  "valor_de_objetivo": 10000,
  "valor_atual": 0,
  "prazo_final": "2026-12-31"
}
```

---

## ✨ Funcionalidades da interface

- **Dashboard**: cartões com receitas, despesas e saldo, últimas transações e metas ativas
- **Transações**: listagem completa com busca por texto e filtro por tipo
- **Metas**: cards com barra de progresso (% concluído)
- **Nova Transação / Nova Meta**: formulários com validação
- **Configurações**: alternância entre tema claro, escuro ou padrão do sistema

---

## 👤 Autor

**Davi Sousa Nascimento**

---

## 📄 Licença

Este projeto está sob a licença **ISC**.