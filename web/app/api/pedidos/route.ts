import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET() {
  try {
    const { data, error } = await supabase.from("pedidos").select("*")
    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error fetching pedidos:", error)
    return NextResponse.json({ error: "Failed to fetch pedidos" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await supabase.from("pedidos").insert(body).select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {}, { status: 201 })
  } catch (error) {
    console.error("Error creating pedido:", error)
    return NextResponse.json({ error: "Failed to create pedido" }, { status: 500 })
  }
}