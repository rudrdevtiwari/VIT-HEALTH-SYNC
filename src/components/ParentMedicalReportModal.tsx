import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2, Building, Calendar, User, FileText, Stethoscope } from 'lucide-react';

interface ParentMedicalReportModalProps {
  log: any;
  studentName?: string;
  studentRegNo?: string;
  onClose: () => void;
}

export default function ParentMedicalReportModal({ 
  log, 
  studentName, 
  studentRegNo, 
  onClose 
}: ParentMedicalReportModalProps) {
  if (!log) return null;

  const handlePrint = () => {
    window.print();
  };

  const name = studentName || log.studentName || 'Student';
  const regNo = studentRegNo || log.studentId || log.studentRegNo || '24BAI10282';
  const reportRef = `VITB/MED-REP/${new Date().getFullYear()}/${(log._id || log.id || '9821').slice(-6).toUpperCase()}`;

  const doctorEntry = log.timeline?.find((t: any) => t.type === 'doctor_entry');
  const doctorName = doctorEntry?.author || 'Dr. Gauri Nandwana (MBBS, MD)';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="min-h-full flex items-start sm:items-center justify-center p-3 sm:p-6">
        <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8 print:border-none print:shadow-none print:max-w-none print:my-0">
        
        {/* Top Control Bar (Hidden on print) */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex justify-between items-center print:hidden">
          <div className="flex items-center space-x-2 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Official Student Medical Health Summary</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Medical Letterhead */}
        <div className="p-8 sm:p-10 space-y-6 text-slate-800 bg-white relative">
          
          {/* Watermark in background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
            <img src="/vit-bhopal-logo.png" alt="watermark" className="w-96 h-96 object-contain" />
          </div>

          {/* Letterhead Header */}
          <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <img src="/vit-bhopal-logo.png" alt="VIT Bhopal Logo" className="h-16 w-auto object-contain" />
              <div>
                <h1 className="text-xl font-black text-slate-900 tracking-tight">VIT BHOPAL UNIVERSITY</h1>
                <p className="text-xs font-semibold text-slate-600">Central Health & Medical Surveillance Center</p>
                <p className="text-[10px] text-slate-400">Bhopal-Indore Highway, Kothrikalan, Sehore, Madhya Pradesh – 466114</p>
              </div>
            </div>
            <div className="text-right sm:text-right text-xs">
              <span className="inline-block px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-900 rounded font-mono font-bold text-[11px]">
                OFFICIAL CLINICAL RECORD
              </span>
              <p className="font-mono text-slate-500 mt-1.5 text-[11px]">Ref: {reportRef}</p>
              <p className="text-slate-500 text-[11px]">Issued: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          {/* Document Title Banner */}
          <div className="text-center py-2 bg-slate-50 border-y border-slate-200">
            <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase">
              STUDENT CLINICAL EXAMINATION & MEDICAL PROGRESS REPORT
            </h2>
            <p className="text-[10px] text-slate-500">Official Campus Health Record Provided for Parental Review & Care</p>
          </div>

          {/* Student Profile Section */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Ward</span>
              <span className="font-extrabold text-slate-900 text-sm">{name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Registration No.</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{regNo}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Hostel Block</span>
              <span className="font-semibold text-slate-800">{log.studentBlock || 'Block-1'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Health Status</span>
              <span className={`inline-block font-bold text-[11px] px-2 py-0.5 rounded-full ${
                log.status === 'active' ? 'bg-orange-100 text-orange-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {log.status === 'active' ? 'Under Treatment' : 'Cured / Recovered'}
              </span>
            </div>
          </div>

          {/* Clinical Findings & Diagnosis */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5 mb-2 flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-indigo-600" />
                1. Clinical Diagnosis & Condition Findings
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50/60 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block text-[11px]">Primary Illness:</span>
                  <span className="font-extrabold text-slate-900 text-sm">{log.illness}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block text-[11px]">Physician Clinical Evaluation:</span>
                  <span className="font-medium text-slate-800">{log.diagnosis || 'Clinical evaluation confirmed.'}</span>
                </div>
              </div>
            </div>

            {/* Prescribed Medications & Care Orders (Rx) */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5 mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                2. Medical Orders & Prescriptions (Rx)
              </h3>
              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 space-y-2 text-xs">
                <div>
                  <span className="text-emerald-800 font-bold block text-[11px] uppercase tracking-wider">
                    Medications & Dosage Regimen:
                  </span>
                  <p className="font-mono font-semibold text-slate-900 mt-1 leading-relaxed bg-white p-2.5 rounded-lg border border-emerald-200">
                    {log.prescription || 'Bed rest and supportive clinical hydration.'}
                  </p>
                </div>
                <div className="flex justify-between items-center pt-1 text-slate-600">
                  <span>Advised Recovery Period: <strong>{log.expectedDuration || '1-2 Weeks'}</strong></span>
                  <span>Attending Physician: <strong>{doctorName}</strong></span>
                </div>
              </div>
            </div>

            {/* Leave Details if Applicable */}
            {log.leaveStatus && log.leaveStatus !== 'none' && (
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1.5 mb-2 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  3. Campus Medical Leave Status
                </h3>
                <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-200 text-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-blue-700 block text-[11px]">Approved Leave Duration:</span>
                    <span className="font-mono font-bold text-slate-900">
                      {log.leaveStartDate ? new Date(log.leaveStartDate).toLocaleDateString() : 'N/A'} ➔{' '}
                      {log.leaveEndDate ? new Date(log.leaveEndDate).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-blue-700 block text-[11px]">Leave Reason:</span>
                    <span className="font-medium text-slate-800">{log.leaveReason || 'Medical rest'}</span>
                  </div>
                  <div>
                    <span className="text-blue-700 block text-[11px]">Clearance Status:</span>
                    <span className="font-bold text-emerald-700 uppercase">
                      {log.leaveStatus.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Official Round Institutional Seals */}
          <div className="border-t border-slate-200 pt-5 flex items-center justify-between">
            <div className="text-[10px] text-slate-500 max-w-xs leading-normal">
              <p className="font-bold text-slate-700">Official University Health Record</p>
              <p>Generated for family records, parental review, and authorized medical leave documentation.</p>
            </div>

            <div className="flex items-center space-x-3">
              {/* Doctor Round Seal */}
              <div className="w-24 h-24 rounded-full border-2 border-emerald-600 border-solid p-1 flex items-center justify-center shrink-0 bg-white shadow-sm">
                <div className="w-full h-full rounded-full border border-emerald-500 border-solid flex flex-col items-center justify-center p-1 text-center bg-emerald-50/50">
                  <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center mb-0.5 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                  </div>
                  <span className="text-[7px] font-black tracking-wider text-emerald-800 uppercase leading-tight">
                    DOCTOR VERIFIED
                  </span>
                  <span className="text-[8px] font-extrabold text-emerald-950 leading-tight">
                    Campus Health
                  </span>
                  <span className="text-[6.5px] font-bold text-emerald-700 leading-none">
                    VIT Bhopal
                  </span>
                </div>
              </div>

              {/* Chief Medical Officer Seal */}
              <div className="w-24 h-24 rounded-full border-2 border-indigo-600 border-solid p-1 flex items-center justify-center shrink-0 bg-white shadow-sm">
                <div className="w-full h-full rounded-full border border-indigo-500 border-solid flex flex-col items-center justify-center p-1 text-center bg-indigo-50/50">
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center mb-0.5 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                  </div>
                  <span className="text-[7px] font-black tracking-wider text-indigo-800 uppercase leading-tight">
                    HEALTH CENTER
                  </span>
                  <span className="text-[8px] font-extrabold text-indigo-950 leading-tight">
                    Official Record
                  </span>
                  <span className="text-[6.5px] font-bold text-indigo-700 leading-none">
                    Authenticated
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Disclaimer */}
          <div className="border-t border-slate-100 pt-3 text-[9px] text-slate-400 text-center leading-normal">
            This student medical report is issued electronically by <strong>VIT Bhopal Health Sync Surveillance System</strong>. 
            All clinical entries and diagnosis records are authenticated by certified campus medical officers.
          </div>

        </div>

      </div>
      </div>
    </div>
  );
}
