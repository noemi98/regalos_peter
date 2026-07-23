import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { reserved_by } = await request.json();

    if (!reserved_by || reserved_by.trim().length === 0) {
      return NextResponse.json(
        { error: "Debes ingresar tu nombre" },
        { status: 400 }
      );
    }

    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT id, reserved FROM gifts WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Regalo no encontrado" },
        { status: 404 }
      );
    }

    if (rows[0].reserved) {
      return NextResponse.json(
        { error: "Este regalo ya fue reservado" },
        { status: 409 }
      );
    }

    await pool.execute<ResultSetHeader>(
      "UPDATE gifts SET reserved = 1, reserved_by = ?, reserved_at = NOW() WHERE id = ? AND reserved = 0",
      [reserved_by.trim(), id]
    );

    return NextResponse.json({ message: "Regalo reservado exitosamente" });
  } catch (error) {
    console.error("Reserve gift error:", error);
    return NextResponse.json(
      { error: "Error al reservar regalo" },
      { status: 500 }
    );
  }
}
