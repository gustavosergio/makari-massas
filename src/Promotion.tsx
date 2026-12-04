import React, { useEffect, useState } from 'react'
import { api, configured, type Campaign, type Entry } from './promotionApi'
import './promotion.css'

function maskDocument(value: string, business: boolean) {
  const digits = value.replace(/\D/g, '').slice(0, business ? 14 : 11)
  return business
    ? digits.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2}\.\d{3})(\d)/, '$1.$2').replace(/(\.\d{3})(\d)/, '$1/$2').replace(/(\/\d{4})(\d)/, '$1-$2')
    : digits.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2').replace(/(\.\d{3})(\d)/, '$1-$2')
}

function maskPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (!digits) return ''
  if (digits.length <= 2) return `(${digits}`
  const local = digits.slice(2)
  const split = local.length > 8 ? 5 : 4
  return `(${digits.slice(0, 2)}) ${local.slice(0, split)}${local.length > split ? `-${local.slice(split)}` : ''}`
}

const labels: Record<string, string> = { pending: 'Aguardando conferência', approved: 'Aprovada', rejected: 'Rejeitada', cancelled: 'Cancelada' }
const sampleCampaign: Campaign = { id: 'demo', title: 'Ação Makari — apresentação', prize: 'A definir com o dono', rules: 'Uma nota de R$ 200 ou mais gera um número após conferência. Cada nota só pode participar uma vez. Prêmio, datas e regulamento final ainda serão definidos.', privacy: 'Esta demonstração usa dados fictícios e não envia inscrições ao banco. Use apenas informações inventadas.', starts_at: '2026-12-01T00:00:00-03:00', ends_at: '2026-12-31T23:59:59-03:00' }
let sampleEntries: Entry[] = [
  { id: 'demo-1', protocol: 1001, company: 'Restaurante Exemplo', cnpj: '00000000000000', phone: '81900000000', invoice: '101', series: '1', purchased_on: '2026-12-04', amount: 1000, status: 'pending', number: null, reason: null, created_at: '2026-12-04T12:00:00Z' },
  { id: 'demo-2', protocol: 1002, company: 'Mercado Demonstração', cnpj: '00000000000000', phone: '81900000000', invoice: '102', series: '1', purchased_on: '2026-12-04', amount: 200, status: 'approved', number: 1, reason: 'Compra conferida (exemplo)', created_at: '2026-12-04T12:00:00Z' },
]
export default function Promotion({ admin = false, demo = false }: { admin?: boolean; demo?: boolean }) {
  const [campaign, setCampaign] = useState<Campaign | null>(demo ? sampleCampaign : null)
  const [entries, setEntries] = useState<Entry[]>(demo ? [...sampleEntries] : [])
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [receipt, setReceipt] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [participating, setParticipating] = useState(true)
  const [participantType, setParticipantType] = useState<'business' | 'person'>('business')
  const [ready, setReady] = useState(demo || !configured)
  useEffect(() => {
    if (demo || !configured || admin) return
    let active = true
    api('/rest/v1/rpc/current_campaign', {}).then(rows => { if (active) setCampaign(rows[0] ?? null) })
      .catch(error => { if (active) setMessage(error.message) }).finally(() => { if (active) setReady(true) })
    return () => { active = false }
  }, [admin, demo])
  async function refresh(access = token) { setEntries(await api('/rest/v1/entries?select=*&order=created_at.desc&limit=1000', undefined, access)) }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true); setMessage('')
    try {
      if (demo) {
        if (admin) { setToken('demo'); return }
        const invoice = String(Number(form.get('invoice')))
        const series = String(Number(form.get('series')))
        if (sampleEntries.some(entry => entry.invoice === invoice && entry.series === series)) throw new Error('Nota já cadastrada')
        const amount = Number(form.get('amount'))
        if (amount < 200) throw new Error('Compra mínima de R$ 200')
        const id = crypto.randomUUID()
        const protocol = Math.max(1000, ...sampleEntries.map(entry => Number(entry.protocol) || 0)) + 1
        sampleEntries = [...sampleEntries, { id, protocol, company: String(form.get('company')), cnpj: String(form.get('cnpj')), phone: String(form.get('phone')), invoice, series, purchased_on: String(form.get('date')), amount, status: 'pending', number: null, reason: null, created_at: new Date().toISOString() }]
        setReceipt(String(protocol)); return
      }
      if (admin) {
        const session = await api('/auth/v1/token?grant_type=password', { email: String(form.get('email')).trim(), password: form.get('password') })
        // Confirm membership on the server before displaying any administration UI.
        if (!await api('/rest/v1/rpc/is_promo_admin', {}, session.access_token)) throw new Error('Acesso restrito')
        await refresh(session.access_token)
        setToken(session.access_token)
      } else if (campaign) {
        const result = await api('/rest/v1/rpc/register_entry', {
          campaign_id: campaign.id, company_name: form.get('company'), company_cnpj: String(form.get('cnpj')).replace(/\D/g, ''),
          contact_phone: String(form.get('phone')).replace(/\D/g, ''), invoice_number: form.get('invoice'), invoice_series: form.get('series'),
          purchase_date: form.get('date'), purchase_amount: Number(form.get('amount')), consent: form.get('consent') === 'on',
        })
        setReceipt(result)
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Falha de conexão. Tente novamente.') }
    finally { setBusy(false) }
  }
  async function review(id: string, decision: string, reason: string) {
    setBusy(true); setMessage('')
    if (demo) {
      sampleEntries = sampleEntries.map(entry => entry.id === id ? { ...entry, status: decision, reason, number: decision === 'approved' ? Math.max(0, ...sampleEntries.map(item => item.number ?? 0)) + 1 : entry.number } : entry)
      setEntries([...sampleEntries]); setBusy(false); return
    }
    try { await api('/rest/v1/rpc/review_entry', { entry_id: id, decision, review_reason: reason }, token); await refresh() }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Falha de conexão.') }
    finally { setBusy(false) }
  }
  const visible = entries.filter(entry => (!filter || entry.status === filter) && `${entry.protocol ?? entry.id} ${entry.company} ${entry.cnpj} ${entry.invoice} ${entry.phone}`.toLowerCase().includes(search.toLowerCase()))
  const counts = Object.fromEntries(Object.keys(labels).map(status => [status, entries.filter(entry => entry.status === status).length]))
  return <main className={`promotion ${admin ? 'promotion-admin' : ''}`}>
    <header className="promo-header"><a href="#inicio"><img src={`${import.meta.env.BASE_URL}images/logo-makari.png`} width="64" height="64" alt="Makari" />Voltar ao site</a><span>Relacionamento Makari</span></header>
    <h1>{admin ? 'Conferência de participações' : 'Ações Makari'}</h1>
    {demo && <div className="promo-alert"><p>Demonstração — use apenas dados fictícios. Alterações são temporárias.</p>{admin && <a href="#demo">Testar inscrição</a>}</div>}
    {message && <p role="alert" className="promo-alert">{message}</p>}
    {!configured && !demo ? <section><h2>Ação em preparação</h2><p>A campanha está sendo preparada. As inscrições serão disponibilizadas com as datas, o prêmio e o regulamento.</p>{admin && <p>O painel aguarda conexão com o banco de dados e a configuração dos usuários autorizados.</p>}<a href="#demo">Conhecer a demonstração com dados fictícios</a></section>
      : admin ? token ? <>
        <div className="promo-stats">{Object.entries(labels).map(([status,label]) => <div key={status}><strong>{counts[status]}</strong><span>{label}</span></div>)}</div>
        <div className="promo-toolbar"><button onClick={() => { setToken(''); setEntries([]) }}>Sair</button><span>{entries.length} inscrições carregadas (limite de 1.000)</span></div>
        <label>Pesquisar protocolo, nome, CPF/CNPJ, telefone ou nota<input value={search} onChange={e => setSearch(e.target.value)} /></label>
        <label>Situação<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">Todas</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <p>Confira a compra no sistema de notas da empresa antes de aprovar. R$ 200 ou mais na mesma nota geram exatamente um número.</p>
        {visible.map(entry => <article className="promo-entry" key={entry.id}>
          <h2>{entry.company}</h2><p>Protocolo {entry.protocol ?? entry.id}</p><p>{entry.cnpj.replace(/\D/g, '').length === 11 ? 'CPF' : 'CNPJ'} {entry.cnpj} · Telefone {entry.phone}</p>
          <p>Nota {entry.invoice} / série {entry.series} · Emissão {entry.purchased_on} · R$ {Number(entry.amount).toFixed(2)}</p>
          <p>{labels[entry.status]}{entry.number && ` · Número ${entry.number}`}</p>
          {entry.reason && <p>Motivo registrado — {entry.reason}</p>}
          <form onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); void review(entry.id, String(data.get('decision')), String(data.get('reason'))) }}>
            <label>Decisão<select name="decision"><option value="" disabled>Selecione</option>{entry.status === 'pending' ? <><option value="approved">Aprovar</option><option value="rejected">Rejeitar</option></> : <option value="cancelled">Cancelar participação</option>}</select></label>
            <label>Motivo da decisão<input name="reason" maxLength={500} required /></label>
            <button disabled={busy || ['cancelled','rejected'].includes(entry.status)}>Confirmar decisão</button>
          </form>
        </article>)}
      </> : demo ? <button onClick={() => setToken('demo')}>Abrir painel demonstrativo</button> : <form onSubmit={submit}><label>E-mail<input name="email" type="email" autoComplete="username" required /></label><label>Senha<input name="password" type="password" autoComplete="current-password" required /></label><button disabled={busy}>{busy ? 'Entrando…' : 'Entrar no painel'}</button></form>
      : !ready ? <p role="status">Carregando ação…</p> : !campaign ? <section className="promo-empty"><span className="promo-kicker">EM BREVE</span><h2>Sua próxima compra pode trazer uma surpresa.</h2><p>Estamos preparando a próxima ação Makari. Assim que o prêmio, as datas e o regulamento estiverem definidos, você poderá cadastrar sua nota aqui.</p><div className="promo-rule"><strong>CPF ou CNPJ</strong><p>Pessoas físicas e estabelecimentos poderão participar com uma nota elegível. Uma nota de pelo menos R$ 200 gera um número após conferência.</p></div><a className="promo-link" href="#demo">Conheça o formulário demonstrativo</a></section> : receipt ? <section><h2>Inscrição recebida</h2><p>Guarde seu protocolo</p><code>{receipt}</code><p>Sua compra aguarda conferência. O número será liberado após aprovação. O contato será feito pelo telefone informado.</p></section> : <section>
        <div className="promo-campaign"><span className="promo-kicker">PARTICIPE COM SUA NOTA</span><h2>{campaign.title}</h2><p>Prêmio — {campaign.prize}</p><p>Para pessoas físicas e empresas. Cadastro sem criar conta.</p></div>
        <p>Período — {new Date(campaign.starts_at).toLocaleString('pt-BR')} até {new Date(campaign.ends_at).toLocaleString('pt-BR')}</p>
        <p>Uma nota de pelo menos R$ 200 gera um número, mesmo que a compra seja de R$ 1.000 ou mais. Cada nota passa por conferência.</p>
        <details><summary>Regulamento</summary><p className="promo-prewrap">{campaign.rules}</p></details>
        <details><summary>Privacidade e uso dos dados</summary><p className="promo-prewrap">{campaign.privacy}</p></details>
        {!participating ? <button onClick={() => setParticipating(true)}>Participar da ação atual</button> : <form onSubmit={submit}>
          <fieldset className="participant-choice">
            <legend>Como você vai participar?</legend>
            <label><input type="radio" name="participantType" value="business" checked={participantType === 'business'} onChange={() => setParticipantType('business')} />Estabelecimento</label>
            <label><input type="radio" name="participantType" value="person" checked={participantType === 'person'} onChange={() => setParticipantType('person')} />Pessoa física</label>
          </fieldset>
          <fieldset key={participantType}><legend>Seus dados</legend>
          <label>{participantType === 'business' ? 'Nome do estabelecimento' : 'Nome completo'}<input name="company" required minLength={2} maxLength={160} autoComplete={participantType === 'business' ? 'organization' : 'name'} /></label>
          <label>{participantType === 'business' ? 'CNPJ' : 'CPF'}<input name="cnpj" required pattern={participantType === 'business' ? '[0-9]{2}\.[0-9]{3}\.[0-9]{3}/[0-9]{4}-[0-9]{2}' : '[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}'} maxLength={participantType === 'business' ? 18 : 14} inputMode="numeric" placeholder={participantType === 'business' ? '00.000.000/0000-00' : '000.000.000-00'} onChange={event => { event.currentTarget.value = maskDocument(event.currentTarget.value, participantType === 'business') }} title={participantType === 'business' ? 'Informe os 14 dígitos do CNPJ' : 'Informe os 11 dígitos do CPF'} /></label>
          <label>Telefone para contato, com DDD<input name="phone" type="tel" required pattern={'\\([0-9]{2}\\) [0-9]{4,5}-[0-9]{4}'} maxLength={15} placeholder="(81) 99999-9999" onChange={event => { event.currentTarget.value = maskPhone(event.currentTarget.value) }} title="Informe o telefone com DDD" autoComplete="tel" /></label>
          </fieldset><fieldset><legend>Sua nota fiscal</legend>
          {demo ? <p>Os campos abaixo são exemplos para apresentação. Os dados exigidos da nota fiscal ainda serão definidos com a Makari.</p> : <p>Tenha a nota em mãos e copie os dados abaixo. A Makari vai conferir a compra antes de liberar seu número.</p>}
          <label>Número da nota fiscal<input name="invoice" required pattern="[0-9]{1,9}" maxLength={9} inputMode="numeric" /></label>
          <label>Série da nota<input name="series" required pattern="[0-9]{1,3}" maxLength={3} inputMode="numeric" /></label>
          <label>Data da compra<input name="date" type="date" required /></label>
          <label>Valor total da nota (R$)<input name="amount" type="number" required min="200" max="99999999" step="0.01" /></label>
          </fieldset><label className="promo-check"><input name="consent" type="checkbox" required />Li e aceito o regulamento e estou ciente do uso dos dados para validar a compra e entrar em contato sobre esta ação.</label>
          <button disabled={busy}>{busy ? 'Enviando…' : 'Enviar para conferência'}</button>
        </form>}
      </section>}
  </main>
}
