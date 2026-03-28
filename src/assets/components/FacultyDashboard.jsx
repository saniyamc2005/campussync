import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, LogOut, RefreshCw, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';

const API = 'http://localhost:5000/api';

const statusConfig = {
  Pending:   { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: '⏳' },
  Approved:  { color: 'bg-green-100 text-green-700 border-green-200',   icon: '✅' },
  Rejected:  { color: 'bg-red-100 text-red-700 border-red-200',         icon: '❌' },
  Completed: { color: 'bg-blue-100 text-blue-700 border-blue-200',      icon: '🏁' },
  Cancelled: { color: 'bg-gray-100 text-gray-500 border-gray-200',      icon: '🚫' },
};

const FacultyDashboard = () => {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      const raw = localStorage.getItem('campussync_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  });

  const [pendingBookings, setPendingBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [tab, setTab] = useState('pending');   // 'pending' | 'all'
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'faculty') {
      navigate('/auth');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pendRes, allRes] = await Promise.all([
        axios.get(`${API}/bookings/pending`),
        axios.get(`${API}/bookings/all`),
      ]);
      setPendingBookings(pendRes.data);
      setAllBookings(allRes.data);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Could not load bookings',
        text: err.response?.data?.message || 'Is the backend running on port 5000?',
        background: '#fff',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, resourceName) => {
    const result = await Swal.fire({
      title: 'Approve Booking?',
      text: `Approve the request for "${resourceName}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#000',
      confirmButtonText: 'Yes, Approve',
      background: '#fff',
    });
    if (!result.isConfirmed) return;

    try {
      await axios.put(`${API}/bookings/${id}/approve`);
      Swal.fire({ title: 'Approved!', icon: 'success', timer: 1500, showConfirmButton: false, background: '#fff' });
      fetchData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Could not approve', 'error');
    }
  };

  const handleReject = async (id, resourceName) => {
    const { value: reason, isConfirmed } = await Swal.fire({
      title: 'Reject Booking',
      text: `Rejecting request for "${resourceName}". Provide a reason (optional):`,
      input: 'text',
      inputPlaceholder: 'e.g. Scheduled for maintenance',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Reject',
      background: '#fff',
    });
    if (!isConfirmed) return;

    try {
      await axios.put(`${API}/bookings/${id}/reject`, { reason: reason || 'Rejected by faculty' });
      Swal.fire({ title: 'Rejected', icon: 'info', timer: 1500, showConfirmButton: false, background: '#fff' });
      fetchData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Could not reject', 'error');
    }
  };

  const formatDate = (d) => {
    try {
      const date = d instanceof Date ? d : new Date(d);
      return date.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    } catch { return String(d); }
  };

  const handleLogout = () => {
    localStorage.removeItem('campussync_user');
    navigate('/auth');
  };

  const displayList = tab === 'pending' ? pendingBookings : allBookings;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">

      {/* NAVBAR */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white font-black text-sm">CS</div>
          <div>
            <h1 className="text-lg font-black tracking-tighter leading-none uppercase">CampusSync</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Faculty Portal • TCE</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all"
          >
            Resources
          </button>
          <button
            onClick={() => navigate('/my-bookings')}
            className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all flex items-center gap-2"
          >
            <BookOpen size={14} /> My Bookings
          </button>
          <button
            onClick={fetchData}
            className="p-3 hover:bg-slate-100 text-slate-400 rounded-2xl transition-all"
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={handleLogout}
            className="p-3 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-2xl transition-all"
          >
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-10">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h2 className="text-4xl font-black tracking-tight mb-1">Booking Approvals</h2>
          <p className="text-slate-400 font-medium italic">
            Welcome, {user.username} — review and manage student booking requests
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-yellow-50 border border-yellow-100 rounded-2xl p-4 text-center">
            <p className="text-3xl font-black text-yellow-700">{pendingBookings.length}</p>
            <p className="text-yellow-600 text-xs font-bold uppercase tracking-widest mt-1">Pending</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
            <p className="text-3xl font-black text-green-700">
              {allBookings.filter(b => b.status === 'Approved').length}
            </p>
            <p className="text-green-600 text-xs font-bold uppercase tracking-widest mt-1">Approved</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center">
            <p className="text-3xl font-black text-red-700">
              {allBookings.filter(b => b.status === 'Rejected').length}
            </p>
            <p className="text-red-600 text-xs font-bold uppercase tracking-widest mt-1">Rejected</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {['pending', 'all'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${
                tab === t ? 'bg-black text-white border-black' : 'bg-white text-slate-400 border-slate-100'
              }`}
            >
              {t === 'pending' ? `Pending (${pendingBookings.length})` : 'All Bookings'}
            </button>
          ))}
        </div>

        {/* Booking Cards */}
        {loading ? (
          <div className="text-center py-24 text-slate-300 font-black uppercase tracking-widest text-sm animate-pulse">
            Loading bookings...
          </div>
        ) : displayList.length === 0 ? (
          <div className="text-center py-24 text-slate-300">
            <Clock className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-bold uppercase tracking-widest text-sm">
              {tab === 'pending' ? 'No pending requests 🎉' : 'No bookings yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayList.map((booking, i) => {
              const cfg = statusConfig[booking.status] || statusConfig.Pending;
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-white border border-slate-100 rounded-3xl p-6 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">

                      {/* Resource + status */}
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <h3 className="text-lg font-black uppercase tracking-tight">
                          {booking.resource_name}
                        </h3>
                        <span className={`text-[10px] px-3 py-1 rounded-full border font-black uppercase tracking-widest ${cfg.color}`}>
                          {cfg.icon} {booking.status}
                        </span>
                      </div>

                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">
                        {booking.resource_type} {booking.location ? `• ${booking.location}` : ''}
                      </p>

                      {/* Requester info */}
                      <div className="bg-slate-50 rounded-2xl px-4 py-3 mb-3 inline-flex gap-6">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Requested by</p>
                          <p className="text-xs font-black uppercase">{booking.username}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Email</p>
                          <p className="text-xs font-bold text-slate-600">{booking.email}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Role</p>
                          <p className="text-xs font-bold text-slate-600 capitalize">{booking.user_role}</p>
                        </div>
                      </div>

                      {/* Date/Time */}
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-bold">
                        <span>📅 {formatDate(booking.booking_date)}</span>
                        <span>⏰ {booking.start_time} – {booking.end_time}</span>
                      </div>

                      {/* Rejection reason */}
                      {booking.rejection_reason && (
                        <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2 font-bold">
                          ❌ Reason: {booking.rejection_reason}
                        </div>
                      )}
                    </div>

                    {/* Actions — only show for Pending */}
                    {booking.status === 'Pending' && (
                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          onClick={() => handleApprove(booking.id, booking.resource_name)}
                          className="flex items-center gap-2 px-5 py-3 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-2xl text-xs font-black uppercase tracking-widest transition-all"
                        >
                          <CheckCircle size={15} /> Approve
                        </button>
                        <button
                          onClick={() => handleReject(booking.id, booking.resource_name)}
                          className="flex items-center gap-2 px-5 py-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-2xl text-xs font-black uppercase tracking-widest transition-all"
                        >
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyDashboard;