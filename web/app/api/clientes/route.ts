import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
export async function GET() {
  try {
    const { data, error } = await supabase.from("clientes").select("*")
    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error fetching clientes:", error)
    return NextResponse.json({ error: "Failed to fetch clientes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await supabase.from("clientes").insert(body).select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {}, { status: 201 })
  } catch (error) {
    console.error("Error creating cliente:", error)
    return NextResponse.json({ error: "Failed to create cliente" }, { status: 500 })
  }
}