import React, { useState } from 'react';
import { X, Download, FileText, ZoomIn, ZoomOut, RotateCw, ExternalLink, ShieldCheck, Building2, Calendar, User } from 'lucide-react';

interface DocumentViewerModalProps {
  document: {
    name: string;
    data?: string;
    studentName?: string;
    studentRegNo?: string;
    hospitalName?: string;
    illness?: string;
    dates?: string;
  } | null;
  onClose: () => void;
}

export default function DocumentViewerModal({ document: docItem, onClose }: DocumentViewerModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  if (!docItem) return null;

  const isImage = docItem.data && docItem.data.startsWith('data:image/');
  const isPdf = docItem.data && docItem.data.startsWith('data:application/pdf');

  const handleDownload = () => {
    if (!docItem.data) return;
    const link = window.document.createElement('a');
    link.href = docItem.data;
    link.download = docItem.name || 'Medical_Certificate';
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 overflow-y-auto animate-in fade-in duration-200">
      <div className="min-h-full flex items-start sm:items-center justify-center p-3 sm:p-6">
        <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-4 sm:my-8">
        
        {/* Top Header */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                External Hospital Medical Document
                <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full font-mono border border-teal-400/30">
                  Verification Viewer
                </span>
              </h3>
              <p className="text-xs text-slate-400 truncate max-w-md">{docItem.name}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {docItem.data && (
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700"
                title="Download Document"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2.5 text-xs grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600">
          {docItem.studentName && (
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-semibold text-slate-800">{docItem.studentName}</span>
            </div>
          )}
          {docItem.hospitalName && (
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate font-medium text-slate-700">{docItem.hospitalName}</span>
            </div>
          )}
          {docItem.illness && (
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate text-slate-700">{docItem.illness}</span>
            </div>
          )}
          {docItem.dates && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-mono text-slate-700">{docItem.dates}</span>
            </div>
          )}
        </div>

        {/* Content Viewer Area */}
        <div className="flex-1 overflow-auto bg-slate-100/80 p-4 flex items-center justify-center min-h-[350px] relative">
          {isImage ? (
            <div className="overflow-auto max-h-[60vh] max-w-full flex items-center justify-center">
              <img
                src={docItem.data}
                alt={docItem.name}
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 0.2s ease-in-out'
                }}
                className="max-h-[55vh] rounded-lg shadow-lg object-contain bg-white border border-slate-200"
              />
            </div>
          ) : isPdf ? (
            <iframe
              src={docItem.data}
              title={docItem.name}
              className="w-full h-[55vh] rounded-lg border border-slate-200 shadow bg-white"
            />
          ) : (
            /* Digital Institutional Document Card Representation */
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 max-w-md w-full space-y-4 text-center">
              <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto border border-teal-200 shadow-sm">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">{docItem.name}</h4>
                <p className="text-xs text-slate-500 mt-1">External Hospital Physical Document Attached</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Issuing Hospital:</span>
                  <span className="font-bold text-slate-800">{docItem.hospitalName || 'Verified Outside Healthcare Facility'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Student Patient:</span>
                  <span className="font-semibold text-slate-800">{docItem.studentName || 'Student'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Condition:</span>
                  <span className="text-slate-800">{docItem.illness || 'Medical Treatment'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Clearance Status:</span>
                  <span className="font-bold text-emerald-600">Authenticated Upload</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                Official scanned documentation filed under student&apos;s campus health ledger.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Toolbar for Zoom/Rotate */}
        {isImage && (
          <div className="bg-white border-t border-slate-200 px-5 py-2.5 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono">Zoom: {Math.round(zoom * 100)}%</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
              >
                Reset
              </button>
              <button
                onClick={() => setZoom(z => Math.min(3, z + 0.25))}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRotation(r => (r + 90) % 360)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 ml-2"
                title="Rotate Clockwise"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
      </div>
    </div>
  );
}
