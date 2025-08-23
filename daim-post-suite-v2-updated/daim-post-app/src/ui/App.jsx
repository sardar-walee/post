import React, { useState, useEffect } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || 'https://daim-post.online'

const Card = ({ title, children }) => (
  <div style={{background:'white', borderRadius:16, padding:20, boxShadow:'0 10px 30px rgba(0,0,0,0.08)'}}>
    <h3 style={{marginTop:0}}>{title}</h3>
    {children}
  </div>
)

const Button = ({ children, ...props }) => (
  <button {...props} style={{padding:'10px 16px', borderRadius:12, border:'1px solid #eee', cursor:'pointer'}}>
    {children}
  </button>
)

export default function App(){
  const [emails, setEmails] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [form, setForm] = useState({to:'', subject:'', body:''})
  const [deliveryForm, setDeliveryForm] = useState({user_id:'', address:''})
  const [loading, setLoading] = useState(false)

  const load = async () => {
    const [e, d] = await Promise.all([
      fetch(`${API_BASE}/emails`).then(r=>r.json()).catch(()=>[]),
      fetch(`${API_BASE}/deliveries`).then(r=>r.json()).catch(()=>[]),
    ])
    setEmails(e || [])
    setDeliveries(d || [])
  }

  useEffect(()=>{ load() }, [])

  const sendEmail = async () => {
    setLoading(true)
    await fetch(`${API_BASE}/emails/send`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form)})
    setForm({to:'', subject:'', body:''})
    await load()
    setLoading(false)
  }

  const createDelivery = async () => {
    setLoading(true)
    await fetch(`${API_BASE}/deliveries/create`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({...deliveryForm, user_id: Number(deliveryForm.user_id)})})
    setDeliveryForm({user_id:'', address:''})
    await load()
    setLoading(false)
  }

  const updateDelivery = async (id, status) => {
    setLoading(true)
    await fetch(`${API_BASE}/deliveries/${id}/status`, {method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({status})})
    await load()
    setLoading(false)
  }

  return (
    <div style={{minHeight:'100vh', background:'#f6f7fb', fontFamily:'Inter, system-ui, Arial', padding:24}}>
      <div style={{maxWidth:1100, margin:'0 auto', display:'grid', gap:24}}>
        <header style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <h1 style={{margin:0}}>DAIM Post — Mail & Delivery</h1>
          <small style={{opacity:.7}}>API: {API_BASE}</small>
        </header>

        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:24}}>
          <Card title="Send Email">
            <div style={{display:'grid', gap:12}}>
              <input placeholder="To" value={form.to} onChange={e=>setForm({...form, to:e.target.value})} />
              <input placeholder="Subject" value={form.subject} onChange={e=>setForm({...form, subject:e.target.value})} />
              <textarea placeholder="Body (HTML allowed)" rows={6} value={form.body} onChange={e=>setForm({...form, body:e.target.value})} />
              <Button onClick={sendEmail} disabled={loading || !form.to || !form.subject || !form.body}>{loading ? 'Sending...' : 'Send Email'}</Button>
            </div>
          </Card>

          <Card title="Create Delivery">
            <div style={{display:'grid', gap:12}}>
              <input placeholder="User ID" value={deliveryForm.user_id} onChange={e=>setDeliveryForm({...deliveryForm, user_id:e.target.value})} />
              <input placeholder="Address" value={deliveryForm.address} onChange={e=>setDeliveryForm({...deliveryForm, address:e.target.value})} />
              <Button onClick={createDelivery} disabled={loading || !deliveryForm.user_id || !deliveryForm.address}>{loading ? 'Creating...' : 'Create Delivery'}</Button>
            </div>
          </Card>
        </div>

        <Card title="Emails">
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%', borderCollapse:'collapse'}}>
              <thead><tr><th>ID</th><th>To</th><th>Subject</th><th>Status</th><th>Created</th></tr></thead>
              <tbody>
                {emails.map(e => (
                  <tr key={e.id}>
                    <td>{e.id}</td>
                    <td>{e.recipient}</td>
                    <td>{e.subject}</td>
                    <td>{e.status}</td>
                    <td>{new Date(e.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Deliveries">
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%', borderCollapse:'collapse'}}>
              <thead><tr><th>ID</th><th>User</th><th>Email</th><th>Address</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {deliveries.map(d => (
                  <tr key={d.id}>
                    <td>{d.id}</td>
                    <td>{d.username}</td>
                    <td>{d.email}</td>
                    <td>{d.address}</td>
                    <td>{d.status}</td>
                    <td>{new Date(d.created_at).toLocaleString()}</td>
                    <td style={{display:'flex', gap:8}}>
                      {['pending','in_transit','delivered','cancelled'].map(s => (
                        <Button key={s} onClick={()=>updateDelivery(d.id, s)} disabled={loading || d.status===s}>{s}</Button>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
