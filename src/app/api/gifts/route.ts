import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getActiveTheme } from "@/lib/settings";
import { RowDataPacket, ResultSetHeader } from "mysql2";

export async function GET() {
  try {
    const session = await getSession();
    const activeTheme = await getActiveTheme();

    const [gifts] = await pool.execute<RowDataPacket[]>(
      "SELECT id, name, description, price, reserved, reserved_by, reserved_at FROM gifts WHERE tematica = ? ORDER BY created_at DESC",
      [activeTheme]
    );
    const [images] = await pool.execute<RowDataPacket[]>(
      "SELECT id, gift_id, url, sort_order FROM gift_images ORDER BY sort_order ASC"
    );
    const [links] = await pool.execute<RowDataPacket[]>(
      "SELECT id, gift_id, label, url, sort_order FROM gift_links ORDER BY sort_order ASC"
    );

    const result = gifts.map((gift) => ({
      ...gift,
      price: Number(gift.price),
      reserved: Boolean(gift.reserved),
      reserved_by: session ? gift.reserved_by : (gift.reserved ? "Alguien" : null),
      reserved_at: session ? gift.reserved_at : null,
      images: images
        .filter((img) => img.gift_id === gift.id)
        .map((img) => ({ id: img.id, url: img.url })),
      links: links
        .filter((lnk) => lnk.gift_id === gift.id)
        .map((lnk) => ({ id: lnk.id, label: lnk.label, url: lnk.url })),
    }));

    return NextResponse.json({ gifts: result, activeTheme });
  } catch (error) {
    console.error("Get gifts error:", error);
    return NextResponse.json(
      { error: "Error al obtener regalos" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { name, description, price, images, links } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      );
    }

    const activeTheme = await getActiveTheme();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute<ResultSetHeader>(
        "INSERT INTO gifts (name, description, price, tematica) VALUES (?, ?, ?, ?)",
        [name, description || "", price || 0, activeTheme]
      );
      const giftId = result.insertId;

      if (Array.isArray(images)) {
        for (let i = 0; i < images.length; i++) {
          const url = images[i]?.url?.trim();
          if (url) {
            await conn.execute(
              "INSERT INTO gift_images (gift_id, url, sort_order) VALUES (?, ?, ?)",
              [giftId, url, i]
            );
          }
        }
      }

      if (Array.isArray(links)) {
        for (let i = 0; i < links.length; i++) {
          const url = links[i]?.url?.trim();
          const label = links[i]?.label?.trim() || "Ver tienda";
          if (url) {
            await conn.execute(
              "INSERT INTO gift_links (gift_id, label, url, sort_order) VALUES (?, ?, ?, ?)",
              [giftId, label, url, i]
            );
          }
        }
      }

      await conn.commit();
      return NextResponse.json(
        { id: giftId, message: "Regalo creado" },
        { status: 201 }
      );
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error("Create gift error:", error);
    return NextResponse.json(
      { error: "Error al crear regalo" },
      { status: 500 }
    );
  }
}
