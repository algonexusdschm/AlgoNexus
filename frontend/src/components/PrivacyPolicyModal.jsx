import React from 'react';
import { X, ShieldCheck, Lock, Mail } from 'lucide-react';

export default function PrivacyPolicyModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-4 text-slate-900 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-chakra font-black text-slate-900 uppercase">
                Privacy Policy — TechAstra 2026
              </h3>
              <p className="text-[11px] font-mono text-slate-500">
                Department of B.Sc. Data Science • Club Data Decoders, Smt. CHM College
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
            aria-label="Close Privacy Policy"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-sm font-mono text-slate-700 leading-relaxed">
          <div className="space-y-1.5">
            <h4 className="font-chakra font-bold text-slate-900 uppercase text-sm">
              1. Information We Collect
            </h4>
            <p>
              When you register for <strong>TechAstra 2026</strong>, we collect only the details required to organize the hackathon:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li><strong>Round 1 (Free Screening):</strong> Team Lead &amp; Member names, email address, WhatsApp/mobile number, college name, EduAI topic, and GitHub profile/repository links.</li>
              <li><strong>Round 2 (Final Payment):</strong> 12-digit UPI UTR / transaction reference ID and payment receipt screenshot for fee verification.</li>
              <li><strong>Browser Storage:</strong> Temporary local storage is used in your browser to prevent losing form progress during UPI app switching.</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-chakra font-bold text-slate-900 uppercase text-sm">
              2. How We Use Your Information
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              <li>Evaluating Round 1 submissions and scheduling screening calls/meetings.</li>
              <li>Verifying Round 2 payments and issuing official QR entry passes.</li>
              <li>Managing on-campus gate check-in, event updates, and participation certificates.</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-chakra font-bold text-slate-900 uppercase text-sm flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-blue-600" />
              <span>3. Data Security &amp; Sharing</span>
            </h4>
            <p className="text-xs text-slate-600">
              Your registration details and payment proofs are stored securely in our cloud database and are accessible only to authorized organizers of the <strong>Department of B.Sc. Data Science &amp; Club Data Decoders</strong>. We never sell, rent, or share your personal data with third-party advertisers.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-chakra font-bold text-slate-900 uppercase text-sm">
              4. Event Media &amp; Data Retention
            </h4>
            <p className="text-xs text-slate-600">
              Photos or videos captured during the on-campus hackathon may be used for official college and club highlights. Registration and payment proof data will be archived or purged after the event and certificate distribution conclude.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-center gap-3 text-xs">
            <Mail className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <span className="font-bold text-slate-900 block">Questions or Deletion Requests?</span>
              <span className="text-slate-600">
                Contact us at{' '}
                <a href="mailto:datadecoderschm@gmail.com" className="text-blue-600 font-bold hover:underline">
                  datadecoderschm@gmail.com
                </a>
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-chakra font-bold text-xs uppercase transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
