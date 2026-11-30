import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getActiveTheme,
  isValidTheme,
  setActiveTheme,
  type SiteTheme,
} from "@/lib/settings";

export async function GET() {
  try {
    const activeTheme = await getActiveTheme();
    return NextResponse.json({ activeTheme });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ activeTheme: "spiderman" as SiteTheme });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { activeTheme } = await request.json();
    if (!activeTheme || !isValidTheme(activeTheme)) {
      return NextResponse.json({ error: "Temática no válida" }, { status: 400 });
    }

    await setActiveTheme(activeTheme);
    return NextResponse.json({ activeTheme });
  } catch (error) {
    console.error("Update settings error:", error);
    return NextResponse.json(
      { error: "Error al guardar configuración" },
      { status: 500 }
    );
  }
}