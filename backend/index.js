import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getAllTransactions, getTransactionById, getSummary, createTransaction, getAllGoals, createGoal } from './controller.js'

const server = express()
const PORT = process.env.PORT || 8080

server.use(cors())
server.use(express.json())

// Transactions
server.get('/transactions/summary', getSummary)
server.get('/transactions/:id', getTransactionById)
server.get('/transactions', getAllTransactions)
server.post('/transactions', createTransaction)

// Goals
server.get('/goals', getAllGoals)
server.post('/goals', createGoal)


server.listen(PORT, () => console.log(`SERVER ON - http://localhost:${PORT}`))