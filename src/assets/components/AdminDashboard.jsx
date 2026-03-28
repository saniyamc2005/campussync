import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, LayoutDashboard, Database, LogOut, Building, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState({ name: '', type: 'Laboratory', capacity: '', location: '' });

  // 1. Fetch resources to display in the admin table
  const fetchResources = async () => {
    const res = await axios.get('http://localhost:5000/api/resources');
    setResources(res.data);
  };

  useEffect(() => { fetchResources(); }, []);

  // 2. Add New Resource Logic
  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/resources', formData);
      alert("Added to Database!");
      setFormData({ name: '', type: 'Laboratory', capacity: '', location: '' });
      fetchResources(); // Refresh list
    } catch (err) { alert("Error adding resource"); }
  };

  // 3. Delete Resource Logic
  const handleDelete = async (id) => {
    if (window.confirm("Delete this resource forever?")) {
      await axios.delete(`http://localhost:5000/api/resources/${id}`);
      fetchResources();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* SIDEBAR */}
      <div className="w-64 bg-black text-white p-8 hidden md:block">
        <h1 className="text-xl font-black tracking-tighter mb-12">ADMIN PANEL</h1>
        <div className="space-y-6">
          <button className="flex items-center gap-3 text-white font-bold text-sm uppercase"><LayoutDashboard size={18}/> Overview</button>
          <button className="flex items-center gap-3 text-slate-500 font-bold text-sm uppercase"><Database size={18}/> Database</button>
          <button onClick={() => navigate('/auth')} className="flex items-center gap-3 text-red-400 font-bold text-sm uppercase mt-20"><LogOut size={18}/> Logout</button>
        </div>
      </div>

      <main className="flex-1 p-10">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-black">System Management</h2>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
             <User size={16} className="text-slate-400" />
             <span className="text-xs font-black uppercase">Administrator</span>
          </div>
        </div>

        {/* ADD RESOURCE FORM */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 mb-10">
          <h3 className="font-black text-xs uppercase tracking-widest text-slate-400 mb-6">Create New Resource</h3>
          <form onSubmit={handleAddResource} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              placeholder="RESOURCE NAME" className="bg-slate-50 p-4 rounded-xl border-none outline-none font-bold text-xs" 
              value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required 
            />
            <select 
              className="bg-slate-50 p-4 rounded-xl border-none outline-none font-bold text-xs"
              value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <option value="Laboratory">Laboratory</option>
              <option value="Seminar Hall">Seminar Hall</option>
              <option value="Equipment">Equipment</option>
            </select>
            <input 
              placeholder="CAPACITY" type="number" className="bg-slate-50 p-4 rounded-xl border-none outline-none font-bold text-xs" 
              value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: e.target.value})} required 
            />
            <button type="submit" className="bg-black text-white rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all">
              <Plus size={16}/> Add Resource
            </button>
          </form>
        </motion.div>

        {/* DATA TABLE */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Name</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Type</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Capacity</th>
                <th className="p-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((res) => (
                <tr key={res.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="p-6 font-bold text-sm uppercase">{res.name}</td>
                  <td className="p-6"><span className="bg-slate-100 px-3 py-1 rounded-full text-[9px] font-black uppercase">{res.type}</span></td>
                  <td className="p-6 font-bold text-xs text-slate-500">{res.capacity} Persons</td>
                  <td className="p-6 text-right">
                    <button onClick={() => handleDelete(res.id)} className="p-3 text-slate-300 hover:text-red-500 transition-all">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;