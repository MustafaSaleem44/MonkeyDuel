import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'Admin') {
      navigate('/dashboard');
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users');
        if (!res.ok) throw new Error('Failed to fetch users');
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user, navigate]);

  const handleToggleStatus = async (id) => {
    try {
      const res = await fetch(`/api/users/${id}/status`, { method: 'PUT' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to toggle status');
      }
      setUsers(users.map(u => (u._id === id ? { ...u, isActive: !u.isActive } : u)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleRole = async (id, currentRole) => {
    try {
      const newRole = currentRole === 'Admin' ? 'User' : 'Admin';
      const res = await fetch(`/api/users/${id}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to toggle role');
      }
      setUsers(users.map(u => (u._id === id ? { ...u, role: newRole } : u)));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto mt-12 px-4">
      <h2 className="text-3xl font-bold text-white mb-6">Admin Dashboard</h2>
      <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 border-b border-slate-700 text-gray-300">
              <th className="p-4 font-semibold text-sm uppercase">Username</th>
              <th className="p-4 font-semibold text-sm uppercase">Email</th>
              <th className="p-4 font-semibold text-sm uppercase">Role</th>
              <th className="p-4 font-semibold text-sm uppercase">Status</th>
              <th className="p-4 font-semibold text-sm uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {users.map(u => (
              <tr key={u._id} className="hover:bg-slate-750 transition-colors">
                <td className="p-4 text-white font-medium">{u.username}</td>
                <td className="p-4 text-gray-400">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.role === 'Admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {u.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button 
                    onClick={() => handleToggleRole(u._id, u.role)}
                    className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors"
                  >
                    Toggle Role
                  </button>
                  <button 
                    onClick={() => handleToggleStatus(u._id)}
                    disabled={u.role === 'Admin'}
                    className={`px-3 py-1 rounded text-sm transition-colors ${u.role === 'Admin' ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'}`}
                  >
                    {u.isActive ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admin;
