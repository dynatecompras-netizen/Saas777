"use client"

import { useEffect, useState } from "react"
import { z } from "zod"
import { supabase } from "@/lib/supabase"
// import toast from "react-hot-toast"

const clienteSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido").optional().or(z.literal("")),
  telefone: z.string().optional(),
  foto: z.string().optional(),
})

const produtoSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  preco: z.number().min(0, "Preço deve ser positivo").optional(),
  descricao: z.string().optional(),
})

const pedidoSchema = z.object({
  clienteId: z.string().min(1, "Cliente é obrigatório"),
  total: z.number().min(0, "Total deve ser positivo").optional(),
  status: z.string().optional(),
  observacao: z.string().optional(),
  itens: z.number().optional(),
  assignedUserId: z.string().optional(),
  assignedUserName: z.string().optional(),
  transferredFrom: z.string().optional(),
  itensData: z.array(z.object({
    cod: z.string(),
    desc: z.string(),
    qtd: z.number(),
    vu: z.number(),
    tot: z.number(),
    ncm: z.string().optional(),
    un: z.string().optional()
  })).optional()
})

interface Cliente {
  id: number | string
  nome: string
  email?: string
  telefone?: string
  foto?: string
}

interface Produto {
  id: number | string
  nome: string
  preco?: number
  descricao?: string
}

interface PedidoItem {
  cod: string
  desc: string
  qtd: number
  vu: number
  tot: number
  ncm?: string
  un?: string
}

interface Pedido {
  id: number | string
  clienteId: number | string
  total?: number
  status?: string
  observacao?: string
  itens?: number
  assignedUserId?: number | string
  assignedUserName?: string
  transferredFrom?: string
  itensData?: PedidoItem[]
}

interface Usuario {
  id: number | string
  nome: string
  email?: string
  telefone?: string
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
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null)
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null)
  const [clienteForm, setClienteForm] = useState<Partial<Cliente>>({})
  const [produtoForm, setProdutoForm] = useState<Partial<Produto>>({})
  const [pedidoForm, setPedidoForm] = useState<Partial<Pedido>>({})
  const [pedidoItems, setPedidoItems] = useState<PedidoItem[]>([])
  const [selectedProductForOrder, setSelectedProductForOrder] = useState<Produto | null>(null)
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const [itemQuantity, setItemQuantity] = useState(1)
  const [itemPrice, setItemPrice] = useState(0)
  const [savingCliente, setSavingCliente] = useState(false)
  const [savingProduto, setSavingProduto] = useState(false)
  const [savingPedido, setSavingPedido] = useState(false)
  const [clienteFotoFile, setClienteFotoFile] = useState<File | null>(null)
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState("")
  const [isObsModalOpen, setIsObsModalOpen] = useState(false)
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)
  const [selectedTransferUser, setSelectedTransferUser] = useState<Usuario | null>(null)
  const [transferSearchTerm, setTransferSearchTerm] = useState("")
  const [obsData, setObsData] = useState({ nota: "", frete: "", transportadora: "", telefone: "", prazo: "" })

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

    try {
      const [cliData, prodData, pedData] = await Promise.all([
        fetchTable<Cliente>("clientes"),
        fetchTable<Produto>("produtos"),
        fetchTable<Pedido>("pedidos")
      ])

      setClientes(cliData)
      setProdutos(prodData)
      setPedidos(pedData)

      const { data: userData, error: userError } = await supabase.from('usuarios').select('*')
      if (!userError && userData) {
        setUsuarios(userData as Usuario[])
      } else {
        console.warn('Não foi possível carregar usuários:', userError)
      }

      setSelectedCliente(null)
      setSelectedProduto(null)
      setSelectedPedido(null)
      setClienteForm({})
      setProdutoForm({})
      setPedidoForm({})
      setPedidoItems([])
      setSelectedProductForOrder(null)
      setProductSearchTerm("")
      setItemQuantity(1)
      setItemPrice(0)
    } catch (error) {
      console.error("Error loading data:", error)
      console.error("Não foi possível carregar os dados. Verifique a conexão com o Supabase.")
    } finally {
      setLoading(false)
    }
  }

  const handleFormError = (error: unknown) => {
    const message = createErrorMessage(error)
    console.error(message)
    console.error(message)
  }

  const saveCliente = async () => {
    setSavingCliente(true)

    try {
      let fotoUrl = clienteForm.foto
      if (clienteFotoFile) {
        const fileName = `${Date.now()}-${clienteFotoFile.name}`
        const { data, error } = await supabase.storage.from('fotos').upload(fileName, clienteFotoFile)
        if (error) throw error
        fotoUrl = supabase.storage.from('fotos').getPublicUrl(fileName).data.publicUrl
      }

      const validated = clienteSchema.parse({
        ...clienteForm,
        foto: fotoUrl,
      })
      if (selectedCliente && selectedCliente.id) {
        await updateItem("clientes", selectedCliente.id, validated)
        console.log("Cliente atualizado com sucesso.")
      } else {
        await createItem("clientes", validated)
        console.log("Cliente criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error(error.issues.map((e: z.ZodIssue) => e.message).join(", "))
      } else {
        console.error("Erro ao salvar cliente.")
      }
    } finally {
      setSavingCliente(false)
    }
  }

  const saveProduto = async () => {
    setSavingProduto(true)

    try {
      const validated = produtoSchema.parse({
        ...produtoForm,
        preco: produtoForm.preco ? Number(produtoForm.preco) : undefined
      })
      if (selectedProduto && selectedProduto.id) {
        await updateItem("produtos", selectedProduto.id, validated)
        console.log("Produto atualizado com sucesso.")
      } else {
        await createItem("produtos", validated)
        console.log("Produto criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error(error.issues.map((e: z.ZodIssue) => e.message).join(", "))
      } else {
        console.error("Erro ao salvar produto.")
      }
    } finally {
      setSavingProduto(false)
    }
  }

  const savePedido = async () => {
    if (!pedidoItems.length) {
      console.error("Adicione ao menos um item ao pedido.")
      return
    }

    setSavingPedido(true)

    try {
      const total = pedidoItems.reduce((sum, item) => sum + item.tot, 0)
      const validated = pedidoSchema.parse({
        ...pedidoForm,
        total: total,
        itens: pedidoItems.length,
        itensData: pedidoItems
      })
      if (selectedPedido && selectedPedido.id) {
        await updateItem("pedidos", selectedPedido.id, validated)
        console.log("Pedido atualizado com sucesso.")
      } else {
        await createItem("pedidos", validated)
        console.log("Pedido criado com sucesso.")
      }

      await loadData()
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error(error.issues.map((e: z.ZodIssue) => e.message).join(", "))
      } else {
        console.error("Erro ao salvar pedido.")
      }
    } finally {
      setSavingPedido(false)
    }
  }

  const deleteCliente = async (cliente: Cliente) => {
    if (!window.confirm(`Remover cliente ${cliente.nome}?`)) return
    setLoading(true)

    try {
      await deleteItem("clientes", cliente.id)
      console.log("Cliente removido com sucesso.")
      await loadData()
    } catch (error) {
      handleFormError(error)
    } finally {
      setLoading(false)
    }
  }

  const deleteProduto = async (produto: Produto) => {
    if (!window.confirm(`Remover produto ${produto.nome}?`)) return
    setLoading(true)

    try {
      await deleteItem("produtos", produto.id)
      console.log("Produto removido com sucesso.")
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

    try {
      await deleteItem("pedidos", pedido.id)
      console.log("Pedido removido com sucesso.")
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
      nome: cli.nome,
      email: cli.email,
      telefone: cli.telefone,
      foto: cli.foto,
    })
    setClienteFotoFile(null)
  }

  const startEditProduto = (prod: Produto) => {
    setSelectedProduto(prod)
    setProdutoForm({
      nome: prod.nome,
      preco: prod.preco,
      descricao: prod.descricao
    })
  }

  const startEditPedido = (pedido: Pedido) => {
    setSelectedPedido(pedido)
    setPedidoForm({
      clienteId: pedido.clienteId,
      total: pedido.total,
      status: pedido.status,
      observacao: pedido.observacao,
      assignedUserId: pedido.assignedUserId,
      assignedUserName: pedido.assignedUserName,
      transferredFrom: pedido.transferredFrom
    })
    setPedidoItems(pedido.itensData || [])
    const assignedUser = usuarios.find(u => String(u.id) === String(pedido.assignedUserId))
    setSelectedTransferUser(assignedUser || null)
  }

  const clearForms = () => {
    setSelectedCliente(null)
    setSelectedProduto(null)
    setSelectedPedido(null)
    setClienteForm({})
    setProdutoForm({})
    setPedidoForm({})
    setPedidoItems([])
    setSelectedProductForOrder(null)
    setProductSearchTerm("")
    setItemQuantity(1)
    setItemPrice(0)
    setClienteFotoFile(null)
    setSelectedTransferUser(null)
    setTransferSearchTerm("")
  }

  const addItemToPedido = () => {
    console.log("addItemToPedido called", { selectedProductForOrder, itemQuantity, itemPrice })
    
    if (!selectedProductForOrder) {
      console.error("Selecione um produto.")
      return
    }
    if (itemQuantity <= 0) {
      console.error("Quantidade deve ser maior que zero.")
      return
    }
    if (itemPrice < 0) {
      console.error("Preço deve ser positivo.")
      return
    }

    const newItem: PedidoItem = {
      cod: String(selectedProductForOrder.id),
      desc: selectedProductForOrder.nome,
      qtd: itemQuantity,
      vu: itemPrice || (selectedProductForOrder.preco || 0),
      tot: itemQuantity * (itemPrice || (selectedProductForOrder.preco || 0)),
      ncm: "",
      un: "UN"
    }

    console.log("Adding item:", newItem)
    setPedidoItems([...pedidoItems, newItem])
    setSelectedProductForOrder(null)
    setProductSearchTerm("")
    setItemQuantity(1)
    setItemPrice(0)
  }

  const removeItemFromPedido = (index: number) => {
    setPedidoItems(pedidoItems.filter((_, i) => i !== index))
  }

  const transferPedido = async () => {
    if (!selectedPedido) {
      console.error("Selecione um pedido para transferir.")
      return
    }
    if (!selectedTransferUser) {
      console.error("Selecione um usuário para transferir o pedido.")
      return
    }

    const updatedPedido = {
      ...pedidoForm,
      assignedUserId: String(selectedTransferUser.id),
      assignedUserName: selectedTransferUser.nome,
      transferredFrom: selectedPedido.assignedUserName || selectedPedido.clienteId?.toString() || "usuário anterior",
      itens: pedidoItems.length,
      itensData: pedidoItems,
      total: pedidoItems.reduce((sum, item) => sum + item.tot, 0)
    }

    try {
      if (selectedPedido.id) {
        await updateItem("pedidos", selectedPedido.id, updatedPedido)
        console.log(`Pedido #${selectedPedido.id} transferido para ${selectedTransferUser.nome}`)
      }
      setPedidoForm(updatedPedido)
      await loadData()
      setIsTransferModalOpen(false)
    } catch (error) {
      console.error("Erro ao transferir pedido.", error)
    }
  }

  const filteredProducts = produtos
    .filter(prod =>
      prod.nome.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
      String(prod.id).toLowerCase().includes(productSearchTerm.toLowerCase())
    )
    .slice(0, 10)

  const mapPedidoToPrintFormat = (pedido: Pedido, clientes: Cliente[]) => {
    const cliente = clientes.find(c => c.id === pedido.clienteId);
    const mappedProducts = (pedido.itensData || []).map(item => ({
      name: item.desc,
      quantity: item.qtd,
      price: item.vu,
      total: item.tot
    }));

    return {
      id: pedido.id,
      clientName: cliente?.nome || 'Cliente não informado',
      clientCode: cliente?.id?.toString() || '',
      date: new Date().toLocaleDateString('pt-BR'),
      deliveryDate: '',
      paymentInfo: '',
      transport: '',
      total: pedido.total || 0,
      products: mappedProducts
    };
  };

  const handlePrintPedido = (pedido: Pedido, type: 'factory' | 'office') => {
    if (!pedido.itensData || !pedido.itensData.length) {
      alert('Este pedido não possui itens para imprimir.');
      return;
    }

    const printData = mapPedidoToPrintFormat(pedido, clientes);
    console.log('Dados para impressão:', printData);

    // Para integração com o sistema de impressão existente
    // Como estamos em Next.js, vamos tentar acessar as funções globais
    if (typeof window !== 'undefined' && (window as any).handlePrint) {
      (window as any).handlePrint(printData, type);
    } else {
      console.error('Sistema de impressão não disponível');
      alert('Erro: Sistema de impressão não carregado. Certifique-se de que os arquivos do sistema antigo estão disponíveis.');
    }
  };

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

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <section className="rounded border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Clientes</h2>
              <span className="text-sm text-slate-500">{clientes.length} registrados</span>
            </div>
            <ul className="mt-4 space-y-3">
              {clientes.map((cli: Cliente) => (
                <li key={`${cli.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {cli.foto && (
                      <img src={cli.foto} alt="Foto de perfil" className="w-12 h-12 object-cover rounded-full" />
                    )}
                    <div>
                      <p className="font-medium">{cli.nome || "Cliente sem nome"}</p>
                      <p className="text-sm text-slate-600">{cli.email || "E-mail não informado"}</p>
                    </div>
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
              {produtos.map((prod: Produto) => (
                <li key={`${prod.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{prod.nome || "Produto sem nome"}</p>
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
              {pedidos.map((ped: Pedido) => (
                <li key={`${ped.id}`} className="flex flex-col gap-2 rounded border border-slate-100 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">Pedido #{ped.id}</p>
                    <p className="text-sm text-slate-600">{clientes.find((c: Cliente) => c.id === ped.clienteId)?.nome || "Cliente não informado"}</p>
                    <p className="text-sm text-slate-600">{ped.itens || 0} itens - Total: R$ {(ped.total || 0).toFixed(2)}</p>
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
                      onClick={() => handlePrintPedido(ped, 'factory')}
                      className="rounded bg-blue-500 px-3 py-1 text-sm text-white hover:bg-blue-600"
                      title="Imprimir Ordem de Produção"
                    >
                      🖨 Fábrica
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintPedido(ped, 'office')}
                      className="rounded bg-green-500 px-3 py-1 text-sm text-white hover:bg-green-600"
                      title="Imprimir Pedido Comercial"
                    >
                      🖨 Escritório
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
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => setClienteFotoFile(event.target.files?.[0] || null)}
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  {clienteForm.foto && (
                    <img src={clienteForm.foto} alt="Foto de perfil" className="w-20 h-20 object-cover rounded" />
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={saveCliente}
                      disabled={savingCliente}
                      className="rounded bg-sky-500 px-4 py-2 text-white hover:bg-sky-600 disabled:opacity-50"
                    >
                      {savingCliente ? "Salvando..." : selectedCliente ? "Atualizar Cliente" : "Criar Cliente"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCliente(null)
                        setClienteForm({})
                        setClienteFotoFile(null)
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
                      disabled={savingProduto}
                      className="rounded bg-emerald-500 px-4 py-2 text-white hover:bg-emerald-600 disabled:opacity-50"
                    >
                      {savingProduto ? "Salvando..." : selectedProduto ? "Atualizar Produto" : "Criar Produto"}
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
                  <select
                    value={pedidoForm.clienteId ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, clienteId: event.target.value })}
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((cli: Cliente) => (
                      <option key={cli.id} value={cli.id}>{cli.nome}</option>
                    ))}
                  </select>

                  <div>
                    <h4 className="text-md font-medium mb-2">Adicionar Produto</h4>
                    <div className="space-y-2">
                      <div className="relative">
                        <input
                          value={productSearchTerm}
                          onChange={(event) => setProductSearchTerm(event.target.value)}
                          placeholder="Buscar produto..."
                          className="w-full rounded border border-slate-300 px-3 py-2"
                          autoComplete="off"
                        />
                        {productSearchTerm && filteredProducts.length > 0 && (
                          <div className="absolute left-0 right-0 z-50 max-h-64 overflow-y-auto border border-slate-300 rounded bg-white shadow-lg">
                            {filteredProducts.map((prod: Produto) => (
                              <div
                                key={prod.id}
                                onMouseDown={() => {
                                  setSelectedProductForOrder(prod)
                                  setItemPrice(prod.preco || 0)
                                  setProductSearchTerm(prod.nome)
                                }}
                                className="px-3 py-2 hover:bg-blue-100 cursor-pointer border-b border-slate-100 last:border-b-0 transition-colors"
                              >
                                <div className="font-medium">{prod.nome}</div>
                                <div className="text-sm text-slate-600">{prod.preco ? `R$ ${prod.preco}` : "Preço não informado"}</div>
                              </div>
                            ))}
                          </div>
                        )}
                        {productSearchTerm && filteredProducts.length === 0 && (
                          <div className="absolute left-0 right-0 z-50 px-3 py-2 text-slate-500 text-sm border border-slate-300 rounded bg-slate-50">
                            Nenhum produto encontrado
                          </div>
                        )}
                      </div>
                      {selectedProductForOrder && (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            value={itemQuantity}
                            onChange={(event) => setItemQuantity(Number(event.target.value))}
                            placeholder="Qtd"
                            className="w-20 rounded border border-slate-300 px-3 py-2"
                          />
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={itemPrice}
                            onChange={(event) => setItemPrice(Number(event.target.value))}
                            placeholder="Preço"
                            className="flex-1 rounded border border-slate-300 px-3 py-2"
                          />
                          <button
                            type="button"
                            onClick={addItemToPedido}
                            className="rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
                          >
                            Adicionar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-md font-medium mb-2">Itens do Pedido ({pedidoItems.length})</h4>
                    {pedidoItems.length > 0 && (
                      <div className="space-y-2 max-h-72 overflow-y-auto">
                        {pedidoItems.map((item, index) => (
                          <div key={index} className="flex justify-between items-center p-2 border border-slate-200 rounded">
                            <div>
                              <div className="font-medium">{item.desc}</div>
                              <div className="text-sm text-slate-600">
                                Qtd: {item.qtd} × R$ {item.vu.toFixed(2)} = R$ {item.tot.toFixed(2)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItemFromPedido(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              Remover
                            </button>
                          </div>
                        ))}
                        <div className="font-bold text-right">
                          Total: R$ {pedidoItems.reduce((sum, item) => sum + item.tot, 0).toFixed(2)}
                        </div>
                      </div>
                    )}
                  </div>

                  <input
                    value={pedidoForm.status ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, status: event.target.value })}
                    placeholder="Status"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                  
                  <button
                    type="button"
                    onClick={() => setIsObsModalOpen(true)}
                    className="w-full rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
                  >
                    📝 Observações & Entrega
                  </button>
                  {deliveryDate && (
                    <div className="text-sm text-slate-600">
                      📅 Entrega: <strong>{deliveryDate}</strong>
                    </div>
                  )}
                  {obsData.nota && (
                    <div className="text-sm text-slate-600">
                      📌 Nota: <strong>{obsData.nota.substring(0, 30)}...</strong>
                    </div>
                  )}
                  {(pedidoForm.transferredFrom || pedidoForm.assignedUserName) && (
                    <div className="rounded border-l-4 border-slate-400 bg-slate-50 p-3 text-sm text-slate-700">
                      <div>Pedido transferido de <strong>{pedidoForm.transferredFrom || 'usuário anterior'}</strong></div>
                      <div>Agora em nome de <strong>{pedidoForm.assignedUserName || 'usuário atual'}</strong>.</div>
                    </div>
                  )}
                  
                  <textarea
                    value={pedidoForm.observacao ?? ""}
                    onChange={(event) => setPedidoForm({ ...pedidoForm, observacao: event.target.value })}
                    placeholder="Observação"
                    className="w-full rounded border border-slate-300 px-3 py-2"
                    rows={3}
                  />
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={savePedido}
                      disabled={savingPedido || !pedidoItems.length}
                      className="rounded bg-violet-500 px-4 py-2 text-white hover:bg-violet-600 disabled:opacity-50"
                    >
                      {savingPedido ? "Salvando..." : selectedPedido ? "Atualizar Pedido" : "Criar Pedido"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsTransferModalOpen(true)}
                      className="rounded bg-slate-800 px-4 py-2 text-white hover:bg-slate-900"
                    >
                      Transferir Pedido
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPedido(null)
                        setPedidoForm({})
                        setPedidoItems([])
                        setSelectedProductForOrder(null)
                        setProductSearchTerm("")
                        setItemQuantity(1)
                        setItemPrice(0)
                        setSelectedTransferUser(null)
                        setTransferSearchTerm("")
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

      {isObsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="rounded-lg bg-white p-6 shadow-lg max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">📝 Observações & Data de Entrega</h3>
              <button
                type="button"
                onClick={() => setIsObsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nota Interna
                </label>
                <textarea
                  value={obsData.nota}
                  onChange={(e) => setObsData({ ...obsData, nota: e.target.value })}
                  placeholder="Informações internas..."
                  className="w-full rounded border border-slate-300 px-3 py-2 h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  📅 Data de Entrega
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Atalhos de Prazo
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date()
                      date.setDate(date.getDate() + 1)
                      setDeliveryDate(date.toISOString().split('T')[0])
                    }}
                    className="rounded bg-slate-200 px-2 py-1 text-xs hover:bg-slate-300"
                  >
                    1 dia útil
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date()
                      date.setDate(date.getDate() + 3)
                      setDeliveryDate(date.toISOString().split('T')[0])
                    }}
                    className="rounded bg-slate-200 px-2 py-1 text-xs hover:bg-slate-300"
                  >
                    3 dias úteis
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date()
                      date.setDate(date.getDate() + 7)
                      setDeliveryDate(date.toISOString().split('T')[0])
                    }}
                    className="rounded bg-slate-200 px-2 py-1 text-xs hover:bg-slate-300"
                  >
                    7 dias úteis
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date()
                      date.setDate(date.getDate() + 10)
                      setDeliveryDate(date.toISOString().split('T')[0])
                    }}
                    className="rounded bg-slate-200 px-2 py-1 text-xs hover:bg-slate-300"
                  >
                    10 dias úteis
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const date = new Date()
                      date.setDate(date.getDate() + 15)
                      setDeliveryDate(date.toISOString().split('T')[0])
                    }}
                    className="rounded bg-slate-200 px-2 py-1 text-xs col-span-2 hover:bg-slate-300"
                  >
                    15 dias úteis
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tipo de Frete
                </label>
                <select
                  value={obsData.frete}
                  onChange={(e) => setObsData({ ...obsData, frete: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Selecione...</option>
                  <option value="CIF">CIF (Remetente paga)</option>
                  <option value="FOB">FOB (Destinatário paga)</option>
                  <option value="Terceiros">Terceiros</option>
                  <option value="Sem frete">Sem frete</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Transportadora
                </label>
                <input
                  type="text"
                  value={obsData.transportadora}
                  onChange={(e) => setObsData({ ...obsData, transportadora: e.target.value })}
                  placeholder="Nome da transportadora"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Prazo de Entrega
                </label>
                <input
                  type="text"
                  value={obsData.prazo}
                  onChange={(e) => setObsData({ ...obsData, prazo: e.target.value })}
                  placeholder="Ex: 5 dias úteis"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsObsModalOpen(false)}
                  className="flex-1 rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsObsModalOpen(false)
                  }}
                  className="flex-1 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
                >
                  ✅ Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="rounded-lg bg-white p-6 shadow-lg max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">🔄 Transferir Pedido</h3>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Buscar usuário..."
                  value={transferSearchTerm}
                  onChange={(event) => setTransferSearchTerm(event.target.value)}
                  className="w-full rounded border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="max-h-64 overflow-y-auto rounded border border-slate-200 bg-slate-50">
                {usuarios.filter(user =>
                  String(user.id).toLowerCase().includes(transferSearchTerm.toLowerCase()) ||
                  user.nome.toLowerCase().includes(transferSearchTerm.toLowerCase())
                ).length ? (
                  usuarios.filter(user =>
                    String(user.id).toLowerCase().includes(transferSearchTerm.toLowerCase()) ||
                    user.nome.toLowerCase().includes(transferSearchTerm.toLowerCase())
                  ).map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => setSelectedTransferUser(user)}
                      className={`w-full text-left px-3 py-2 hover:bg-slate-100 ${selectedTransferUser?.id === user.id ? 'bg-slate-100 font-semibold' : ''}`}
                    >
                      <div>{user.nome}</div>
                      <div className="text-xs text-slate-500">{user.email || 'sem email'}</div>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-slate-500">Nenhum usuário encontrado.</div>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={!selectedTransferUser}
                  onClick={transferPedido}
                  className="flex-1 rounded bg-violet-500 px-4 py-2 text-white hover:bg-violet-600 disabled:opacity-50"
                >
                  Transferir para {selectedTransferUser?.nome || '...'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="flex-1 rounded border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

