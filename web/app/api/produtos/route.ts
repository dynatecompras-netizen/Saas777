import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
export async function GET() {
  try {
    const { data, error } = await supabase.from("produtos").select("*")
    if (error) throw error
    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error fetching produtos:", error)
    return NextResponse.json({ error: "Failed to fetch produtos" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { data, error } = await supabase.from("produtos").insert(body).select()
    if (error) throw error
    return NextResponse.json(data?.[0] || {}, { status: 201 })
  } catch (error) {
    console.error("Error creating produto:", error)
    return NextResponse.json({ error: "Failed to create produto" }, { status: 500 })
  }
}