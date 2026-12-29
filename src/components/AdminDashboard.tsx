import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck, Users, Stethoscope, GraduationCap, BookOpen,
  Search, Plus, Edit2, Trash2, CheckCircle2, XCircle, AlertCircle,
  Activity, Clock, RefreshCw, X, ShieldAlert, Heart, Download
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchWithAuth } from '../lib/api';
import { exportToCsv } from '../lib/exportCsv';

interface UserItem {
  _id: string;
  name: string;
  role: 'student' | 'doctor' | 'faculty' | 'parent' | 'admin';
  regNo?: string;
  block?: string;
  dob?: string;
  assignedProctor?: string;
  empId?: string;
  email?: string;
  linkedStudent?: string;
  createdAt: string;
}

interface HealthLogItem {
  _id: string;
  studentId: string;
  studentName: string;
  studentBlock: string;
  illness: string;
  diagnosis: string;
  prescription: string;
  expectedDuration?: string;
  status: 'active' | 'closed';
  leaveStatus?: 'none' | 'applied' | 'doctor_verified' | 'proctor_approved' | 'rejected';
  leaveStartDate?: string;
  leaveEndDate?: string;
  leaveReason?: string;
  createdAt: string;
}

const HOSTEL_BLOCKS = Array.from({ length: 8 }, (_, i) => `Block-${i + 1}`);

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'outbreak'>('users');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [logs, setLogs] = useState<HealthLogItem[]>([]);
  const [outbreakData, setOutbreakData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [editingLog, setEditingLog] = useState<HealthLogItem | null>(null);

  // User Form State
  const [formData, setFormData] = useState({
    name: '',
    role: 'student',
    password: '',
    regNo: '',
    block: '',
    dob: '',
    assignedProctor: '',
    empId: '',
    email: '',
    linkedStudent: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, logsRes] = await Promise.all([
        fetchWithAuth('/admin/stats'),
        fetchWithAuth(`/admin/users?role=${roleFilter}&search=${encodeURIComponent(searchTerm)}`),
        fetchWithAuth('/admin/logs')
      ]);
      setStats(statsRes);
      setUsers(usersRes);
      setLogs(logsRes);

      // Fetch outbreak analytics
      try {
        const outbreakRes = await fetchWithAuth('/health/analytics/outbreak');
        setOutbreakData(outbreakRes);
      } catch (e) {
        // Parent/doctor endpoint might fail if token role doesn't match
      }
    } catch (err: any) {
      console.error('Admin fetch error:', err);
      toast.error(err.message || 'Failed to load admin data. Please ensure you are logged in as Admin.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, searchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create user');

      toast.success(`User ${data.name} created successfully!`);
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Update User
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/users/${editingUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update user');

      toast.success(`User ${data.name} updated successfully!`);
      setEditingUser(null);
      resetForm();
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Delete User
  const handleDeleteUser = async (user: UserItem) => {
    if (!window.confirm(`Are you sure you want to delete user "${user.name}" (${user.role})?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete user');

      toast.success('User deleted successfully');
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Update Health Log
  const handleUpdateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/logs/${editingLog._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editingLog)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update log');

      toast.success('Medical record updated successfully');
      setEditingLog(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Delete Health Log
  const handleDeleteLog = async (log: HealthLogItem) => {
    if (!window.confirm(`Are you sure you want to delete medical record for "${log.studentName}" (${log.illness})?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/logs/${log._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete log');

      toast.success('Record deleted successfully');
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const openEditModal = (user: UserItem) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      role: user.role || 'student',
      password: '',
      regNo: user.regNo || '',
      block: user.block || '',
      dob: user.dob || '',
      assignedProctor: user.assignedProctor || '',
      empId: user.empId || '',
      email: user.email || '',
      linkedStudent: user.linkedStudent || ''
    });
  };

  const handleExportUsers = () => {
    const formatted = users.map(u => ({
      Name: u.name,
      Role: u.role,
      Identifier: u.regNo || u.empId || u.email || '',
      HostelBlock: u.block || '',
      DOB: u.dob || '',
      AssignedProctor: u.assignedProctor || '',
      LinkedStudent: u.linkedStudent || '',
      CreatedDate: new Date(u.createdAt).toLocaleDateString()
    }));
    exportToCsv(`VIT_Bhopal_Users_${new Date().toISOString().slice(0, 10)}`, formatted);
    toast.success('Users exported to CSV successfully');
  };

  const handleExportLogs = () => {
    const formatted = logs.map(l => ({
      StudentName: l.studentName,
      StudentID: l.studentId,
      HostelBlock: l.studentBlock,
      Illness: l.illness,
      Diagnosis: l.diagnosis,
      Prescription: l.prescription,
      Status: l.status,
      LeaveStatus: l.leaveStatus || 'none',
      LeaveStart: l.leaveStartDate ? new Date(l.leaveStartDate).toLocaleDateString() : '',
      LeaveEnd: l.leaveEndDate ? new Date(l.leaveEndDate).toLocaleDateString() : '',
      CreatedDate: new Date(l.createdAt).toLocaleDateString()
    }));
    exportToCsv(`VIT_Bhopal_Medical_Audit_Report_${new Date().toISOString().slice(0, 10)}`, formatted);
    toast.success('Medical logs exported to CSV successfully');
  };

  const resetForm = () => {
    setFormData({
      name: '',
      role: 'student',
      password: '',
      regNo: '',
      block: '',
      dob: '',
      assignedProctor: '',
      empId: '',
      email: '',
      linkedStudent: ''
    });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'student':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Student</span>;
      case 'doctor':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Doctor</span>;
      case 'faculty':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700">Faculty</span>;
      case 'parent':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">Parent</span>;
      case 'admin':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">Admin</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">{role}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center space-x-4">
          <div className="bg-white p-2 rounded-xl shadow-md hidden sm:block shrink-0">
            <img src="/vit-bhopal-logo.png" alt="VIT Bhopal" className="h-10 w-auto object-contain" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-purple-500/30 text-purple-100 px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-purple-400/30">Superuser</span>
              <span className="text-xs text-purple-200">System Admin Control Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">VIT Bhopal Health Administration</h1>
            <p className="text-purple-100 text-sm mt-1">Universal governance across Students, Doctors, Faculty, Parents, and Campus Medical Surveillance.</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={activeTab === 'users' ? handleExportUsers : handleExportLogs}
            className="flex items-center space-x-1.5 bg-purple-600/60 hover:bg-purple-600 text-white px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors border border-purple-400/40 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="flex items-center space-x-2 bg-white text-purple-700 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-purple-50 transition-colors shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Add New User</span>
          </button>
          <button
            onClick={fetchData}
            title="Refresh Data"
            className="p-2.5 bg-purple-600/50 hover:bg-purple-600 rounded-lg text-white transition-colors border border-purple-400/30"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Students</span>
            <GraduationCap className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.totalStudents ?? '...'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Doctors</span>
            <Stethoscope className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.totalDoctors ?? '...'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Faculty</span>
            <BookOpen className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.totalFaculty ?? '...'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Parents</span>
            <Users className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.totalParents ?? '...'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Active Cases</span>
            <Activity className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.activeCases ?? '...'}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Leaves Approved</span>
            <CheckCircle2 className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-800">{stats?.approvedLeaves ?? '...'}</div>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'users' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'logs' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Campus Medical Logs ({logs.length})</span>
        </button>
      </div>

      {/* ─── TAB 1: USER MANAGEMENT ────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Search & Filter Bar */}
          <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-slate-50">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, Reg No, Emp ID, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
              {['all', 'student', 'doctor', 'faculty', 'parent', 'admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                    roleFilter === role
                      ? 'bg-purple-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* User Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Identifier</th>
                  <th className="px-4 py-3">Details / Linked</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400">
                      No users found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-slate-800">{u.name}</td>
                      <td className="px-4 py-3">{getRoleBadge(u.role)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {u.regNo || u.empId || u.email || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {u.role === 'student' && (
                          <span>Block: <strong className="text-slate-700">{u.block || '—'}</strong> | Proctor: {u.assignedProctor || '—'}</span>
                        )}
                        {u.role === 'parent' && (
                          <span>Linked Student: <strong className="text-slate-700">{u.linkedStudent || '—'}</strong></span>
                        )}
                        {(u.role === 'doctor' || u.role === 'faculty') && (
                          <span>Emp ID: {u.empId}</span>
                        )}
                        {u.role === 'admin' && (
                          <span className="text-purple-600 font-medium">System Superuser</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(u)}
                          title="Edit user details"
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 inline" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u)}
                          title="Delete user"
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 2: MEDICAL LOGS & LEAVES ──────────────────────────────────── */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Diagnosis / Illness</th>
                  <th className="px-4 py-3">Prescription</th>
                  <th className="px-4 py-3">Case Status</th>
                  <th className="px-4 py-3">Leave Approval</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No health logs found.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{log.studentName}</div>
                        <div className="text-xs font-mono text-slate-500">{log.studentId} · {log.studentBlock}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-700">{log.illness}</div>
                        <div className="text-xs text-slate-500 truncate max-w-xs">{log.diagnosis}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">
                        {log.prescription}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          log.status === 'active' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          log.leaveStatus === 'proctor_approved' ? 'bg-emerald-100 text-emerald-700' :
                          log.leaveStatus === 'doctor_verified' ? 'bg-blue-100 text-blue-700' :
                          log.leaveStatus === 'applied' ? 'bg-amber-100 text-amber-700' :
                          log.leaveStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          {log.leaveStatus || 'none'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingLog(log)}
                          title="Override or edit medical log"
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 inline" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log)}
                          title="Delete log"
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── ADD USER MODAL ────────────────────────────────────────────────── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-800">Create New User</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  >
                    <option value="student">Student</option>
                    <option value="doctor">Doctor</option>
                    <option value="faculty">Faculty / Proctor</option>
                    <option value="parent">Parent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                  <input
                    required
                    type="password"
                    placeholder="Set password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Student Fields */}
              {formData.role === 'student' && (
                <div className="space-y-3 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Registration No.</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. 24BAI10999"
                        value={formData.regNo}
                        onChange={(e) => setFormData({ ...formData, regNo: e.target.value.toUpperCase() })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Hostel Block</label>
                      <select
                        required
                        value={formData.block}
                        onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                      >
                        <option value="">Select Hostel Block</option>
                        {HOSTEL_BLOCKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Proctor Emp ID</label>
                      <input
                        type="text"
                        placeholder="e.g. 26BCE4078"
                        value={formData.assignedProctor}
                        onChange={(e) => setFormData({ ...formData, assignedProctor: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Doctor / Faculty / Admin Fields */}
              {(formData.role === 'doctor' || formData.role === 'faculty' || formData.role === 'admin') && (
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Employee ID</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. EMP1029"
                      value={formData.empId}
                      onChange={(e) => setFormData({ ...formData, empId: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      placeholder="e.g. user@vit.ac.in"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Parent Fields */}
              {formData.role === 'parent' && (
                <div className="space-y-3 bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Parent Registered Email</label>
                    <input
                      required
                      type="email"
                      placeholder="parent@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Linked Student Reg No.</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. 24BAI10282"
                      value={formData.linkedStudent}
                      onChange={(e) => setFormData({ ...formData, linkedStudent: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT USER MODAL ────────────────────────────────────────────────── */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Edit User Profile</h2>
                <p className="text-xs text-slate-500">ID: {editingUser._id}</p>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  >
                    <option value="student">Student</option>
                    <option value="doctor">Doctor</option>
                    <option value="faculty">Faculty / Proctor</option>
                    <option value="parent">Parent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Reset Password (Optional)</label>
                  <input
                    type="password"
                    placeholder="Leave blank to keep same"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Student Fields */}
              {formData.role === 'student' && (
                <div className="space-y-3 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Registration No.</label>
                      <input
                        type="text"
                        value={formData.regNo}
                        onChange={(e) => setFormData({ ...formData, regNo: e.target.value.toUpperCase() })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Hostel Block</label>
                      <select
                        value={formData.block}
                        onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                      >
                        <option value="">Select Hostel Block</option>
                        {formData.block && !HOSTEL_BLOCKS.includes(formData.block) && (
                          <option value={formData.block}>{formData.block}</option>
                        )}
                        {HOSTEL_BLOCKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Proctor Emp ID</label>
                      <input
                        type="text"
                        value={formData.assignedProctor}
                        onChange={(e) => setFormData({ ...formData, assignedProctor: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Doctor / Faculty / Admin */}
              {(formData.role === 'doctor' || formData.role === 'faculty' || formData.role === 'admin') && (
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Employee ID</label>
                    <input
                      type="text"
                      value={formData.empId}
                      onChange={(e) => setFormData({ ...formData, empId: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Parent */}
              {formData.role === 'parent' && (
                <div className="space-y-3 bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Linked Student Reg No.</label>
                    <input
                      type="text"
                      value={formData.linkedStudent}
                      onChange={(e) => setFormData({ ...formData, linkedStudent: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none uppercase font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT HEALTH LOG MODAL ─────────────────────────────────────────── */}
      {editingLog && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Edit Medical & Leave Record</h2>
                <p className="text-xs text-slate-500">Student: {editingLog.studentName} ({editingLog.studentId})</p>
              </div>
              <button onClick={() => setEditingLog(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateLog} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Case Status</label>
                  <select
                    value={editingLog.status}
                    onChange={(e: any) => setEditingLog({ ...editingLog, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none bg-white"
                  >
                    <option value="active">Active (Ongoing)</option>
                    <option value="closed">Closed (Recovered)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Leave Approval Status</label>
                  <select
                    value={editingLog.leaveStatus || 'none'}
                    onChange={(e: any) => setEditingLog({ ...editingLog, leaveStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none bg-white font-medium"
                  >
                    <option value="none">No Leave Applied</option>
                    <option value="applied">Applied (Pending Verification)</option>
                    <option value="doctor_verified">Doctor Verified</option>
                    <option value="proctor_approved">Proctor Approved (Official)</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Illness / Disease</label>
                <input
                  type="text"
                  value={editingLog.illness}
                  onChange={(e) => setEditingLog({ ...editingLog, illness: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Clinical Diagnosis</label>
                <textarea
                  rows={2}
                  value={editingLog.diagnosis}
                  onChange={(e) => setEditingLog({ ...editingLog, diagnosis: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Prescription</label>
                <textarea
                  rows={2}
                  value={editingLog.prescription}
                  onChange={(e) => setEditingLog({ ...editingLog, prescription: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Leave Reason</label>
                <input
                  type="text"
                  value={editingLog.leaveReason || ''}
                  onChange={(e) => setEditingLog({ ...editingLog, leaveReason: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingLog(null)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow"
                >
                  Save Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
