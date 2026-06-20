import { database } from './database.js'

export class FinanceRepository {
  constructor(database) {
    this.database = database
  }

  async getAllTransactions() {
    try {
      const sql = 'SELECT * FROM transactions ORDER BY data DESC, id DESC'
      const result = await this.database.query(sql)
      return result.rows
    } catch (erro) {
      return { error: erro.message }
    }
  }

  async getTransactionById(id) {
    try {
      const sql = 'SELECT * FROM transactions WHERE id = $1'
      const result = await this.database.query(sql, [id])
      return result.rows[0] || null
    } catch (erro) {
      return { error: erro.message }
    }
  }

  async getSummary() {
    try {
      const sql = `
        SELECT
          COALESCE(SUM(CASE WHEN tipo = 'income' THEN valor ELSE 0 END), 0) AS total_receitas,
          COALESCE(SUM(CASE WHEN tipo = 'expense' THEN valor ELSE 0 END), 0) AS total_despesas,
          COALESCE(SUM(CASE WHEN tipo = 'income' THEN valor ELSE -valor END), 0) AS saldo
        FROM transactions
      `
      const result = await this.database.query(sql)
      return result.rows[0]
    } catch (erro) {
      return { error: erro.message }
    }
  }

  // Cria a transação e, se for categoria "Metas", atualiza a meta na mesma
  // transação do banco (BEGIN/COMMIT/ROLLBACK) para garantir consistência.
  async createTransaction({ descricao, valor, tipo, categoria, data, goal_id }) {
    const client = await this.database.connect()

    try {
      await client.query('BEGIN')

      const insertSql = `
        INSERT INTO transactions (descricao, valor, tipo, categoria, data)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `
      const insertResult = await client.query(insertSql, [descricao, valor, tipo, categoria, data])
      const transaction = insertResult.rows[0]

      let goal = null

      if (categoria === 'Metas' && goal_id) {
        const updateSql = `
          UPDATE goals
          SET valor_atual = valor_atual + $1
          WHERE id = $2
          RETURNING *
        `
        const updateResult = await client.query(updateSql, [valor, goal_id])

        if (updateResult.rowCount === 0) {
          throw new Error('Meta informada não foi encontrada')
        }

        goal = updateResult.rows[0]
      }

      await client.query('COMMIT')

      return { transaction, goal }
    } catch (erro) {
      await client.query('ROLLBACK')
      return { error: erro.message }
    } finally {
      client.release()
    }
  }

  async getAllGoals() {
    try {
      const sql = 'SELECT * FROM goals ORDER BY prazo_final ASC'
      const result = await this.database.query(sql)
      return result.rows
    } catch (erro) {
      return { error: erro.message }
    }
  }

  async createGoal({ titulo, valor_de_objetivo, valor_atual, prazo_final }) {
    try {
      const sql = `
        INSERT INTO goals (titulo, valor_de_objetivo, valor_atual, prazo_final)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `
      const result = await this.database.query(sql, [titulo, valor_de_objetivo, valor_atual, prazo_final])
      return result.rows[0]
    } catch (erro) {
      return { error: erro.message }
    }
  }
}