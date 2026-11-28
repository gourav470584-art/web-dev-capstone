import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const home = { buyer: '/browse', farmer: '/my-produce', admin: '/admin' };

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { const u = await login(f.email, f.password); nav(home[u.role]); }
    catch (x) { setErr(x.message); }
  };
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Log in</h2>
      {err && <p className="err">{err}</p>}
      <input placeholder="Email" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input placeholder="Password" type="password" required value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      <button>Log in</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'buyer', district: '' });
  const [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try { const u = await register(f); nav(home[u.role]); }
    catch (x) { setErr(x.message); }
  };
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Create account</h2>
      {err && <p className="err">{err}</p>}
      <input placeholder="Full name" required value={f.name} onChange={set('name')} />
      <input placeholder="Email" type="email" required value={f.email} onChange={set('email')} />
      <input placeholder="Password (6+ characters)" type="password" required value={f.password} onChange={set('password')} />
      <input placeholder="District" value={f.district} onChange={set('district')} />
      <select value={f.role} onChange={set('role')}>
        <option value="buyer">I want to buy produce</option>
        <option value="farmer">I am a farmer</option>
      </select>
      <button>Sign up</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
