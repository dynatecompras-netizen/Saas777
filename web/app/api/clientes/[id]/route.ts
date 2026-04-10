import { NextRequest, NextResponse } from "next/server"
import { supabase } from "../../../src/lib/supabase"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { data, error } = await supabase
      .from("clientes")
      .update(body)
      .eq("id", params.id)
      .select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {})
  } catch (error) {
    console.error("Error updating cliente:", error)
    return NextResponse.json({ error: "Failed to update cliente" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { error } = await supabase.from("clientes").delete().eq("id", params.id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting cliente:", error)
    return NextResponse.json({ error: "Failed to delete cliente" }, { status: 500 })
  }
}