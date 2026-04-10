"use client"

import { useEffect, useState } from "react"

interface Cliente {
  id: number | string
  nome?: string
  name?: string
  email?: string
  telefone?: string
}

interface Produto {
  id: number | string
  nome?: string
  name?: string
  preco?: number
  descricao?: string
}

interface Pedido {
  id: number | string
  cliente?: string
  total?: number
  status?: string
  observacao?: string
}

function createErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  if (typeof error === "string") return error
  return "Erro desconhecido"
}

export default function Home() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null)
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null)
  const [clienteForm, setClienteForm] = useState<Partial<Cliente>>({})
  const [produtoForm, setProdutoForm] = useState<Partial<Produto>>({})
  const [pedidoForm, setPedidoForm] = useState<Partial<Pedido>>({})

  const fetchTable = async <T extends { id: number | string }>(table: string) => {
    const response = await fetch(`/api/${table}`)
    if (!response.ok) throw new Error(`Failed to fetch ${table}`)
    return response.json() as Promise<T[]>
  }

  const createItem = async (table: string, data: any) => {
    const response = await fetch(`/api/${table}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error(`Failed to create ${table.slice(0, -1)}`)
    return response.json()
  }

  const updateItem = async (table: string, id: string | number, data: any) => {
    const response = await fetch(`/api/${table}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error(`Failed to update ${table.slice(0, -1)}`)
    return response.json()
  }

  const deleteItem = async (table: string, id: string | number) => {
    const response = await fetch(`/api/${table}/${id}`, { method: "DELETE" })
    if (!response.ok) throw new Error(`Failed to delete ${table.slice(0, -1)}`)
    return response.json()
  }

  const loadData = async () => {
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const [cliData, prodData, pedData] = await Promise.all([
        fetchTable<Cliente>("clientes"),
        fetchTable<Produto>("produtos"),
        fetchTable<Pedido>("pedidos")
      ])

      setClientes(cliData)
      setProdutos(prodData)
      setPedidos(pedData)
      setSelectedCliente(null)
      setSelectedProduto(null)
      setSelectedPedido(null)
      setClienteForm({})
      setProdutoForm({})
      setPedidoForm({})
    } catch (error) {
      console.error("Error loading data:", error)
      setErrorMessage("Não foi possível carregar os dados. Verifique a conexão com o Supabase.")
    } finally {
      setLoading(false)
    }
  }

  const handleFormError = (error: unknown) => {
    const message = createErrorMessage(error)
    console.error(message)
    setErrorMessage(message)
    setSuccessMessage(null)
  }

  const saveCliente = async () => {
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      if (selectedCliente && selectedCliente.id) {
        await updateItem("clientes", selectedCliente.id, {
          nome: clienteForm.nome,
          email: clienteForm.email,
          telefone: clienteForm.telefone
        })
        setSuccessMessage("Cliente atualizado com sucesso.")
      } else {
        await createItem("clientes", {
          nome: clienteForm.nome,
          email: clienteForm.email,
          telefone: clienteForm.telefone
        })
        setSuccessMessage("Cliente criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const saveProduto = async () => {
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      if (selectedProduto && selectedProduto.id) {
        await updateItem("produtos", selectedProduto.id, {
          nome: produtoForm.nome,
          preco: produtoForm.preco,
          descricao: produtoForm.descricao
        })
        setSuccessMessage("Produto atualizado com sucesso.")
      } else {
        await createItem("produtos", {
          nome: produtoForm.nome,
          preco: produtoForm.preco,
          descricao: produtoForm.descricao
        })
        setSuccessMessage("Produto criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const savePedido = async () => {
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      if (selectedPedido && selectedPedido.id) {
        await updateItem("pedidos", selectedPedido.id, {
          cliente: pedidoForm.cliente,
          total: pedidoForm.total,
          status: pedidoForm.status,
          observacao: pedidoForm.observacao
        })
        setSuccessMessage("Pedido atualizado com sucesso.")
      } else {
        await createItem("pedidos", {
          cliente: pedidoForm.cliente,
          total: pedidoForm.total,
          status: pedidoForm.status,
          observacao: pedidoForm.observacao
        })
        setSuccessMessage("Pedido criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const deleteCliente = async (cliente: Cliente) => {
    if (!window.confirm(`Remover cliente ${cliente.nome || cliente.name || cliente.id}?`)) return
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteItem("clientes", cliente.id)
      setSuccessMessage("Cliente removido com sucesso.")
      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const deleteProduto = async (produto: Produto) => {
    if (!window.confirm(`Remover produto ${produto.nome || produto.name || produto.id}?`)) return
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteItem("produtos", produto.id)
      setSuccessMessage("Produto removido com sucesso.")
      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const deletePedido = async (pedido: Pedido) => {
    if (!window.confirm(`Remover pedido #${pedido.id}?`)) return
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await deleteItem("pedidos", pedido.id)
      setSuccessMessage("Pedido removido com sucesso.")
      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const startEditCliente = (cli: Cliente) => {
    setSelectedCliente(cli)
    setClienteForm({
      nome: cli.nome ?? cli.name,
      email: cli.email,
      telefone: cli.telefone
    })
  }

  const startEditProduto = (prod: Produto) => {
    setSelectedProduto(prod)
    setProdutoForm({
      nome: prod.nome ?? prod.name,
      preco: prod.preco,
      descricao: prod.descricao
    })
  }

  const startEditPedido = (pedido: Pedido) => {
    setSelectedPedido(pedido)
    setPedidoForm({
      cliente: pedido.cliente,
      total: pedido.total,
      status: pedido.status,
      observacao: pedido.observacao
    })
  }

  const clearForms = () => {
    setSelectedCliente(null)
    setSelectedProduto(null)
    setSelectedPedido(null)
    setClienteForm({})
    setProdutoForm({})
    setPedidoForm({})
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  useEffect(() => {
    loadData()
  }, [])

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Sistema de Gestão</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="rounded bg-blue-500 px-4 py-2 text-white shadow-sm transition hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Atualizando..." : "Atualizar Dados"}
        </button>
        <button
          type="button"
          onClick={clearForms}
          className="rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-100"
        >
          Limpar seleção
        </button>
      </div>

      {errorMessage ? (
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-red-700">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="mb-4 rounded border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-700">
          {successMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Clientes</h2>
              <span className="text-sm text-slate-500">{clientes.length} registrados</span>
            </div>
            <ul className="mt-4 space-y-3">
              {clientes.map((cli) => (
                <li key={`${cli.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{cli.nome || cli.name || "Cliente sem nome"}</p>
                    <p className="text-sm text-slate-600">{cli.email || "E-mail não informado"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditCliente(cli)}
                      className="rounded bg-sky-500 px-3 py-1 text-sm text-white hover:bg-sky-600"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCliente(cli)}
                      className="rounded bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
                    >
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Produtos</h2>
              <span className="text-sm text-slate-500">{produtos.length} registrados</span>
            </div>
            <ul className="mt-4 space-y-3">
              {produtos.map((prod) => (
                <li key={`${prod.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{prod.nome || prod.name || "Produto sem nome"}</p>
                    <p className="text-sm text-slate-600">{prod.preco != null ? `R$ ${prod.preco}` : "Preço não informado"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditProduto(prod)}
                      className="rounded bg-emerald-500 px-3 py-1 text-sm text-white hover:bg-emerald-600"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduto(prod)}
                      className="rounded bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
                    >
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Pedidos</h2>
              <span className="text-sm text-slate-500">{pedidos.length} registrados</span>
            </div>
            <ul className="mt-4 space-y-3">
              {pedidos.map((ped) => (
                <li key={`${ped.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">Pedido #{ped.id}</p>
                    <p className="text-sm text-slate-600">{ped.cliente || "Cliente não informado"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPedido(ped)}
                      className="rounded bg-violet-500 px-3 py-1 text-sm text-white hover:bg-violet-600"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePedido(ped)}
                      className="rounded bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
                    >
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xl font-semibold mb-3">Formulários</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Cliente</h3>
                <div className="space-y-3">
                  <input
                    value={clienteForm.nome ?? ""}
                    onChange={(event) => setClienteForm({ ...clienteForm, nome: event.target.value })}
                    placeholder="Nome"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <input
                    value={clienteForm.email ?? ""}
                    onChange={(event) => setClienteForm({ ...clienteForm, email: event.target.value })}
                    placeholder="E-mail"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <input
                    value={clienteForm.telefone ?? ""}
                    onChange={(event) => setClienteForm({ ...clienteForm, telefone: event.target.value })}
                    placeholder="Telefone"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={saveCliente}
                      disabled={loading}
                      className="rounded bg-sky-500 px-4 py-2 text-white hover:bg-sky-600 disabled:opacity-50"
                    >
                      {selectedCliente ? "Atualizar Cliente" : "Criar Cliente"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCliente(null)
                        setClienteForm({})
                      }}
                      className="rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-2">Produto</h3>
                <div className="space-y-3">
                  <input
                    value={produtoForm.nome ?? ""}
                    onChange={(event) => setProdutoForm({ ...produtoForm, nome: event.target.value })}
                    placeholder="Nome do produto"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    value={produtoForm.preco ?? ""}
                    onChange={(event) => setProdutoForm({ ...produtoForm, preco: event.target.value ? Number(event.target.value) : undefined })}
                    placeholder="Preço"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <textarea
                    value={produtoForm.descricao ?? ""}
                    onChange={(event) => setProdutoForm({ ...produtoForm, descricao: event.target.value })}
                    placeholder="Descrição"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={saveProduto}
                      disabled={loading}
                      className="rounded bg-emerald-500 px-4 py-2 text-white hover:bg-emerald-600 disabled:opacity-50"
                    >
                      {selectedProduto ? "Atualizar Produto" : "Criar Produto"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduto(null)
                        setProdutoForm({})
                      }}
                      className="rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-2">Pedido</h3>
                <div className="space-y-3">
                  <input
                    value={pedidoForm.cliente ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, cliente: event.target.value })}
                    placeholder="Cliente"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    value={pedidoForm.total ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, total: event.target.value ? Number(event.target.value) : undefined })}
                    placeholder="Total"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <input
                    value={pedidoForm.status ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, status: event.target.value })}
                    placeholder="Status"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  <textarea
                    value={pedidoForm.observacao ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, observacao: event.target.value })}
                    placeholder="Observação"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={savePedido}
                      disabled={loading}
                      className="rounded bg-violet-500 px-4 py-2 text-white hover:bg-violet-600 disabled:opacity-50"
                    >
                      {selectedPedido ? "Atualizar Pedido" : "Criar Pedido"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPedido(null)
                        setPedidoForm({})
                      }}
                      className="rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

