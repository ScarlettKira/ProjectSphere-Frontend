import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import './App.css';

function AppRoutes() {
  const [toast, setToast] = useState('');
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3000); return () => clearTimeout(timer); }, [toast]);

  return <div className="site-shell"><Routes>
    <Route path="/" element={<Home setToast={setToast}/>} />
    <Route path="/login" element={<Login setToast={setToast}/>} />
    <Route path="/dashboard" element={<Dashboard/>} />
    <Route path="*" element={<Navigate to="/" replace/>} />
  </Routes>{toast && <div className="toast" role="status">{toast}</div>}</div>;
}

export default function App() {
  return <BrowserRouter><AppRoutes/></BrowserRouter>;
}
