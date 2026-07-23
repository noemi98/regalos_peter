import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ResultSetHeader } from "mysql2";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    await pool.execute<ResultSetHeader>(
      "UPDATE gifts SET reserved = 0, reserved_by = NULL, reserved_at = NULL WHERE id = ?",
      [id]
    );

    return NextResponse.json({ message: "Reserva cancelada" });
  } catch (error) {
    console.error("Unreserve gift error:", error);
    return NextResponse.json(
      { error: "Error al cancelar reserva" },
      { status: 500 }
    );
  }
}
