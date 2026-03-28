import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Calendar, Clock, MapPin, 
  ChevronRight, Laptop, Presentation, 
  CheckCircle2, X, LogOut, User, BookOpen
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';

const API = "http://localhost:5000/api";

const UserDashboard = () => {
  const navigate = useNavigate();
  
  const [user, setUser] = useState(() => {
    // Support BOTH storage keys (old 'user' and new 'campussync_user')
    const saved = localStorage.getItem('campussync_user') || localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (!user) navigate('/auth');
  }, [user, navigate]);

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [bookingStatus, setBookingStatus] = useState('idle');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const fetchResources = async () => {
    try {
      const response = await axios.get(`${API}/resources`);
      setResources(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Fetch error:", err);
      setLoading(false);
      Swal.fire('Server Offline', 'Could not connect to the database. Is the backend running?', 'error');
    }
  };

  useEffect(() => {
    if (user) fetchResources();
  }, [user]);

  const handleConfirmBooking = async () => {
    if (!user || !user.id) {
      return Swal.fire('Error', 'Session expired. Please login again.', 'error');
    }
    if (startTime >= endTime) {
      return Swal.fire('Invalid Time', 'End time must be after start time!', 'warning');
    }

    setBookingStatus('loading');

    try {
      await axios.post(`${API}/bookings`, {
        user_id: user.id,
        resource_id: selectedResource.id,
        booking_date: bookingDate,
        start_time: startTime,
        end_time: endTime
      });

      setBookingStatus('success');
      Swal.fire({
        icon: 'success',
        title: '✅ Request Submitted!',
        text: `Booking for ${selectedResource.name} is now Pending approval.`,
        timer: 2500,
        showConfirmButton: false,
        background: '#fff',
      });

      setTimeout(() => {
        setShowModal(false);
        setBookingStatus('idle');
        fetchResources();
      }, 2500);

    } catch (err) {
      setBookingStatus('idle');
      const msg = err.response?.data?.message || 'Failed to process booking. Try again.';
      Swal.fire('Booking Failed', msg, 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('campussync_user');
    localStorage.removeItem('user');
    navigate('/auth');
  };

  const filteredResources = resources.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || res.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (!user) return null;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white font-black text-slate-300 animate-pulse uppercase tracking-[0.2em]">
      Syncing Facilities...
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">

      {/* ── NAVBAR with My Bookings link ── */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white font-black text-sm">CS</div>
          <div>
            <h1 className="text-lg font-black tracking-tighter leading-none uppercase">CampusSync</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Student Portal • TCE</p>
          </div>
        </div>

        {/* Center nav links */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-black text-white"
          >
            Resources
          </button>
          <button
            onClick={() => navigate('/my-bookings')}
            className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all flex items-center gap-2"
          >
            <BookOpen size={14} />
            My Bookings
          </button>
          {/* Show Faculty link if role is faculty */}
          {user.role === 'faculty' && (
            <button
              onClick={() => navigate('/faculty')}
              className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-all"
            >
              Approvals
            </button>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logged in as</p>
            <p className="text-xs font-bold uppercase">{user.username}</p>
            <p className="text-[10px] text-slate-300 uppercase">{user.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-3 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-2xl transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 pt-12">
        <header className="mb-12">
          <h2 className="text-4xl font-black tracking-tight mb-2">Available Facilities</h2>
          <p className="text-slate-400 font-medium italic">Reserve labs or halls for your research and presentations.</p>
        </header>

        {/* SEARCH & FILTERS */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            <input
              type="text" placeholder="Search by name..."
              className="w-full pl-12 pr-6 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none font-bold text-sm transition-all focus:border-black"
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {["All", "Laboratory", "Seminar Hall"].map((cat) => (
              <button
                key={cat} onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-4 rounded-2xl font-bold text-xs uppercase border transition-all ${
                  selectedCategory === cat ? 'bg-black text-white border-black' : 'bg-white text-slate-400 border-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* RESOURCE GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.length > 0 ? filteredResources.map((res) => (
            <motion.div
              layout key={res.id}
              className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded-2xl ${res.status === 'Available' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                  {res.type === 'Laboratory' ? <Laptop size={24} /> : <Presentation size={24} />}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                  res.status === 'Available' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {res.status}
                </span>
              </div>

              <h3 className="text-xl font-bold mb-2 uppercase tracking-tight">{res.name}</h3>
              <div className="space-y-3 mb-8 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                <div className="flex items-center gap-2"><MapPin size={14} /> {res.location || 'Campus'}</div>
                <div className="flex items-center gap-2"><User size={14} /> Capacity: {res.capacity}</div>
              </div>

              <button
                onClick={() => { setSelectedResource(res); setShowModal(true); }}
                className="w-full py-4 bg-slate-50 hover:bg-black text-slate-400 hover:text-white rounded-2xl font-bold text-xs uppercase transition-all flex items-center justify-center gap-2 group/btn"
              >
                Book This Slot
                <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )) : (
            <div className="col-span-full py-20 text-center text-slate-300 font-bold uppercase tracking-widest">
              No facilities found matching your search.
            </div>
          )}
        </div>
      </main>

      {/* BOOKING MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] p-10 relative shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tighter">
                    Book {selectedResource?.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Request will be sent for approval
                  </p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-50 rounded-xl">
                  <X size={20} />
                </button>
              </div>

              {/* Resource Info Badge */}
              <div className="bg-slate-50 rounded-2xl px-5 py-3 mb-6 flex items-center justify-between border border-slate-100">
                <div className="flex items-center gap-3">
                  {selectedResource?.type === 'Laboratory'
                    ? <Laptop size={18} className="text-slate-400" />
                    : <Presentation size={18} className="text-slate-400" />}
                  <div>
                    <p className="text-xs font-black uppercase">{selectedResource?.type}</p>
                    <p className="text-[10px] text-slate-400">Capacity: {selectedResource?.capacity}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                  selectedResource?.status === 'Available'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-orange-100 text-orange-700'
                }`}>
                  {selectedResource?.status}
                </span>
              </div>

              <div className="space-y-4 mb-10">
                {/* Date */}
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Calendar size={12} /> Booking Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-white p-3 rounded-xl border border-slate-100 font-bold outline-none text-sm"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                  />
                </div>

                {/* Time */}
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Clock size={12} /> Time Range
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] text-slate-400 mb-1 font-bold">Start</p>
                      <input
                        type="time"
                        className="w-full bg-white p-3 rounded-xl border border-slate-100 font-bold text-xs"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 mb-1 font-bold">End</p>
                      <input
                        type="time"
                        className="w-full bg-white p-3 rounded-xl border border-slate-100 font-bold text-xs"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Info note */}
              <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 mb-6 flex items-start gap-3">
                <Clock size={14} className="text-amber-500 mt-0.5 shrink-0" />
                <p className="text-[11px] text-amber-700 font-bold">
                  Your booking will be <strong>Pending</strong> until approved by a Faculty member.
                  You'll see the status in <strong>My Bookings</strong>.
                </p>
              </div>

              <button
                onClick={handleConfirmBooking}
                disabled={bookingStatus === 'loading'}
                className="w-full bg-black text-white font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-3 uppercase text-xs tracking-widest disabled:opacity-50 hover:bg-slate-800"
              >
                {bookingStatus === 'loading' ? 'Submitting Request...' : 'Submit Booking Request'}
                <CheckCircle2 size={18} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserDashboard;