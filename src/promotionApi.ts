export const configured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
export async function api(path: string, body?: object, token?: string) {
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await response.json()
  if (!response.ok) {
    const errors: Record<string, string> = {
      invalid_credentials: 'E-mail ou senha incorretos. Use os dados do usuário criado em Authentication do projeto Makari.',
      email_not_confirmed: 'O e-mail deste usuário ainda não foi confirmado. Confira a confirmação em Authentication → Users no Supabase.',
      over_request_rate_limit: 'Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.',
      '42501': 'O banco recusou o acesso. Precisamos conferir as permissões do usuário e das tabelas.',
      PGRST202: 'A configuração do banco está incompleta. Uma função necessária não foi encontrada.',
      PGRST301: 'Sua sessão expirou. Entre novamente.',
    }
    const code = data.error_code ?? data.code
    if (errors[code]) throw new Error(errors[code])
    const known = ['Nota já cadastrada', 'Compra mínima de R$ 200', 'Campanha indisponível', 'Dados inválidos', 'Acesso restrito', 'Transição inválida', 'Informe o motivo']
    throw new Error(known.includes(data.message) ? data.message : 'Não foi possível concluir. Confira os dados e tente novamente.')
  }
  return data
}
export type Campaign = { id: string; title: string; prize: string; rules: string; starts_at: string; ends_at: string; privacy: string }
export type Entry = { id: string; protocol?: number | string; company: string; cnpj: string; phone: string; invoice: string; series: string; purchased_on: string; amount: number; status: string; number: number | null; reason: string | null; created_at: string }
