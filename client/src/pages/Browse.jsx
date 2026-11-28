import { useEffect, useState } from 'react';
import { api } from '../api.js';

const tagText = { above: 'Above mandi price', below: 'Below mandi price', equal: 'Same as mandi price', 'no-mandi-price': 'No mandi price yet' };

export default function Browse() {
  const [items, setItems] = useState([]);
  const [trends, setTrends] = useState([]);
  const [filter, setFilter] = useState({ crop: '', district: '' });
  const [qty, setQty] = useState({});
  const [msg, setMsg] = useState('');

  const load = () => {
    const q = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
    api('/produce?' + q).then(setItems).catch(e => setMsg(e.message));
  };
  useEffect(load, []);
  useEffect(() => { api('/mandi/trends').then(setTrends).catch(() => {}); }, []);

  const order = async p => {
    try {
      await api('/orders', { method: 'POST', body: { produceId: p._id, quantity: qty[p._id] || 1 } });
      setMsg('Order sent to ' + p.farmerName + '. Track it under Orders.');
      load();
    } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="split">
      <section>
        <h2>Produce from farmers</h2>
        <div className="row">
          <input placeholder="Crop (e.g. wheat)" value={filter.crop} onChange={e => setFilter({ ...filter, crop: e.target.value })} />
          <input placeholder="District" value={filter.district} onChange={e => setFilter({ ...filter, district: e.target.value })} />
          <button onClick={load}>Filter</button>
        </div>
        {msg && <p className="note">{msg}</p>}
        {items.length === 0 && <p className="muted">No produce matches. Clear the filters or check back later.</p>}
        {items.map(p => (
          <div className="card listing" key={p._id}>
            <div>
              <h3 className="cap">{p.crop} <small>· {p.district}</small></h3>
              <p>₹{p.pricePerKg}/kg · {p.quantity} kg available · by {p.farmerName}</p>
              {p.mandiPrice != null && <p className="muted">Today's mandi: ₹{p.mandiPrice}/kg</p>}
              <span className={'tag ' + p.priceTag}>{tagText[p.priceTag]}</span>
            </div>
            <div className="buy">
              <input type="number" min="1" max={p.quantity} defaultValue="1" onChange={e => setQty({ ...qty, [p._id]: e.target.value })} />
              <button onClick={() => order(p)}>Place order</button>
            </div>
          </div>
        ))}
      </section>

      <aside>
        <h2>Mandi price trends</h2>
        {trends.length === 0 && <p className="muted">The admin has not added mandi prices yet.</p>}
        {trends.map(t => (
          <div className="card" key={t._id}>
            <h3 className="cap">{t._id} <span className={t.changePct >= 0 ? 'up' : 'down'}>{t.changePct >= 0 ? '+' : ''}{t.changePct}%</span></h3>
            <ul className="trend">
              {t.prices.map(p => <li key={p.date}><span>{new Date(p.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span><b>₹{p.pricePerKg}</b></li>)}
            </ul>
          </div>
        ))}
      </aside>
    </div>
  );
}
