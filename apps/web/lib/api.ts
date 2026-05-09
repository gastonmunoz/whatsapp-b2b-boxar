export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${API_URL}${path}`, { cache: 'no-store', ...init });
  if (!r.ok) throw new Error(`API ${path} -> ${r.status}`);
  return r.json();
}
