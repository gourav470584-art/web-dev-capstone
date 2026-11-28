import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { Login, Register } from './pages/AuthPages.jsx';
import Browse from './pages/Browse.jsx';
import MyProduce from './pages/MyProduce.jsx';
import Orders from './pages/Orders.jsx';
import Admin from './pages/Admin.jsx';

const home = { buyer: '/browse', farmer: '/my-produce', admin: '/admin' };

// Client-side RBAC (the real enforcement is on the server)
function Guard({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={home[user.role]} replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="bar">
        <strong className="brand">FarmDirect</strong>
        {user && (
          <nav>
            {user.role === 'buyer' && <NavLink to="/browse">Browse produce</NavLink>}
            {user.role === 'farmer' && <NavLink to="/my-produce">My produce</NavLink>}
            {user.role !== 'admin' && <NavLink to="/orders">Orders</NavLink>}
            {user.role === 'admin' && <NavLink to="/admin">Mandi prices</NavLink>}
            <span className="who">{user.name} ({user.role})</span>
            <button className="ghost" onClick={logout}>Log out</button>
          </nav>
        )}
      </header>
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/browse" element={<Guard roles={['buyer']}><Browse /></Guard>} />
          <Route path="/my-produce" element={<Guard roles={['farmer']}><MyProduce /></Guard>} />
          <Route path="/orders" element={<Guard roles={['buyer', 'farmer']}><Orders /></Guard>} />
          <Route path="/admin" element={<Guard roles={['admin']}><Admin /></Guard>} />
          <Route path="*" element={<Navigate to={user ? home[user.role] : '/login'} replace />} />
        </Routes>
      </main>
    </>
  );
}
