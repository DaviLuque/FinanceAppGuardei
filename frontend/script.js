const API = 'http://localhost:8080'

// Estado global em memória
let todasMetas = []
let todasTransacoes = []

// ESCAPAR HTML (evita XSS ao injetar textos do usuário no innerHTML)
function escapeHtml(value) {
  let div = document.createElement('div')
  div.textContent = value ?? ''
  return div.innerHTML
}

// BUSCAR E MOSTRAR RESUMO
async function getSummary() {
  let url = API + '/transactions/summary'
  let response = await fetch(url)
  let data = await response.json()

  console.log('summary:', data)

  document.getElementById('totalReceitas').textContent = formatMoney(data.total_receitas)
  document.getElementById('totalDespesas').textContent = formatMoney(data.total_despesas)
  document.getElementById('saldo').textContent = formatMoney(data.saldo)
}

// BUSCAR E MOSTRAR TRANSAÇÕES
async function getTransactions() {
  let url = API + '/transactions'
  let response = await fetch(url)
  let data = await response.json()

  console.log('transactions:', data)

  todasTransacoes = data
  applyTransactionFilters()
}

// Aplica busca por texto + filtro por tipo sobre a lista carregada
function applyTransactionFilters() {
  let termo = (document.getElementById('searchInput').value || '').trim().toLowerCase()
  let tipo = document.getElementById('filterTipo').value

  let filtradas = todasTransacoes.filter(t => {
    let combinaTermo = !termo
      || t.descricao.toLowerCase().includes(termo)
      || t.categoria.toLowerCase().includes(termo)

    let combinaTipo = !tipo || t.tipo === tipo

    return combinaTermo && combinaTipo
  })

  renderTransactions(filtradas)
}

function renderTransactions(list) {
  let tbody = document.getElementById('transactionsTable')
  let tbodyDash = document.getElementById('dashboardTransactions')

  tbody.innerHTML = ''
  tbodyDash.innerHTML = ''

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="loading-row">Nenhuma transação encontrada</td></tr>'
  }

  // O dashboard mostra só as 5 mais recentes
  let recentes = todasTransacoes.slice(0, 5)

  if (recentes.length === 0) {
    tbodyDash.innerHTML = '<tr><td colspan="5" class="loading-row">Nenhuma transação encontrada</td></tr>'
  }

  for (let t of list) {
    let tr = document.createElement('tr')
    tr.innerHTML = `
      <td>${escapeHtml(t.descricao)}</td>
      <td>${escapeHtml(t.categoria)}</td>
      <td>${t.tipo === 'income' ? 'Receita' : 'Despesa'}</td>
      <td>${formatDate(t.data)}</td>
      <td>${formatMoney(t.valor)}</td>
    `
    tbody.appendChild(tr)
  }

  for (let t of recentes) {
    let tr = document.createElement('tr')
    tr.innerHTML = `
      <td>${escapeHtml(t.descricao)}</td>
      <td>${escapeHtml(t.categoria)}</td>
      <td>${t.tipo === 'income' ? 'Receita' : 'Despesa'}</td>
      <td>${formatDate(t.data)}</td>
      <td>${formatMoney(t.valor)}</td>
    `
    tbodyDash.appendChild(tr)
  }
}

// BUSCAR E MOSTRAR METAS
async function getGoals() {
  let url = API + '/goals'
  let response = await fetch(url)
  let data = await response.json()

  console.log('goals:', data)

  todasMetas = data
  renderGoals(data)
}

function renderGoals(list) {
  let container = document.getElementById('goalsGrid')
  let containerDash = document.getElementById('dashboardGoals')

  container.innerHTML = ''
  containerDash.innerHTML = ''

  if (list.length === 0) {
    let msg = '<p class="empty-msg">Nenhuma meta cadastrada</p>'
    container.innerHTML = msg
    containerDash.innerHTML = msg
    return
  }

  for (let g of list) {
    let objetivo = parseFloat(g.valor_de_objetivo)
    let atual = parseFloat(g.valor_atual)

    // Evita divisão por zero / NaN caso o objetivo seja 0
    let pct = objetivo > 0 ? Math.round((atual / objetivo) * 100) : 0
    pct = Math.min(Math.max(pct, 0), 100)

    let div = document.createElement('div')
    div.classList.add('goal-card')

    div.innerHTML = `
      <p class="goal-title">${escapeHtml(g.titulo)}</p>
      <p class="goal-prazo">Prazo: ${formatDate(g.prazo_final)}</p>
      <div class="goal-values">
        <span>Atual: <strong>${formatMoney(atual)}</strong></span>
        <span>Meta: <strong>${formatMoney(objetivo)}</strong></span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
      <p class="goal-percent">${pct}% concluído</p>
    `

    container.appendChild(div)
    containerDash.appendChild(div.cloneNode(true))
  }
}

// CADASTRAR TRANSAÇÃO
async function createTransaction(event) {
  event.preventDefault()

  let categoria = document.getElementById('categoria').value
  let goal_id = categoria === 'Metas' ? document.getElementById('goal_id').value : null

  if (categoria === 'Metas' && !goal_id) {
    alert('Selecione a meta relacionada a esta transação')
    return
  }

  let body = {
    descricao: document.getElementById('descricao').value,
    valor: parseFloat(document.getElementById('valor').value),
    tipo: document.getElementById('tipo').value,
    categoria: categoria,
    data: document.getElementById('data').value,
    goal_id: goal_id
  }

  let response = await fetch(API + '/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  let data = await response.json()
  console.log('criado:', data)

  if (response.ok) {
    alert('Transação cadastrada com sucesso!')
    document.getElementById('transactionForm').reset()
    document.getElementById('goalSelect').style.display = 'none'
    getSummary()
    getTransactions()
    getGoals()
  } else {
    alert('Erro: ' + data.message)
  }
}

// CADASTRAR META
async function createGoal(event) {
  event.preventDefault()

  let body = {
    titulo: document.getElementById('titulo').value,
    valor_de_objetivo: parseFloat(document.getElementById('valor_de_objetivo').value),
    valor_atual: parseFloat(document.getElementById('valor_atual').value) || 0,
    prazo_final: document.getElementById('prazo_final').value
  }

  let response = await fetch(API + '/goals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })

  let data = await response.json()
  console.log('meta criada:', data)

  if (response.ok) {
    alert('Meta criada com sucesso!')
    document.getElementById('goalForm').reset()
    getGoals()
  } else {
    alert('Erro: ' + data.message)
  }
}

// FORMATAR MOEDA
function formatMoney(val) {
  let num = parseFloat(val) || 0
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// FORMATAR DATA
function formatDate(dateStr) {
  if (!dateStr) return 'Sem prazo'
  let d = new Date(dateStr)
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' })
}

// NAVEGAÇÃO
let navItems = document.querySelectorAll('.nav-item')
let pages = document.querySelectorAll('.page')
let pageTitles = {
  'dashboard': 'Dashboard',
  'transactions': 'Transações',
  'goals': 'Metas',
  'add-transaction': 'Nova Transação',
  'add-goal': 'Nova Meta',
  'settings': 'Configurações'
}

for (let item of navItems) {
  item.addEventListener('click', function(e) {
    e.preventDefault()

    let pageId = item.dataset.page

    for (let page of pages) page.classList.remove('active')
    for (let nav of navItems) nav.classList.remove('active')

    document.getElementById('page-' + pageId).classList.add('active')
    item.classList.add('active')
    document.getElementById('pageTitle').textContent = pageTitles[pageId]

    if (pageId === 'dashboard') {
      getSummary()
      getTransactions()
      getGoals()
    }
    if (pageId === 'transactions') getTransactions()
    if (pageId === 'goals') getGoals()
  })
}

document.getElementById('categoria').addEventListener('change', function() {
  let val = this.value

  let goalSelect = document.getElementById('goalSelect')

  if (val === 'Metas') {
    goalSelect.style.display = 'block'

    let select = document.getElementById('goal_id')
    select.innerHTML = '<option value="">Selecione a meta</option>'

    for (let g of todasMetas) {
      let option = document.createElement('option')
      option.value = g.id
      option.textContent = g.titulo
      select.appendChild(option)
    }

    // Se só tem uma meta, seleciona automaticamente
    if (todasMetas.length === 1) {
      select.value = todasMetas[0].id
    }

  } else {
    goalSelect.style.display = 'none'
  }
})

// BUSCA E FILTRO DE TRANSAÇÕES
document.getElementById('searchInput').addEventListener('input', applyTransactionFilters)
document.getElementById('filterTipo').addEventListener('change', applyTransactionFilters)

// SIDEBAR MOBILE
document.getElementById('hamburger').addEventListener('click', function() {
  document.getElementById('sidebar').classList.add('open')
  document.getElementById('overlay').classList.add('open')
})

document.getElementById('sidebarClose').addEventListener('click', function() {
  document.getElementById('sidebar').classList.remove('open')
  document.getElementById('overlay').classList.remove('open')
})

document.getElementById('overlay').addEventListener('click', function() {
  document.getElementById('sidebar').classList.remove('open')
  document.getElementById('overlay').classList.remove('open')
})

// EVENTOS DOS FORMULÁRIOS
document.getElementById('transactionForm').addEventListener('submit', createTransaction)
document.getElementById('goalForm').addEventListener('submit', createGoal)

// TEMA
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark')
  } else if (theme === 'light') {
    document.body.classList.remove('dark')
  } else {
    // sistema
    let prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    if (prefersDark) {
      document.body.classList.add('dark')
    } else {
      document.body.classList.remove('dark')
    }
  }

  // atualiza botão ativo
  for (let btn of document.querySelectorAll('.theme-btn')) {
    btn.classList.remove('active')
    if (btn.dataset.theme === theme) btn.classList.add('active')
  }

  localStorage.setItem('theme', theme)
}

for (let btn of document.querySelectorAll('.theme-btn')) {
  btn.addEventListener('click', function() {
    applyTheme(this.dataset.theme)
  })
}

// carrega tema salvo
let savedTheme = localStorage.getItem('theme') || 'light'
applyTheme(savedTheme)

// INICIAR
getSummary()
getTransactions()
getGoals()