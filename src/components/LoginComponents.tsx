import React, { useState } from 'react';
import {
  User, Lock, Mail, Calendar, Stethoscope, GraduationCap,
  Users, BookOpen, ShieldCheck, ArrowRight, ArrowLeft, LogIn,
  Activity, ShieldAlert, PhoneCall, Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface LoginProps {
  onLogin: (role: string) => void;
}

type RoleType = 'student' | 'doctor' | 'parent' | 'faculty' | 'admin';

export default function LoginComponents({ onLogin }: LoginProps) {
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(null);
  const [selectingRole, setSelectingRole] = useState<RoleType | null>(null);
  const [hoveredWordIndex, setHoveredWordIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  const headlineWords = [
    { text: "VIT", isHighlight: false },
    { text: "Bhopal", isHighlight: false },
    { text: "Health", isHighlight: false },
    { text: "Sync", isHighlight: false },
    { text: "translates", isHighlight: false },
    { text: "to", isHighlight: false },
    { text: "“Centralized", isHighlight: true },
    { text: "Digital", isHighlight: true },
    { text: "Health", isHighlight: true },
    { text: "on", isHighlight: true },
    { text: "TOP”", isHighlight: true, isTop: true },
  ];

  const handleRoleSelect = (role: RoleType) => {
    setSelectingRole(role);
    setTimeout(() => {
      setSelectedRole(role);
      setSelectingRole(null);
    }, 220);
  };

  const handleLogin = async (e: React.FormEvent, role: string) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const inputs = form.querySelectorAll('input');

    try {
      let response: Response;

      if (role === 'parent') {
        const regNo = (inputs[0] as HTMLInputElement).value.trim();
        const email = (inputs[1] as HTMLInputElement).value.trim();
        const dob   = (inputs[2] as HTMLInputElement).value; // YYYY-MM-DD

        response = await fetch('/api/auth/parent-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ regNo, email, dob })
        });
      } else {
        const identifier = (inputs[0] as HTMLInputElement).value.trim();
        const password   = (inputs[1] as HTMLInputElement).value;

        response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password, role })
        });
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Incorrect credentials. Please try again.');

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(role);
      toast.success(`Successfully logged in as ${role}!`);
      navigate(`/${role}`);
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Failed to login. Please check your credentials.');
    }
  };

  const portalBoxes: {
    id: RoleType;
    title: string;
    description: string;
    topBorder: string;
    textColor: string;
    btnBg: string;
    iconBg: string;
    hoverBorder: string;
    glowShadow: string;
    cardGradient: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'student',
      title: 'Student',
      description: 'Medical logs, prescriptions & leave applications',
      topBorder: 'border-t-4 border-blue-500',
      textColor: 'text-blue-600',
      btnBg: 'bg-blue-600 hover:bg-blue-700',
      iconBg: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
      hoverBorder: 'hover:border-blue-400',
      glowShadow: 'hover:shadow-blue-500/20',
      cardGradient: 'group-hover:bg-gradient-to-b group-hover:from-blue-50/50 group-hover:to-white',
      icon: <GraduationCap className="w-8 h-8 transition-colors duration-300" />
    },
    {
      id: 'doctor',
      title: 'Doctor',
      description: 'Clinical entries, leave checks & outbreak alerts',
      topBorder: 'border-t-4 border-emerald-500',
      textColor: 'text-emerald-600',
      btnBg: 'bg-emerald-600 hover:bg-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
      hoverBorder: 'hover:border-emerald-400',
      glowShadow: 'hover:shadow-emerald-500/20',
      cardGradient: 'group-hover:bg-gradient-to-b group-hover:from-emerald-50/50 group-hover:to-white',
      icon: <Stethoscope className="w-8 h-8 transition-colors duration-300" />
    },
    {
      id: 'faculty',
      title: 'Faculty / Proctor',
      description: 'Academic approval for verified medical leaves',
      topBorder: 'border-t-4 border-amber-500',
      textColor: 'text-amber-600',
      btnBg: 'bg-amber-600 hover:bg-amber-700',
      iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
      hoverBorder: 'hover:border-amber-400',
      glowShadow: 'hover:shadow-amber-500/20',
      cardGradient: 'group-hover:bg-gradient-to-b group-hover:from-amber-50/50 group-hover:to-white',
      icon: <BookOpen className="w-8 h-8 transition-colors duration-300" />
    },
    {
      id: 'parent',
      title: 'Parent',
      description: 'Real-time student recovery & leave tracking',
      topBorder: 'border-t-4 border-green-600',
      textColor: 'text-green-600',
      btnBg: 'bg-green-600 hover:bg-green-700',
      iconBg: 'bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white',
      hoverBorder: 'hover:border-green-400',
      glowShadow: 'hover:shadow-green-500/20',
      cardGradient: 'group-hover:bg-gradient-to-b group-hover:from-green-50/50 group-hover:to-white',
      icon: <Users className="w-8 h-8 transition-colors duration-300" />
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'University-wide user management & data auditing',
      topBorder: 'border-t-4 border-purple-600',
      textColor: 'text-purple-600',
      btnBg: 'bg-purple-600 hover:bg-purple-700',
      iconBg: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
      hoverBorder: 'hover:border-purple-400',
      glowShadow: 'hover:shadow-purple-500/20',
      cardGradient: 'group-hover:bg-gradient-to-b group-hover:from-purple-50/50 group-hover:to-white',
      icon: <ShieldCheck className="w-8 h-8 transition-colors duration-300" />
    }
  ];

  // ─── VIEW 1: VTOP-STYLE CLICKABLE BOXES ─────────────────────────────────────
  if (!selectedRole) {
    return (
      <div className="relative min-h-[85vh]">
        {/* Background VIT Bhopal Logo Watermark Wallpaper */}
        <div 
          className="fixed inset-0 pointer-events-none flex items-center justify-center z-0 overflow-hidden" 
          aria-hidden="true"
        >
          <img
            src="/vit-bhopal-logo-transparent.png"
            alt="VIT Bhopal Watermark"
            className="w-[500px] sm:w-[650px] lg:w-[800px] max-w-[85vw] max-h-[85vh] object-contain opacity-[0.06] select-none"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto space-y-8 py-4 animate-in fade-in duration-300">
          {/* Banner Section */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <div className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm inline-flex items-center justify-center">
              <img
                src="/vit-bhopal-logo.png"
                alt="VIT Bhopal Logo"
                className="h-16 w-auto object-contain"
              />
            </div>
          </div>
          {/* Interactive Word-by-Word Pop on Cursor Rotation & Hover */}
          <div 
            onMouseLeave={() => setHoveredWordIndex(null)}
            className="flex flex-wrap justify-center items-center gap-x-2 gap-y-1 py-1 px-2 max-w-4xl mx-auto cursor-default select-none"
          >
            {headlineWords.map((word, i) => {
              const isDirectlyHovered = hoveredWordIndex === i;
              const isAdjacent = hoveredWordIndex !== null && Math.abs(hoveredWordIndex - i) === 1;
              const isSecondAdjacent = hoveredWordIndex !== null && Math.abs(hoveredWordIndex - i) === 2;

              let scale = 1;
              let translateY = 0;
              let zIndex = 1;

              if (isDirectlyHovered) {
                scale = 1.28;
                translateY = -8;
                zIndex = 30;
              } else if (isAdjacent) {
                scale = 1.12;
                translateY = -4;
                zIndex = 20;
              } else if (isSecondAdjacent) {
                scale = 1.04;
                translateY = -1.5;
                zIndex = 10;
              }

              return (
                <span
                  key={i}
                  onMouseEnter={() => setHoveredWordIndex(i)}
                  style={{
                    transform: `translateY(${translateY}px) scale(${scale})`,
                    zIndex,
                    transition: 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.15s ease, filter 0.2s ease',
                  }}
                  className={`inline-block font-extrabold tracking-tight text-2xl sm:text-3xl transition-colors duration-200 ${
                    word.isHighlight 
                      ? (isDirectlyHovered 
                          ? 'text-indigo-600 drop-shadow-[0_8px_16px_rgba(79,70,229,0.35)] font-black' 
                          : isAdjacent 
                            ? 'text-blue-600 font-extrabold' 
                            : 'text-[#1a56db]')
                      : (isDirectlyHovered 
                          ? 'text-blue-600 drop-shadow-[0_8px_16px_rgba(37,99,235,0.3)] font-black' 
                          : isAdjacent 
                            ? 'text-blue-500 font-extrabold' 
                            : 'text-[#1a56db]')
                  } ${word.isTop ? 'underline decoration-blue-400 decoration-2 underline-offset-4' : ''}`}
                >
                  {word.text}
                </span>
              );
            })}
          </div>
          <p className="text-slate-600 text-xs sm:text-sm max-w-3xl mx-auto leading-relaxed">
            A digital initiative by the institute facilitating Students, Doctors, Faculty, Parents, and Administrators
            to access and process Medical Logs, Authenticated Leaves, and Health Surveillance at one common platform.
          </p>
        </div>

        {/* 5 Clickable VTOP-Style Category Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {portalBoxes.map((box) => {
            const isSelected = selectingRole === box.id;
            return (
              <div
                key={box.id}
                onClick={() => handleRoleSelect(box.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleRoleSelect(box.id);
                  }
                }}
                className={`relative overflow-hidden bg-white rounded-xl p-5 shadow-sm hover:shadow-2xl transition-all duration-300 ease-out cursor-pointer border border-slate-100 ${box.topBorder} flex flex-col justify-between group hover:-translate-y-2 hover:${box.hoverBorder} ${box.glowShadow} ${box.cardGradient} select-none ${
                  isSelected 
                    ? 'scale-[0.97] ring-4 ring-offset-2 ring-blue-500 shadow-xl' 
                    : 'active:scale-[0.98]'
                }`}
              >
                {/* Dynamic Glass Shimmer Sweep Effect on Hover */}
                <div 
                  className="absolute inset-0 -translate-x-[120%] group-hover:translate-x-[120%] transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-10" 
                  aria-hidden="true"
                />

                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3.5 rounded-2xl ${box.iconBg} transition-all duration-300 group-hover:scale-110 group-hover:rotate-[-4deg] shadow-sm`}>
                      {box.icon}
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <span className={`text-base font-bold ${box.textColor} block tracking-tight group-hover:translate-x-[-2px] transition-transform duration-200`}>
                        {box.title}
                      </span>
                      <div className="mt-2.5">
                        <div className={`w-9 h-9 rounded-xl ${box.btnBg} text-white flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:translate-x-1`}>
                          <LogIn className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-[11px] text-slate-500 leading-tight group-hover:text-slate-700 transition-colors duration-200">
                      {box.description}
                    </p>
                  </div>
                </div>

                {/* Subtle Interactive Footer Prompt */}
                <div className="mt-3 pt-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${box.textColor} flex items-center gap-1`}>
                    Enter Portal <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-200" />
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-500 animate-pulse" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Section: Spotlight & Help Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Spotlight Card */}
          <div className="lg:col-span-2 bg-white rounded-lg border-t-2 border-[#7a1c32] shadow-sm p-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
              <span className="font-bold text-sm text-[#7a1c32] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Spotlight
              </span>
              <span className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer">Official Notices</span>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="flex items-start space-x-2">
                <span className="text-amber-500 font-bold mt-0.5">⚡</span>
                <p>
                  <strong>ANTI-FRAUD MEDICAL VERIFICATION:</strong> All academic medical leaves require prior certified digital verification by campus doctors to eliminate forged paper clinic certificates.
                </p>
              </div>

              <div className="flex items-start space-x-2">
                <span className="text-amber-500 font-bold mt-0.5">⚡</span>
                <p>
                  <strong>AUTOMATED OUTBREAK SURVEILLANCE:</strong> Real-time epidemiological monitoring actively checks disease frequency across hostel blocks (Block-1, Block-2, Block-3).
                </p>
              </div>

              <div className="flex items-start space-x-2">
                <span className="text-amber-500 font-bold mt-0.5">⚡</span>
                <p>
                  <strong>PARENTAL TRANSPARENCY:</strong> Parents can view their child&apos;s treatment progress, prescribed medications, and approved leave statuses with secure 3-factor authentication.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Help & Emergency Helpline */}
          <div className="bg-white rounded-lg border-t-2 border-blue-600 shadow-sm p-5 border border-slate-100 space-y-3">
            <div className="flex items-center space-x-2 text-blue-700 font-bold text-sm border-b border-slate-100 pb-2">
              <PhoneCall className="w-4 h-4" />
              <span>Campus Health Helpline</span>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Campus Health Center:</span>
                <span className="font-semibold text-slate-800">Ext. 4100 / 4101</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">24x7 Ambulance:</span>
                <span className="font-semibold text-red-600">+91 755 000 1122</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    );
  }

  // ─── VIEW 2: CREDENTIALS FORM FOR SELECTED CATEGORY ─────────────────────────
  const activeBox = portalBoxes.find((b) => b.id === selectedRole);

  return (
    <div className="relative min-h-[75vh] flex items-center justify-center py-6 animate-in fade-in duration-300">
      {/* Background VIT Bhopal Logo Watermark Wallpaper */}
      <div 
        className="fixed inset-0 pointer-events-none flex items-center justify-center z-0 overflow-hidden" 
        aria-hidden="true"
      >
        <img
          src="/vit-bhopal-logo-transparent.png"
          alt="VIT Bhopal Watermark"
          className="w-[450px] sm:w-[600px] lg:w-[750px] max-w-[80vw] max-h-[80vh] object-contain opacity-[0.055] select-none"
        />
      </div>

      <div className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-slate-100 w-full max-w-md relative z-10">
        {/* Back Button */}
        <button
          onClick={() => setSelectedRole(null)}
          className="flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to All Portals</span>
        </button>

        {/* Card Header with Logo & Selected Role */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl shadow-sm inline-flex items-center justify-center">
              <img
                src="/vit-bhopal-logo.png"
                alt="VIT Bhopal Logo"
                className="h-12 w-auto object-contain"
              />
            </div>
          </div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-1 bg-slate-100">
            <span className={activeBox?.textColor}>{activeBox?.title} Portal</span>
          </div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Login Credentials</h2>
          <p className="text-slate-500 text-xs mt-0.5">Please enter your verified institutional credentials</p>
        </div>

        {/* Form per Category */}
        <div className="space-y-4">
          {/* ── Student ── */}
          {selectedRole === 'student' && (
            <form onSubmit={(e) => handleLogin(e, 'student')} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Registration Number</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. 24BAI10282"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none uppercase font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-colors mt-6 shadow"
              >
                Login as Student
              </button>
            </form>
          )}

          {/* ── Doctor ── */}
          {selectedRole === 'doctor' && (
            <form onSubmit={(e) => handleLogin(e, 'doctor')} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Doctor Employee ID</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. 24BCE10245"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none uppercase font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg font-medium transition-colors mt-6 shadow"
              >
                Login as Doctor
              </button>
            </form>
          )}

          {/* ── Faculty / Proctor ── */}
          {selectedRole === 'faculty' && (
            <form onSubmit={(e) => handleLogin(e, 'faculty')} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Faculty / Proctor ID</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. 26BCE4078"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none uppercase font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-lg font-medium transition-colors mt-6 shadow"
              >
                Login as Faculty / Proctor
              </button>
            </form>
          )}

          {/* ── Parent ── */}
          {selectedRole === 'parent' && (
            <form onSubmit={(e) => handleLogin(e, 'parent')} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Student Registration No.</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. 24BAI10282"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none uppercase font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Parent Registered Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="email"
                    placeholder="e.g. tiwari.rudr.parent@gmail.com"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Student Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="date"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none text-sm"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">3-factor student verification access key</p>
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-medium transition-colors mt-6 shadow"
              >
                Access Parent Portal
              </button>
            </form>
          )}

          {/* ── Admin ── */}
          {selectedRole === 'admin' && (
            <form onSubmit={(e) => handleLogin(e, 'admin')} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Admin ID / Email</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="text"
                    placeholder="e.g. ADMIN01"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-lg font-medium transition-colors mt-6 shadow"
              >
                Login as Administrator
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
