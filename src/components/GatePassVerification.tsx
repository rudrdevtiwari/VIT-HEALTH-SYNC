import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Calendar, User, Building, Stethoscope, ArrowLeft, Loader2 } from 'lucide-react';

export default function GatePassVerification() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const verify = async () => {
      try {
        const res = await fetch(`/api/leave/verify-pass/${id}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Verification failed');
        setData(json);
      } catch (err: any) {
        setError(err.message || 'Invalid or expired pass');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [id]);

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* University Header */}
        <div className="bg-slate-900 text-white p-6 text-center border-b-2 border-blue-600">
          <div className="flex justify-center mb-2">
            <div className="bg-white p-2 rounded-xl shadow inline-flex items-center justify-center">
              <img src="/vit-bhopal-logo.png" alt="VIT Bhopal" className="h-10 w-auto object-contain" />
            </div>
          </div>
          <h1 className="text-sm font-extrabold tracking-wider uppercase text-blue-400">
            VIT Bhopal Health Sync
          </h1>
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-widest mt-0.5">
            Hostel Security & Gate Exit Verification Portal
          </h2>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          {loading ? (
            <div className="text-center py-12 space-y-3">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto" />
              <p className="text-sm font-medium text-slate-600">Querying central institutional medical registry...</p>
            </div>
          ) : error || !data?.valid ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <XCircle className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-red-700">FORGED OR INVALID PASS</h3>
                <p className="text-xs text-red-600 mt-1 max-w-xs mx-auto">
                  {error || 'This medical pass ID was not found in the official VIT Bhopal database. Exit is STRICTLY PROHIBITED.'}
                </p>
              </div>
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800 font-mono">
                Scanned ID: {id}
              </div>
            </div>
          ) : data.isAuthorized ? (
            /* ─── AUTHORIZED GATE PASS ─── */
            <div className="space-y-6">
              {/* Green Verification Banner */}
              <div className="text-center p-4 bg-emerald-50 border-2 border-emerald-500 rounded-2xl ring-4 ring-emerald-100/80 animate-in fade-in">
                <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-md">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-black text-emerald-900 tracking-tight">
                  OFFICIALLY AUTHORIZED GATE EXIT
                </h3>
                <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                  Full Medical & Academic Clearance Confirmed
                </p>
              </div>

              {/* Student Identification Details */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Student Name:</span>
                  <span className="font-extrabold text-slate-900 text-sm">{data.studentName}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Registration No:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{data.studentId}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs text-slate-500 font-medium">Hostel Block:</span>
                  <span className="font-bold text-slate-800 text-xs">{data.studentBlock}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Authorized Exit Period:</span>
                  <span className="font-extrabold text-blue-800 text-xs font-mono">
                    {new Date(data.leaveStartDate).toLocaleDateString()} ➔ {new Date(data.leaveEndDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Dual Authority Approval Badges */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-emerald-50/60 border border-emerald-300 rounded-xl flex items-start space-x-2.5">
                  <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-800 uppercase block leading-tight">
                      1. Doctor Verified
                    </span>
                    <span className="text-emerald-950 font-bold text-[11px] block mt-0.5">
                      Campus Health Center
                    </span>
                    <span className="text-[9.5px] text-emerald-700">Medical Clearance</span>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 border border-blue-300 rounded-xl flex items-start space-x-2.5">
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-blue-800 uppercase block leading-tight">
                      2. Proctor Approved
                    </span>
                    <span className="text-blue-950 font-bold text-[11px] block mt-0.5">
                      Office of the Proctor
                    </span>
                    <span className="text-[9.5px] text-blue-700">Attendance Granted</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-center text-slate-400">
                Verified at: {new Date().toLocaleTimeString()} · Security log logged automatically
              </div>
            </div>
          ) : (
            /* ─── PENDING OR UNAPPROVED ─── */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <AlertTriangle className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-amber-800">LEAVE NOT FULLY APPROVED</h3>
                <p className="text-xs text-amber-700 mt-1 max-w-xs mx-auto">
                  This student has applied for medical leave, but it is still <strong>{data.leaveStatus}</strong> and has NOT received final Proctor clearance.
                </p>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
                Gate exit is not permitted until status changes to Proctor Approved.
              </div>
            </div>
          )}

          <div className="pt-2">
            <Link
              to="/"
              className="flex items-center justify-center space-x-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to University Portal</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
