import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { data, error } = await supabase
      .from("produtos")
      .update(body)
      .eq("id", params.id)
      .select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {})
  } catch (error) {
    console.error("Error updating produto:", error)
    return NextResponse.json({ error: "Failed to update produto" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { error } = await supabase.from("produtos").delete().eq("id", params.id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting produto:", error)
    return NextResponse.json({ error: "Failed to delete produto" }, { status: 500 })
  }
}