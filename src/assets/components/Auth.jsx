import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

const Auth = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');       // 'login' | 'signup'
  const [role, setRole] = useState('student');     // 'student' | 'faculty' | 'admin'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ username: '', email: '', password: '' });

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        await axios.post(`${API}/register`, { ...form, role });
        setMode('login');
        setError('✅ Registered! Please log in.');
        setLoading(false);
        return;
      }

      const res = await axios.post(`${API}/login`, {
        email: form.email,
        password: form.password,
        role,
      });

      // ✅ FIX: always use ONE key so every component finds it
      localStorage.setItem('campussync_user', JSON.stringify(res.data.user));

      if (role === 'admin') navigate('/admin');
      else if (role === 'faculty') navigate('/faculty');
      else navigate('/dashboard');

    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const roles = ['student', 'faculty', 'admin'];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="bg-black p-2 rounded-xl text-white">
            <LayoutDashboard size={22} />
          </div>
          <span className="text-xl font-black tracking-tight uppercase">CampusSync</span>
        </div>

        <h2 className="text-3xl font-black tracking-tight mb-2">
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>
        <p className="text-slate-400 text-sm font-bold mb-8">
          {mode === 'login' ? 'Sign in to continue' : 'Register for TCE CampusSync'}
        </p>

        {/* Role Toggle */}
        <div className="flex gap-2 mb-8 bg-slate-50 p-1 rounded-2xl">
          {roles.map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                role === r ? 'bg-black text-white' : 'text-slate-400'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-8">
          {['login', 'signup'].map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); }}
              className={`px-5 py-2 rounded-xl font-black text-xs uppercase tracking-widest border transition-all ${
                mode === m ? 'border-black bg-black text-white' : 'border-slate-200 text-slate-400'
              }`}
            >
              {m === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {error && (
          <div className={`mb-6 px-4 py-3 rounded-xl text-xs font-bold border ${
            error.startsWith('✅')
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence>
            {mode === 'signup' && (
              <motion.input
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                placeholder="USERNAME"
                className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-xs border border-slate-100 focus:border-black transition-all"
                value={form.username}
                onChange={e => update('username', e.target.value)}
                required={mode === 'signup'}
              />
            )}
          </AnimatePresence>

          <input
            type="email"
            placeholder="EMAIL ADDRESS"
            className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-xs border border-slate-100 focus:border-black transition-all"
            value={form.email}
            onChange={e => update('email', e.target.value)}
            required
          />

          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="PASSWORD"
              className="w-full bg-slate-50 p-4 rounded-2xl outline-none font-bold text-xs border border-slate-100 focus:border-black transition-all pr-12"
              value={form.password}
              onChange={e => update('password', e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(s => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 mt-2"
          >
            {loading ? 'Please wait...' : mode === 'login' ? `Log In as ${role}` : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 font-bold mt-8">
          Tontadarya College of Engineering • SkillSprint 2026
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;