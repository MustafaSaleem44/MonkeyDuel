import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Admin from './pages/Admin';
import Game from './pages/Game';

function App() {
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith('/game');

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      {!isGameRoute && <Navbar />}
      <main className="flex-grow flex flex-col relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/game/:mode" element={<Game />} />
        </Routes>
      </main>
      {!isGameRoute && <Footer />}
    </div>
  );
}

export default App;
