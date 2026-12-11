import React from 'react';
import { X, FileText, Scale } from 'lucide-react';

const TERMS_LIST = [
  {
    title: '1. Eligibility & College ID',
    desc: 'Open to undergraduate and postgraduate students from any recognized college or university. A valid physical College ID card is mandatory for on-campus entry and verification.'
  },
  {
    title: '2. Compulsory Team Size (2 to 3 Members)',
    desc: 'Individual/solo participation is not permitted. Every team must consist of 2 to 3 members from the same college (cross-branch teams within the same college are allowed).'
  },
  {
    title: '3. Round 1 Screening & Topic Lock',
    desc: 'Round 1 (Screening) is free for all teams. Once an EduAI problem statement/topic and GitHub profile are submitted during Round 1 registration, the topic cannot be changed.'
  },
  {
    title: '4. Round 2 Shortlisting & Non-Refundable Fee',
    desc: 'Only teams confirmed/shortlisted by the organizing committee in Round 1 may proceed to Round 2. The ₹1,000 Round 2 squad pass fee is strictly non-refundable once paid.'
  },
  {
    title: '5. Payment Verification & Anti-Fraud',
    desc: 'All Round 2 payments require a valid 12-digit UPI UTR and receipt screenshot. Duplicate, forged, or invalid UTR submissions will result in immediate disqualification.'
  },
  {
    title: '6. Originality & Fair Play',
    desc: 'Open-source models, APIs, and frameworks are permitted, but all core implementation and integration must be original. Plagiarism or submitting pre-built projects is strictly prohibited.'
  },
  {
    title: '7. 2-Day Hackathon Schedule & Equipment',
    desc: 'Round 2 takes place on 20 December 2026 (reporting at 08:00 AM) at Smt. CHM College. Participants must bring their own laptops, chargers, and required accessories.'
  },
  {
    title: '8. Campus Discipline & Safety',
    desc: 'Participants must wear their Event ID card at all times and follow all college security, fire-safety, electrical-safety, and hygiene rules. Any property damage or misconduct leads to disqualification.'
  },
  {
    title: '9. Intellectual Property & Media',
    desc: 'Teams retain ownership of their code and projects, while granting Smt. CHM College & Club Data Decoders permission to showcase project demos, photos, and videos for event highlights.'
  },
  {
    title: '10. Final Authority of Judges & Organizers',
    desc: 'Projects are evaluated on Technical Implementation (30%), Innovation (20%), Impact & Feasibility (20%), Presentation (15%), and UX/Design (15%). All decisions of the judges and organizing committee are final and binding.'
  }
];

export default function TermsModal({ isOpen, onClose }) {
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
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-chakra font-black text-slate-900 uppercase">
                Terms &amp; Conditions — TechAstra 2026
              </h3>
              <p className="text-[11px] font-mono text-slate-500">
                Official Hackathon Rules &amp; Participation Guidelines
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
            aria-label="Close Terms and Conditions"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-3.5 text-xs font-mono text-slate-700 leading-relaxed">
          {TERMS_LIST.map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
              <h4 className="font-chakra font-bold text-slate-900 text-xs sm:text-sm uppercase flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{item.title}</span>
              </h4>
              <p className="text-slate-600 text-xs">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-chakra font-bold text-xs uppercase transition-all cursor-pointer"
          >
            I Understand &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
