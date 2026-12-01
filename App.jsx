import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { ShoppingBag, Shield, LogOut, Plus, Pencil, Trash2, X, Upload, Search, Instagram, MessageCircle } from 'lucide-react'

const ADMIN_EMAIL = 'Juniorrocha791@gmail.com'
const ADMIN_USERNAME = 'juniorisaacs'
const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [session, setSession] = useState(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const [username, setUsername] = useState(ADMIN_USERNAME)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', image_url: '' })
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  async function loadProducts() {
    if (!supabase) { setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (error) setNotice('Não foi possível carregar os produtos: ' + error.message)
    else setProducts(data || [])
    setLoading(false)
  }

  async function checkAdmin(currentSession) {
    if (!currentSession?.user) { setIsAdmin(false); return }
    const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', currentSession.user.id).maybeSingle()
    setIsAdmin(!error && !!data)
  }

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    loadProducts()
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await checkAdmin(data.session)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      checkAdmin(nextSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const categories = useMemo(() => ['Todas', ...new Set(products.map(p => p.category).filter(Boolean))], [products])
  const visibleProducts = products.filter(p =>
    (category === 'Todas' || p.category === category) &&
    `${p.name} ${p.description || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  async function login(e) {
    e.preventDefault()
    setLoginError('')
    if (username.trim().toLowerCase() !== ADMIN_USERNAME) {
      setLoginError('Usuário incorreto.')
      return
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password })
    if (error) { setLoginError('Não foi possível entrar. Confira a senha definida no Supabase.'); return }
    await checkAdmin(data.session)
    setPassword('')
  }

  async function logout() {
    await supabase.auth.signOut()
    setIsAdmin(false)
    setLoginOpen(false)
  }

  function openNew() {
    setEditing('new')
    setForm({ name: '', description: '', price: '', category: '', image_url: '' })
  }
  function openEdit(product) {
    setEditing(product.id)
    setForm({ name: product.name || '', description: product.description || '', price: product.price ?? '', category: product.category || '', image_url: product.image_url || '' })
  }

  async function uploadImage(file) {
    if (!file || !supabase) return
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('produtos').upload(path, file, { upsert: false, contentType: file.type })
    if (error) { setNotice('Falha no envio da imagem: ' + error.message); return }
    const { data } = supabase.storage.from('produtos').getPublicUrl(path)
    setForm(f => ({ ...f, image_url: data.publicUrl }))
  }

  async function saveProduct(e) {
    e.preventDefault()
    if (!isAdmin) return
    setSaving(true)
    const payload = { name: form.name.trim(), description: form.description.trim(), price: Number(form.price || 0), category: form.category.trim(), image_url: form.image_url }
    const result = editing === 'new'
      ? await supabase.from('products').insert(payload)
      : await supabase.from('products').update(payload).eq('id', editing)
    setSaving(false)
    if (result.error) { setNotice('Erro ao salvar: ' + result.error.message); return }
    setEditing(null); setNotice('Produto salvo com sucesso!'); await loadProducts()
  }

  async function deleteProduct(id) {
    if (!isAdmin || !confirm('Tem certeza que deseja excluir este produto?')) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) setNotice('Erro ao excluir: ' + error.message)
    else { setNotice('Produto excluído.'); await loadProducts() }
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">JI</span><span>JUNIOR ISAACS <b>IMPORTS</b></span></a>
      <div className="top-actions">
        {isAdmin ? <><span className="admin-pill"><Shield size={14}/> Administrador</span><button className="icon-button" onClick={logout} title="Sair"><LogOut size={18}/></button></> :
          <button className="admin-link" onClick={() => setLoginOpen(true)}><Shield size={16}/> Área administrativa</button>}
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">SELEÇÃO ESPECIAL • IMPORTADOS</span><h1>Estilo e qualidade<br/><em>em cada detalhe.</em></h1><p>Confira nosso catálogo e encontre seu próximo produto favorito.</p><a className="gold-button" href="#catalogo"><ShoppingBag size={17}/> Ver catálogo</a></div>
        <div className="hero-art"><div className="gold-ring"></div><div className="hero-monogram">JI<span>IMPORTS</span></div></div>
      </section>

      <section id="catalogo" className="catalog">
        <div className="section-heading"><div><span className="eyebrow">NOSSOS PRODUTOS</span><h2>Catálogo <em>exclusivo</em></h2></div><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar produto..."/></div></div>
        <div className="filters">{categories.map(c => <button key={c} className={category === c ? 'filter active' : 'filter'} onClick={() => setCategory(c)}>{c}</button>)}</div>
        {isAdmin && <div className="admin-toolbar"><span>Modo administrador ativo</span><button className="gold-button small" onClick={openNew}><Plus size={16}/> Adicionar produto</button></div>}
        {!supabase && <div className="empty-state">Configuração do Supabase ausente. Confira as variáveis de ambiente.</div>}
        {loading ? <div className="empty-state">Carregando catálogo...</div> :
          visibleProducts.length === 0 ? <div className="empty-state"><ShoppingBag size={30}/><b>Nosso catálogo está sendo preparado.</b><span>Em breve, novidades por aqui!</span></div> :
          <div className="product-grid">{visibleProducts.map(p => <article className="product-card" key={p.id}>
            <div className="product-image">{p.image_url ? <img src={p.image_url} alt={p.name}/> : <div className="image-placeholder"><ShoppingBag size={34}/><span>JUNIOR ISAACS IMPORTS</span></div>}
              {p.category && <span className="category-tag">{p.category}</span>}
              {isAdmin && <div className="card-admin"><button onClick={() => openEdit(p)} title="Editar"><Pencil size={16}/></button><button onClick={() => deleteProduct(p.id)} title="Excluir"><Trash2 size={16}/></button></div>}
            </div>
            <div className="product-info"><h3>{p.name}</h3>{p.description && <p>{p.description}</p>}<strong>{money(p.price)}</strong></div>
          </article>)}</div>}
      </section>
    </main>

    <footer><div className="footer-brand">JUNIOR ISAACS <b>IMPORTS</b></div><span>Qualidade, estilo e confiança.</span><a href={`https://wa.me/${import.meta.env.VITE_WHATSAPP || '5586999046748'}`} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Fale conosco pelo WhatsApp</a><small>© {new Date().getFullYear()} Junior Isaacs Imports</small></footer>

    {loginOpen && <div className="modal-backdrop" onClick={() => setLoginOpen(false)}><div className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setLoginOpen(false)}><X/></button><span className="eyebrow">ACESSO RESTRITO</span><h2>Painel <em>administrativo</em></h2><p>Entre com seu usuário e a senha cadastrada no Supabase.</p><form onSubmit={login}><label>Usuário</label><input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required/><label>Senha</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required/>{loginError && <div className="error">{loginError}</div>}<button className="gold-button full" disabled={!supabase}>Entrar</button></form></div></div>}

    {editing !== null && isAdmin && <div className="modal-backdrop" onClick={() => setEditing(null)}><div className="modal product-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setEditing(null)}><X/></button><span className="eyebrow">GERENCIAR CATÁLOGO</span><h2>{editing === 'new' ? 'Novo produto' : 'Editar produto'}</h2><form onSubmit={saveProduct}><label>Nome do produto</label><input value={form.name} onChange={e => setForm({...form, name:e.target.value})} required/><label>Descrição</label><textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})}/><div className="form-row"><div><label>Preço (R$)</label><input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price:e.target.value})} required/></div><div><label>Categoria</label><input value={form.category} onChange={e => setForm({...form, category:e.target.value})}/></div></div><label>Foto do produto</label><label className="upload-button"><Upload size={17}/> Escolher imagem<input type="file" accept="image/*" onChange={e => uploadImage(e.target.files?.[0])}/></label>{form.image_url && <img className="preview" src={form.image_url} alt="Prévia do produto"/>}<button className="gold-button full" disabled={saving}>{saving ? 'Salvando...' : 'Salvar produto'}</button></form></div></div>}

    {notice && <div className="toast" onClick={() => setNotice('')}>{notice}<button><X size={14}/></button></div>}
  </div>
}
