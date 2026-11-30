import pool from "@/lib/db";
import { RowDataPacket } from "mysql2";

export type SiteTheme = "spiderman" | "navidad";

export function isValidTheme(value: string): value is SiteTheme {
  return value === "spiderman" || value === "navidad";
}

export async function getActiveTheme(): Promise<SiteTheme> {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT value FROM site_settings WHERE `key` = 'tematica_activa' LIMIT 1"
    );
    const theme = rows[0]?.value as string | undefined;
    return theme && isValidTheme(theme) ? theme : "spiderman";
  } catch {
    return "spiderman";
  }
}

export async function setActiveTheme(theme: SiteTheme): Promise<void> {
  await pool.execute(
    `INSERT INTO site_settings (\`key\`, value) VALUES ('tematica_activa', ?)
     ON DUPLICATE KEY UPDATE value = VALUES(value)`,
    [theme]
  );
}