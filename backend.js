// backend.js - Funções para integração com Supabase
const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'your_supabase_url'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your_anon_key'
const supabase = createClient(supabaseUrl, supabaseKey)

const DB = globalThis.DB || (globalThis.DB = {})

function validateTable(table) {
  if (typeof table !== 'string' || table.trim().length === 0) {
    throw new Error('Nome da tabela inválido')
  }
}

async function buscarDados(table) {
  validateTable(table)
  const { data, error } = await supabase.from(table).select('*')
  if (error) throw error
  return data || []
}

async function inserirDados(table, dados) {
  validateTable(table)
  if (dados == null || typeof dados !== 'object') {
    throw new Error('Dados inválidos para inserção')
  }

  const { data, error } = await supabase.from(table).insert(dados)
  if (error) throw error
  return data || []
}

async function carregarDados() {
  console.warn('Fallback carregarDados chamado')
  return false
}

async function loadDataFromSupabase() {
  try {
    DB.cli = await buscarDados('clientes')
    DB.prod = await buscarDados('produtos')
    DB.ped = await buscarDados('pedidos')
    return true
  } catch (error) {
    console.error('Error loading data:', error)
    if (typeof carregarDados === 'function') return carregarDados()
    return false
  }
}

async function saveDataToSupabase() {
  console.warn('saveDataToSupabase() não possui dados específicos para sincronizar. Use salvarCliente, salvarProduto ou salvarPedido.')
  return true
}

async function salvarCliente(cli) {
  try {
    return await inserirDados('clientes', cli)
  } catch (error) {
    console.error('Error saving client:', error)
    throw error
  }
}

async function salvarProduto(prod) {
  try {
    return await inserirDados('produtos', prod)
  } catch (error) {
    console.error('Error saving product:', error)
    throw error
  }
}

async function salvarPedido(ped) {
  try {
    return await inserirDados('pedidos', ped)
  } catch (error) {
    console.error('Error saving order:', error)
    throw error
  }
}

if (typeof globalThis !== 'undefined' && typeof window !== 'undefined') {
  window.loadDataFromSupabase = loadDataFromSupabase
  window.saveDataToSupabase = saveDataToSupabase
  window.salvarCliente = salvarCliente
  window.salvarProduto = salvarProduto
  window.salvarPedido = salvarPedido
}

module.exports = {
  loadDataFromSupabase,
  saveDataToSupabase,
  salvarCliente,
  salvarProduto,
  salvarPedido,
}
