import React, { useState } from 'react';
import { Mail, Phone, MapPin, BrainCircuit, Sparkles } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { EVENT_DETAILS } from '../data/eventData';
import PrivacyPolicyModal from './PrivacyPolicyModal';
import TermsModal from './TermsModal';

export default function Footer({ onOpenRegister, onOpenAdmin }) {
  const { eventSettings } = useEvent();
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  return (
    <footer className="bg-white border-t border-slate-200/90 pt-16 pb-12 text-slate-500 text-xs relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* 4-Column Footer Information */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img
                src="/techastra-logo.png"
                alt="TechAstra Logo"
                className="h-10 w-auto object-contain drop-shadow-sm shrink-0"
              />
              <span className="text-xl font-chakra font-black tracking-tight text-slate-900 uppercase">
                TECH<span className="text-blue-600">ASTRA</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-mono">
              Organized by <strong className="text-slate-900 font-semibold">Club Data Decoder</strong> & the <strong className="text-slate-900 font-semibold">Department of Data Science</strong> at Smt. Chandibai Himathmal Mansukhani College.
            </p>
            <div className="flex items-center gap-2 pt-1 font-mono">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] text-blue-700 font-bold tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                AI IN EDUTECH
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] text-purple-700 font-bold tracking-wider">
                FLAGSHIP 2026
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs font-mono">
              <li><a href="#roadmap" className="hover:text-blue-600 transition-colors">Hackathon Roadmap</a></li>
              <li><a href="#announcement" className="hover:text-blue-600 transition-colors">Official Announcement</a></li>
              <li><a href="#schedule" className="hover:text-blue-600 transition-colors">2-Day Schedule</a></li>
              <li><a href="#passes" className="hover:text-blue-600 transition-colors">Delegate Passes</a></li>
              <li><a href="#faq" className="hover:text-blue-600 transition-colors">Frequently Asked Questions</a></li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsPrivacyOpen(true)}
                  className="hover:text-blue-600 transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-blue-600 transition-colors cursor-pointer text-left"
                >
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* College & Department */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-4">
              Institution & Host
            </h4>
            <div className="space-y-2 text-xs font-mono">
              <div className="inline-block px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 mb-1">
                <span className="font-bold text-blue-700 text-[11px] uppercase">Club Data Decoder</span>
              </div>
              <p className="font-semibold text-slate-800">Department of Data Science</p>
              <p className="text-slate-600">{eventSettings.venue || "Smt. Chandibai Himathmal Mansukhani College"}</p>
              <p className="text-slate-500 flex items-start gap-2 pt-0.5">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>Ulhasnagar, Maharashtra</span>
              </p>
            </div>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 mb-4">
              Helpline & Coordination
            </h4>
            <div className="space-y-2.5 text-xs font-mono">
              <p className="text-slate-600 flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{EVENT_DETAILS.email}</span>
              </p>
              <p className="text-slate-600 flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{EVENT_DETAILS.phone}</span>
              </p>
              <div className="pt-3">
                <button
                  onClick={onOpenAdmin}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Organizer & Admin Portal</span>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500">
          <p>© 2026 TechAstra • Department of Data Science • Smt. CHM College. All rights reserved.</p>
          <p>Organized by Club Data Decoder • Department of Data Science</p>
        </div>

      </div>

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />
    </footer>
  );
}
