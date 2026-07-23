import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/auth";
import { ResultSetHeader } from "mysql2";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const { name, description, price, images, links } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      );
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.execute<ResultSetHeader>(
        "UPDATE gifts SET name = ?, description = ?, price = ? WHERE id = ?",
        [name, description || "", price || 0, id]
      );

      await conn.execute("DELETE FROM gift_images WHERE gift_id = ?", [id]);
      if (Array.isArray(images)) {
        for (let i = 0; i < images.length; i++) {
          const url = images[i]?.url?.trim();
          if (url) {
            await conn.execute(
              "INSERT INTO gift_images (gift_id, url, sort_order) VALUES (?, ?, ?)",
              [id, url, i]
            );
          }
        }
      }

      await conn.execute("DELETE FROM gift_links WHERE gift_id = ?", [id]);
      if (Array.isArray(links)) {
        for (let i = 0; i < links.length; i++) {
          const url = links[i]?.url?.trim();
          const label = links[i]?.label?.trim() || "Ver tienda";
          if (url) {
            await conn.execute(
              "INSERT INTO gift_links (gift_id, label, url, sort_order) VALUES (?, ?, ?, ?)",
              [id, label, url, i]
            );
          }
        }
      }

      await conn.commit();
      return NextResponse.json({ message: "Regalo actualizado" });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Update gift error:", error);
    return NextResponse.json(
      { error: "Error al actualizar regalo" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    await pool.execute<ResultSetHeader>("DELETE FROM gifts WHERE id = ?", [id]);

    return NextResponse.json({ message: "Regalo eliminado" });
  } catch (error) {
    console.error("Delete gift error:", error);
    return NextResponse.json(
      { error: "Error al eliminar regalo" },
      { status: 500 }
    );
  }
}
