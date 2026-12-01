import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';
import Wallets from './pages/Wallets';
import AddTransaction from './pages/AddTransaction';
import Success from './pages/Success';
import { isLoggedIn } from './api/client';

// Rute selain /login dan /register hanya bisa dibuka jika sudah punya token.
function RequireAuth({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/transaksi" element={<RequireAuth><Transactions /></RequireAuth>} />
      <Route path="/anggaran" element={<RequireAuth><Budget /></RequireAuth>} />
      <Route path="/dompet" element={<RequireAuth><Wallets /></RequireAuth>} />
      <Route path="/catat" element={<RequireAuth><AddTransaction /></RequireAuth>} />
      <Route path="/sukses" element={<RequireAuth><Success /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
