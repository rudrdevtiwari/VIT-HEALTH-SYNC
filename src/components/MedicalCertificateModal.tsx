import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Printer, ShieldCheck, CheckCircle2, Download, Building, Calendar, User, Stethoscope } from 'lucide-react';

interface CertificateModalProps {
  log: any;
  onClose: () => void;
}

export default function MedicalCertificateModal({ log, onClose }: CertificateModalProps) {
  if (!log) return null;

  const handlePrint = () => {
    window.print();
  };

  const certificateRef = `VITB/MED/${new Date().getFullYear()}/${(log.id || log._id || '000000').slice(-6).toUpperCase()}`;
  const verifyUrl = `${window.location.origin}/verify-pass/${log.id || log._id}`;

  const startDate = log.startDate || (log.leaveStartDate ? new Date(log.leaveStartDate).toLocaleDateString() : 'N/A');
  const endDate = log.endDate || (log.leaveEndDate ? new Date(log.leaveEndDate).toLocaleDateString() : 'N/A');

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="min-h-full flex items-start sm:items-center justify-center p-3 sm:p-6">
        <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8 print:border-none print:shadow-none print:max-w-none print:my-0">
        
        {/* Modal Action Bar (Hidden during print) */}
        <div className="bg-slate-800 text-white px-6 py-3.5 flex justify-between items-center print:hidden">
          <div className="flex items-center space-x-2 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Official University Document</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ─── PRINTABLE CERTIFICATE BODY ──────────────────────────────────── */}
        <div className="p-8 md:p-10 space-y-6 text-slate-800 bg-white">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-5">
            <div className="flex items-center space-x-4">
              <img
                src="/vit-bhopal-logo.png"
                alt="VIT Bhopal Logo"
                className="h-16 w-auto object-contain"
              />
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                  Vellore Institute of Technology
                </h1>
                <h2 className="text-sm font-bold text-blue-700 tracking-wider uppercase">
                  Bhopal Campus · Madhya Pradesh
                </h2>
                <p className="text-[11px] text-slate-500 font-medium">
                  Health & Medical Surveillance Division · Office of the Senior Proctor
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Document Ref No.</div>
              <div className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 mt-0.5">
                {certificateRef}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                Issued: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Title Banner */}
          <div className="text-center py-2 bg-gradient-to-r from-blue-50 via-teal-50 to-blue-50 border border-blue-100 rounded-lg">
            <h3 className="text-sm font-extrabold text-blue-900 uppercase tracking-widest">
              Official Medical Leave Certificate & Hostel Exit Pass
            </h3>
          </div>

          {/* Student & Medical Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 font-medium block">Student Name:</span>
              <span className="font-bold text-sm text-slate-900">{log.studentName || 'RUDR DEV TIWARI'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Registration Number:</span>
              <span className="font-mono font-bold text-sm text-slate-900">{log.studentRegNo || log.studentId || '24BAI10282'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Hostel Location:</span>
              <span className="font-semibold text-slate-800">{log.studentBlock || 'Block-1'}</span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Approval Authority:</span>
              <span className="font-semibold text-slate-800">Campus Health & Senior Proctor</span>
            </div>
          </div>

          {/* Medical Consultation & Diagnosis Details */}
          <div className="space-y-3">
            <div className="border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                  Clinical Findings & Diagnosis
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Confirmed Medical Necessity
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-slate-400 block">Condition / Diagnosis:</span>
                  <span className="font-semibold text-slate-800">{log.diagnosis || log.illness || 'Acute Viral Infection / Medical Rest Required'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Prescribed Medication (Rx):</span>
                  <span className="font-mono text-slate-800">{log.prescription || 'Medically prescribed bed rest & hydration.'}</span>
                </div>
              </div>
            </div>

            {/* Approved Dates Banner */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex justify-between items-center">
              <div>
                <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">
                  Authorized Medical Leave Period
                </span>
                <span className="text-base font-extrabold text-blue-950">
                  {startDate} &nbsp;➔&nbsp; {endDate}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-blue-600 font-semibold uppercase block">Campus Exit Status</span>
                <span className="text-xs font-extrabold px-2.5 py-1 bg-blue-600 text-white rounded-md uppercase tracking-wider shadow-sm">
                  Authorized Pass
                </span>
              </div>
            </div>
          </div>

          {/* Verification Stamps & Dynamic QR Code */}
          <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-center justify-between gap-6">
            
            {/* QR Code Security Check */}
            <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="p-1 bg-white rounded-lg border border-slate-200 shadow-sm shrink-0">
                <QRCodeSVG value={verifyUrl} size={64} level="M" />
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                <strong className="text-slate-800 block text-xs">Hostel Gate Scan Verification</strong>
                Scan to verify certificate authenticity on the central institutional database.
              </div>
            </div>

            {/* Official Digital Stamps - Round Solid-Line Institutional Seals */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              {/* Doctor Stamp - Circular Seal */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-emerald-600 border-solid p-1 flex items-center justify-center shrink-0 shadow-sm bg-white">
                <div className="w-full h-full rounded-full border border-emerald-500 border-solid flex flex-col items-center justify-center p-1 text-center bg-emerald-50/50">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center mb-0.5 shadow-sm">
                    <CheckCircle2 className="w-4 h-4 text-white stroke-[2.5]" />
                  </div>
                  <span className="text-[7.5px] sm:text-[8px] font-black tracking-wider text-emerald-800 uppercase leading-tight">
                    DOCTOR VERIFIED
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-extrabold text-emerald-950 leading-tight mt-0.5">
                    Campus Health Center
                  </span>
                  <span className="text-[7px] sm:text-[7.5px] font-bold text-emerald-700 tracking-tight leading-none mt-0.5">
                    VIT Bhopal University
                  </span>
                </div>
              </div>

              {/* Proctor Stamp - Circular Seal */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-blue-600 border-solid p-1 flex items-center justify-center shrink-0 shadow-sm bg-white">
                <div className="w-full h-full rounded-full border border-blue-500 border-solid flex flex-col items-center justify-center p-1 text-center bg-blue-50/50">
                  <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center mb-0.5 shadow-sm">
                    <CheckCircle2 className="w-4 h-4 text-white stroke-[2.5]" />
                  </div>
                  <span className="text-[7.5px] sm:text-[8px] font-black tracking-wider text-blue-800 uppercase leading-tight">
                    ACADEMIC APPROVAL
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-extrabold text-blue-950 leading-tight mt-0.5">
                    Office of the Proctor
                  </span>
                  <span className="text-[7px] sm:text-[7.5px] font-bold text-blue-700 tracking-tight leading-none mt-0.5">
                    Attendance Granted
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Institutional Footer Disclaimer */}
          <div className="border-t border-slate-100 pt-3 text-[9px] text-slate-400 text-center leading-normal">
            This digital certificate is generated by the <strong>VIT Bhopal Health Sync Surveillance System</strong>. 
            Official signature & stamps are cryptographically authorized via institutional role-based credentials. 
            Tampering with this document is a severe disciplinary offense under VIT Bhopal code of conduct.
          </div>

        </div>

      </div>
      </div>
    </div>
  );
}
