import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { data, error } = await supabase
      .from("pedidos")
      .update(body)
      .eq("id", params.id)
      .select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {})
  } catch (error) {
    console.error("Error updating pedido:", error)
    return NextResponse.json({ error: "Failed to update pedido" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { error } = await supabase.from("pedidos").delete().eq("id", params.id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting pedido:", error)
    return NextResponse.json({ error: "Failed to delete pedido" }, { status: 500 })
  }
}