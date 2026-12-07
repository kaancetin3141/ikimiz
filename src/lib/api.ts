// Basit fetch sarmalayıcı: hata mesajlarını API'den düzgün alır
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  let data: unknown = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const err = data as { error?: string };
    throw new Error(err.error || "Beklenmeyen bir hata oluştu");
  }
  return data as T;
}
