import React, { useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/api';
import { Search, Mail, Shield, User, Clock } from 'lucide-react';

const AdminUsers: React.FC = () => {
  const [search, setSearch] = useState('');

  // Fetch Users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users-list'],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data || [];
    },
  });

  const filteredUsers = users.filter(
    (userItem: any) =>
      userItem.name.toLowerCase().includes(search.toLowerCase()) ||
      userItem.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">User Directory</h1>
        <p className="text-slate-400 text-xs mt-1">Browse, view, and manage university students and system administrators.</p>
      </div>

      {/* Search directory */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
        <input
          type="text"
          placeholder="Search by name or email address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl glass-input text-sm"
        />
      </div>

      {/* Users table */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-white/5 border border-white/5 animate-pulse"></div>
          ))}
        </div>
      ) : filteredUsers.length > 0 ? (
        <GlassCard className="p-0 border border-white/10 overflow-hidden" hoverEffect={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="p-4 pl-6">Profile</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 pr-6">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300 text-sm">
                {filteredUsers.map((userItem: any) => (
                  <tr key={userItem._id} className="hover:bg-white/5 transition-all">
                    <td className="p-4 pl-6 flex items-center space-x-3">
                      <img
                        src={userItem.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                        alt="Profile"
                        className="w-9 h-9 rounded-full object-cover border border-white/10 bg-slate-900"
                      />
                      <span className="font-semibold text-slate-200">{userItem.name}</span>
                    </td>
                    <td className="p-4 text-slate-400">
                      <span className="flex items-center space-x-1">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{userItem.email}</span>
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          userItem.role === 'admin'
                            ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20'
                            : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                        }`}
                      >
                        {userItem.role}
                      </span>
                    </td>
                    <td className="p-4 pr-6 text-slate-500">
                      <span className="flex items-center space-x-1 text-xs">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{new Date(userItem.createdAt).toLocaleDateString()}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="text-center py-12" hoverEffect={false}>
          <p className="text-slate-400">No users found matching search query.</p>
        </GlassCard>
      )}
    </div>
  );
};

export default AdminUsers;
