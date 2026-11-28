import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function MyProduce() {
  const empty = { crop: '', quantity: '', pricePerKg: '', district: '' };
  const [f, setF] = useState(empty);
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/produce/mine').then(setList);
  useEffect(() => { load(); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const add = async e => {
    e.preventDefault();
    try { await api('/produce', { method: 'POST', body: f }); setF(empty); setErr(''); load(); }
    catch (x) { setErr(x.message); }
  };
  const remove = async id => { await api('/produce/' + id, { method: 'DELETE' }); load(); };
  const reprice = async p => {
    const v = prompt('New price per kg for ' + p.crop, p.pricePerKg);
    if (v) { await api('/produce/' + p._id, { method: 'PUT', body: { quantity: p.quantity, pricePerKg: Number(v) } }); load(); }
  };

  return (
    <>
      <h2>List new produce</h2>
      <form className="card row" onSubmit={add}>
        <input placeholder="Crop" required value={f.crop} onChange={set('crop')} />
        <input placeholder="Quantity (kg)" type="number" min="1" required value={f.quantity} onChange={set('quantity')} />
        <input placeholder="Price per kg (₹)" type="number" min="0" step="0.5" required value={f.pricePerKg} onChange={set('pricePerKg')} />
        <input placeholder="District" required value={f.district} onChange={set('district')} />
        <button>Add listing</button>
      </form>
      {err && <p className="err">{err}</p>}
      <h2>Your listings</h2>
      {list.length === 0 && <p className="muted">You have not listed anything yet. Add your first crop above.</p>}
      {list.map(p => (
        <div className="card listing" key={p._id}>
          <div><h3 className="cap">{p.crop} <small>· {p.district}</small></h3><p>{p.quantity} kg at ₹{p.pricePerKg}/kg</p></div>
          <div className="buy"><button className="ghost" onClick={() => reprice(p)}>Change price</button><button className="danger" onClick={() => remove(p._id)}>Delete</button></div>
        </div>
      ))}
    </>
  );
}
