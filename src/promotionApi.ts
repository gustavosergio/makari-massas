export const configured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
export async function api(path: string, body?: object, token?: string) {
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await response.json()
  if (!response.ok) {
    const known = ['Nota já cadastrada', 'Compra mínima de R$ 200', 'Campanha indisponível', 'Dados inválidos', 'Acesso restrito', 'Transição inválida', 'Informe o motivo']
    throw new Error(known.includes(data.message) ? data.message : 'Não foi possível concluir. Confira os dados e tente novamente.')
  }
  return data
}
export type Campaign = { id: string; title: string; prize: string; rules: string; starts_at: string; ends_at: string; privacy: string }
export type Entry = { id: string; company: string; cnpj: string; phone: string; invoice: string; series: string; purchased_on: string; amount: number; status: string; number: number | null; reason: string | null; created_at: string }
