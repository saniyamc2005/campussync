import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, ShieldCheck, BarChart3, Clock, ArrowRight, 
  LayoutDashboard, Globe, ChevronRight, UserCheck, Search, CheckCircle 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-black scroll-smooth">
      
      {/* --- NAVIGATION --- */}
      <nav className="flex items-center justify-between px-10 py-7 bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-black p-2 rounded-xl text-white shadow-lg shadow-slate-300">
            <LayoutDashboard size={22} />
          </div>
          <span className="text-xl font-bold tracking-tight uppercase text-black">CampusSync</span>
        </div>
        <div className="hidden md:flex gap-10 font-bold text-[11px] uppercase tracking-[0.2em] text-slate-700">
          <a href="#features" className="hover:text-black transition-colors">Features</a>
          <a href="#about" className="hover:text-black transition-colors">About</a>
          <a href="#how-it-works" className="hover:text-black transition-colors">How it Works</a>
        </div>
        <button 
          onClick={() => navigate('/auth')}
          className="bg-black text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-zinc-800 transition shadow-xl shadow-slate-200 active:scale-95"
        >
          Login
        </button>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative bg-white pt-20 pb-32 border-b border-slate-100 overflow-hidden">
        <div className="container mx-auto px-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div initial="hidden" animate="visible" variants={fadeIn} className="flex-1 text-left">
              <span className="inline-block px-5 py-2 mb-8 text-[11px] font-black tracking-[0.3em] text-black uppercase border-2 border-black rounded-full bg-slate-50">
                SkillSprint Hackathon 2026
              </span>
              <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tighter leading-[0.95] text-black">
                SMART CAMPUS <br />
                <span className="text-slate-400">RESOURCE BOOKING.</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-800 mb-12 leading-relaxed max-w-xl font-bold">
                A centralized, real-time platform designed for the next generation of campus management. Efficient. Transparent. Conflict-free.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <button onClick={() => navigate('/auth')} className="w-full sm:w-auto flex items-center justify-center gap-3 bg-black text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-zinc-800 transition shadow-2xl group active:scale-95">
                  Get Started <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                </button>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 relative w-full">
              <div className="relative z-10 rounded-[3rem] overflow-hidden border-[10px] border-white shadow-2xl transform lg:rotate-2">
                <img 
                  src="https://content.jdmagicbox.com/comp/gadag/42/9999pmulblrstd2000442/catalogue/tontadarya-college-of-engineering-mundargi-road-gadag-gadag-colleges-zr3xsa5.jpg" 
                  alt="TCE Gadag" className="w-full h-[500px] object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </header>

      {/* --- NEW: ABOUT SECTION --- */}
      <section id="about" className="py-32 bg-white">
        <div className="container mx-auto px-10">
          <div className="grid md:grid-cols-2 gap-20 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-4xl font-bold mb-6">Built for Tontadarya College of Engineering</h2>
              <p className="text-slate-700 text-lg leading-relaxed mb-6 font-medium">
                CampusSync was conceptualized during the 2026 SkillSprint Hackathon to solve a real-world problem: the chaotic manual management of seminar halls, labs, and projectors.
              </p>
              <p className="text-slate-700 text-lg leading-relaxed font-medium">
                Our mission is to digitize every physical asset on campus, allowing faculty to focus on teaching and students to focus on learning, rather than worrying about availability.
              </p>
            </div>
            <div className="order-1 md:order-2 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-center">
                <h4 className="text-4xl font-bold mb-2">100%</h4>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">Digital</p>
              </div>
              <div className="bg-black p-8 rounded-3xl text-white text-center">
                <h4 className="text-4xl font-bold mb-2">0</h4>
                <p className="text-xs font-black uppercase tracking-widest text-zinc-500">Conflicts</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="py-32 bg-[#FAFAFA]">
        <div className="container mx-auto px-10">
          <div className="mb-16">
            <h2 className="text-4xl font-bold tracking-tight mb-4">Core Features</h2>
            <div className="w-20 h-2 bg-black"></div>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { icon: Clock, title: 'Real-time Updates', desc: 'Instantly check laboratory or equipment status across the entire campus.' },
              { icon: ShieldCheck, title: 'Zero Conflicts', desc: 'Automated logic acts as a 24/7 digital gatekeeper.' },
              { icon: BarChart3, title: 'Smart Insights', desc: 'Detailed analytics for administrators to optimize facility utilization.' }
            ].map((f, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 hover:border-black transition-all shadow-sm">
                <div className="w-14 h-14 bg-black text-white rounded-2xl flex items-center justify-center mb-8"><f.icon size={26} /></div>
                <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                <p className="text-slate-700 font-bold">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- NEW: HOW IT WORKS SECTION --- */}
      <section id="how-it-works" className="py-32 bg-white">
        <div className="container mx-auto px-10 text-center">
          <h2 className="text-4xl font-bold mb-16">Simple 3-Step Process</h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connection Line (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 z-0"></div>
            
            {[
              { icon: UserCheck, step: '01', title: 'Authenticate', desc: 'Log in with your college credentials as a Student, Faculty, or Admin.' },
              { icon: Search, step: '02', title: 'Find Resource', desc: 'Search for available labs, seminar halls, or projectors in real-time.' },
              { icon: CheckCircle, step: '03', title: 'Instant Booking', desc: 'Reserve your slot instantly. Faculty can use priority override if needed.' }
            ].map((s, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center">
                <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-slate-300">
                  <s.icon size={32} />
                </div>
                <p className="text-[10px] font-black tracking-[0.3em] text-slate-400 mb-2 uppercase">Step {s.step}</p>
                <h3 className="text-xl font-bold mb-4">{s.title}</h3>
                <p className="text-slate-600 font-medium max-w-xs">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-white py-20 px-10 border-t border-slate-200">
        <div className="container mx-auto grid md:grid-cols-4 gap-12 text-left">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-black p-2 rounded-lg text-white"><LayoutDashboard size={20} /></div>
              <span className="text-xl font-bold tracking-tight uppercase">CampusSync</span>
            </div>
            <p className="max-w-xs text-slate-700 font-bold text-sm leading-relaxed">
              Developed for Tontadarya College of Engineering, Gadag. 
            </p>
          </div>
          <div>
            <h4 className="font-black text-[11px] uppercase tracking-[0.3em] text-slate-400 mb-6 font-black">Quick Links</h4>
            <ul className="space-y-3 text-sm font-bold text-slate-800">
              <li><a href="#features" className="hover:text-black">Features</a></li>
              <li><a href="#about" className="hover:text-black">About</a></li>
              <li><a href="#how-it-works" className="hover:text-black">How it Works</a></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;