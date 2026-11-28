import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/orders/mine').then(setOrders);
  useEffect(() => { load(); }, []);

  const move = async (id, status) => {
    try { await api(`/orders/${id}/status`, { method: 'PATCH', body: { status } }); setErr(''); load(); }
    catch (e) { setErr(e.message); }
  };

  return (
    <>
      <h2>{user.role === 'farmer' ? 'Orders you received' : 'Your orders'}</h2>
      {err && <p className="err">{err}</p>}
      {orders.length === 0 && <p className="muted">No orders yet.</p>}
      {orders.map(o => (
        <div className="card listing" key={o._id}>
          <div>
            <h3 className="cap">{o.produce?.crop || 'Removed listing'} · {o.quantity} kg</h3>
            <p>Total ₹{o.totalPrice} · {user.role === 'farmer' ? 'Buyer: ' + o.buyer?.name : 'Farmer: ' + o.farmer?.name}</p>
            <span className={'status ' + o.status}>{o.status}</span>
          </div>
          <div className="buy">
            {user.role === 'farmer' && o.status === 'pending' && <>
              <button onClick={() => move(o._id, 'confirmed')}>Confirm</button>
              <button className="danger" onClick={() => move(o._id, 'rejected')}>Reject</button></>}
            {user.role === 'farmer' && o.status === 'confirmed' && <button onClick={() => move(o._id, 'completed')}>Mark completed</button>}
            {user.role === 'buyer' && o.status === 'pending' && <button className="danger" onClick={() => move(o._id, 'cancelled')}>Cancel order</button>}
          </div>
        </div>
      ))}
    </>
  );
}
