export function apiUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "/regalos_navidad_peter";
  return `${base}${path}`;
}
