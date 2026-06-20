import { database } from './database.js'
import { FinanceRepository } from './repository.js'

const financeRep = new FinanceRepository(database)

const TIPOS_VALIDOS = ['income', 'expense']

// TRANSACTIONS
export async function getAllTransactions(request, response) {
  const result = await financeRep.getAllTransactions()

  if (result.error) return response.status(500).json(result.error)

  response.status(200).json(result)
}

export async function getTransactionById(request, response) {
  const id = request.params.id

  const result = await financeRep.getTransactionById(id)

  if (result && result.error) return response.status(500).json(result.error)
  if (!result) return response.status(404).json({ message: 'Transação não encontrada' })

  response.status(200).json(result)
}

export async function getSummary(request, response) {
  const result = await financeRep.getSummary()

  if (result.error) return response.status(500).json(result.error)

  response.status(200).json(result)
}

export async function createTransaction(request, response) {
  const { descricao, valor, tipo, categoria, data, goal_id } = request.body

  if (!descricao || valor === undefined || valor === null || !tipo || !categoria || !data) {
    return response.status(400).json({ message: 'Todos os campos são obrigatórios' })
  }

  const valorNumerico = Number(valor)

  if (Number.isNaN(valorNumerico) || valorNumerico <= 0) {
    return response.status(400).json({ message: 'O valor deve ser um número maior que zero' })
  }

  if (!TIPOS_VALIDOS.includes(tipo)) {
    return response.status(400).json({ message: "O campo 'tipo' deve ser 'income' ou 'expense'" })
  }

  // Se a categoria for Metas, é obrigatório informar a meta relacionada
  if (categoria === 'Metas' && !goal_id) {
    return response.status(400).json({ message: 'Selecione a meta relacionada a esta transação' })
  }

  const result = await financeRep.createTransaction({
    descricao,
    valor: valorNumerico,
    tipo,
    categoria,
    data,
    goal_id: categoria === 'Metas' ? goal_id : null
  })

  if (result.error) return response.status(500).json(result.error)

  response.status(201).json(result)
}

// GOALS
export async function getAllGoals(request, response) {
  const result = await financeRep.getAllGoals()

  if (result.error) return response.status(500).json(result.error)

  response.status(200).json(result)
}

export async function createGoal(request, response) {
  const { titulo, valor_de_objetivo, valor_atual, prazo_final } = request.body

  if (!titulo || valor_de_objetivo === undefined || valor_de_objetivo === null) {
    return response.status(400).json({ message: 'titulo e valor_de_objetivo são obrigatórios' })
  }

  const objetivoNumerico = Number(valor_de_objetivo)
  const atualNumerico = Number(valor_atual ?? 0)

  if (Number.isNaN(objetivoNumerico) || objetivoNumerico <= 0) {
    return response.status(400).json({ message: 'O valor objetivo deve ser um número maior que zero' })
  }

  if (Number.isNaN(atualNumerico) || atualNumerico < 0) {
    return response.status(400).json({ message: 'O valor atual deve ser um número maior ou igual a zero' })
  }

  const result = await financeRep.createGoal({
    titulo,
    valor_de_objetivo: objetivoNumerico,
    valor_atual: atualNumerico,
    prazo_final: prazo_final || null
  })

  if (result.error) return response.status(500).json(result.error)

  response.status(201).json(result)
}