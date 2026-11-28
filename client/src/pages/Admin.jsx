import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ crop: '', pricePerKg: '', date: today });
  const [trends, setTrends] = useState([]);
  const [msg, setMsg] = useState('');
  const load = () => api('/mandi/trends').then(setTrends);
  useEffect(() => { load(); }, []);

  const add = async e => {
    e.preventDefault();
    try { await api('/mandi', { method: 'POST', body: f }); setMsg('Saved ' + f.crop + ' price.'); setF({ ...f, crop: '', pricePerKg: '' }); load(); }
    catch (x) { setMsg(x.message); }
  };

  return (
    <>
      <h2>Add daily mandi price</h2>
      <form className="card row" onSubmit={add}>
        <input placeholder="Crop" required value={f.crop} onChange={e => setF({ ...f, crop: e.target.value })} />
        <input placeholder="Price per kg (₹)" type="number" min="0" step="0.1" required value={f.pricePerKg} onChange={e => setF({ ...f, pricePerKg: e.target.value })} />
        <input type="date" required value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
        <button>Save price</button>
      </form>
      {msg && <p className="note">{msg}</p>}
      <h2>Current trends</h2>
      {trends.map(t => (
        <div className="card" key={t._id}>
          <h3 className="cap">{t._id} <span className={t.changePct >= 0 ? 'up' : 'down'}>{t.changePct >= 0 ? '+' : ''}{t.changePct}%</span></h3>
          <ul className="trend">{t.prices.map(p => <li key={p.date}><span>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span><b>₹{p.pricePerKg}</b></li>)}</ul>
        </div>
      ))}
    </>
  );
}
