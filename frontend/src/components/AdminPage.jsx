import React, { useState, useEffect } from 'react';
import { 
  Shield, Lock, Unlock, QrCode, Building2, Upload, Check, RefreshCw, 
  Download, Search, Eye, AlertCircle, Save, ExternalLink, ArrowLeft, 
  Users, IndianRupee, Calendar, MapPin, Sparkles, Trophy, Trash2, Copy,
  Crown, UserPlus, UserCheck, Key, EyeOff, UserX, CheckCircle2, ShieldAlert, Edit2,
  Ticket, Phone, Mail, MessageSquare, Camera, Share2, X
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import TicketModal from './TicketModal';
import CameraQrScannerModal from './CameraQrScannerModal';
import { sendDirectToAttendeeWhatsApp } from '../utils/passShare';

const ensureAbsoluteUrl = (url) => {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const formatWhatsAppPhone = (phone) => {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
};

export default function AdminPage({ onBackToWebsite }) {
  const { 
    eventSettings, 
    paymentSettings, 
    pricingTiers, 
    registrations, 
    isAdminAuthenticated, 
    currentAdminUser,
    headPasscode,
    teamMembers,
    updateEventSettings, 
    updatePaymentSettings, 
    updatePricingTiers, 
    checkInAttendee, 
    verifyRegistrationPayment,
    confirmRound1Registration,
    loginAdmin, 
    logoutAdmin,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    updateHeadPasscode
  } = useEvent();

  // Role detection
  const isHead = currentAdminUser?.isEventHead ?? false;

  // Active Tab: 'payment-bank', 'event-info', 'registrations', 'team-members'
  const [activeTab, setActiveTab] = useState('payment-bank');

  // Passcode Login State
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showNewMasterPass, setShowNewMasterPass] = useState(false);
  const [showNewMemberPass, setShowNewMemberPass] = useState(false);

  // Auto-lock admin console strictly when unmounting (leaving the admin portal)
  const logoutAdminRef = React.useRef(logoutAdmin);
  useEffect(() => {
    logoutAdminRef.current = logoutAdmin;
  }, [logoutAdmin]);

  useEffect(() => {
    return () => {
      logoutAdminRef.current?.();
    };
  }, []);

  // Payment & Bank Form State
  const [paymentForm, setPaymentForm] = useState({
    upiId: paymentSettings.upiId || '8010086323@fam',
    payeeName: paymentSettings.payeeName || 'Club Data Decoder, Department of Data Science, Smt. Chandibai Himathmal Mansukhani College',
    qrCodeImage: paymentSettings.qrCodeImage || '',
    bankDetails: {
      bankName: paymentSettings.bankDetails?.bankName || 'Smt. Chandibai Himathmal Mansukhani College Account',
      accountNumber: paymentSettings.bankDetails?.accountNumber || '41829019283',
      ifscCode: paymentSettings.bankDetails?.ifscCode || 'SBIN0001234',
      accountHolder: paymentSettings.bankDetails?.accountHolder || 'Club Data Decoder / Department of Data Science - TechAstra 2026',
      accountType: paymentSettings.bankDetails?.accountType || 'Current Account',
      branch: paymentSettings.bankDetails?.branch || 'CHM College Campus Branch'
    },
    instructions: paymentSettings.instructions || 'Scan with Google Pay, PhonePe, Paytm, or BHIM. Enter 12-digit UTR and attach screenshot.'
  });

  // Event & Announcement Form State
  const [eventForm, setEventForm] = useState({
    name: eventSettings.name || 'TechAstra 2026',
    tagline: eventSettings.tagline || 'Architecting the Future of Code & Intelligence',
    dates: eventSettings.dates || 'To Be Announced Soon',
    datesAnnounced: eventSettings.datesAnnounced ?? false,
    registrationOpen: eventSettings.registrationOpen ?? true,
    targetDate: eventSettings.targetDate || '2026-12-20T08:00:00+05:30',
    venue: eventSettings.venue || 'Auditorium & Tech Hub, Main Campus',
    prizePool: (eventSettings.prizePool && !String(eventSettings.prizePool).includes('2.5') && !String(eventSettings.prizePool).includes('2,50,000') && !String(eventSettings.prizePool).includes('20,000')) ? eventSettings.prizePool : '₹1,00,000',
    edition: eventSettings.edition || '4th National Edition'
  });

  // Pass Prices Form State
  const [pricesForm, setPricesForm] = useState({
    squad: pricingTiers.find(t => t.id === 'hackathon-squad')?.price || 1000
  });

  // Registrations Sub-Section Tab ('round1' | 'round2')
  const [regSectionTab, setRegSectionTab] = useState('round1');

  // Round 1 Meeting Scheduler Modal State
  const [meetingModalReg, setMeetingModalReg] = useState(null);
  const [meetingDate, setMeetingDate] = useState('Tomorrow');
  const [meetingTime, setMeetingTime] = useState('04:00 PM');
  const [callerName, setCallerName] = useState('');
  const [meetingCopied, setMeetingCopied] = useState(false);

  // Keep admin forms in sync whenever cloud Supabase settings finish loading
  useEffect(() => {
    if (paymentSettings) {
      setPaymentForm({
        upiId: paymentSettings.upiId || '8010086323@fam',
        payeeName: paymentSettings.payeeName || 'Club Data Decoder, Department of Data Science, Smt. Chandibai Himathmal Mansukhani College',
        qrCodeImage: paymentSettings.qrCodeImage || '',
        bankDetails: {
          bankName: paymentSettings.bankDetails?.bankName || 'Smt. Chandibai Himathmal Mansukhani College Account',
          accountNumber: paymentSettings.bankDetails?.accountNumber || '41829019283',
          ifscCode: paymentSettings.bankDetails?.ifscCode || 'SBIN0001234',
          accountHolder: paymentSettings.bankDetails?.accountHolder || 'Club Data Decoder / Department of Data Science - TechAstra 2026',
          accountType: paymentSettings.bankDetails?.accountType || 'Current Account',
          branch: paymentSettings.bankDetails?.branch || 'CHM College Campus Branch'
        },
        instructions: paymentSettings.instructions || 'Scan with Google Pay, PhonePe, Paytm, or BHIM. Enter 12-digit UTR and attach screenshot.'
      });
    }
  }, [paymentSettings]);

  useEffect(() => {
    if (eventSettings) {
      setEventForm(prev => ({
        ...prev,
        name: eventSettings.name || 'TechAstra 2026',
        tagline: eventSettings.tagline || 'Architecting the Future of Code & Intelligence',
        dates: eventSettings.dates || 'To Be Announced Soon',
        datesAnnounced: eventSettings.datesAnnounced ?? false,
        registrationOpen: eventSettings.registrationOpen ?? true,
        targetDate: eventSettings.targetDate || '2026-12-20T08:00:00+05:30',
        venue: eventSettings.venue || 'Auditorium & Tech Hub, Main Campus',
        prizePool: (eventSettings.prizePool && !String(eventSettings.prizePool).includes('2.5') && !String(eventSettings.prizePool).includes('2,50,000') && !String(eventSettings.prizePool).includes('20,000')) ? eventSettings.prizePool : '₹1,00,000',
        edition: eventSettings.edition || '4th National Edition'
      }));
    }
  }, [eventSettings]);

  useEffect(() => {
    if (pricingTiers && pricingTiers.length > 0) {
      setPricesForm({
        squad: pricingTiers.find(t => t.id === 'hackathon-squad')?.price || 1000
      });
    }
  }, [pricingTiers]);

  // UI status
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [search, setSearch] = useState('');
  const [manualTicketInput, setManualTicketInput] = useState('');
  const [scanMessage, setScanMessage] = useState(null);
  const [viewScreenshotModal, setViewScreenshotModal] = useState(null);
  const [selectedTicketForPass, setSelectedTicketForPass] = useState(null);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [confirmingRound1Id, setConfirmingRound1Id] = useState(null);

  // Member Management State
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({
    name: '',
    email: '',
    role: 'Registration & Verification Lead',
    passcode: '',
    permissions: ['registrations', 'checkin']
  });

  // Edit Committee Member Modal State
  const [editingMember, setEditingMember] = useState(null);
  const [editMemberForm, setEditMemberForm] = useState({
    name: '',
    email: '',
    role: 'Registration & Verification Lead',
    passcode: '',
    permissions: ['registrations', 'checkin']
  });
  const [showEditMemberPass, setShowEditMemberPass] = useState(false);

  // Change Master Passcode Modal State
  const [isHeadPasscodeModalOpen, setIsHeadPasscodeModalOpen] = useState(false);
  const [newMasterPasscode, setNewMasterPasscode] = useState('');
  const [masterPasscodeSuccess, setMasterPasscodeSuccess] = useState('');

  // Password Visibility, Loading & Copied states
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [revealedPasscodes, setRevealedPasscodes] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [memberSuccessMsg, setMemberSuccessMsg] = useState('');

  const togglePasscodeReveal = (id) => {
    setRevealedPasscodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPasscode = (id, code) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleGenerateRandomPasscode = () => {
    const roles = ['VOL', 'REG', 'FIN', 'GATE', 'TECH'];
    const prefix = roles[Math.floor(Math.random() * roles.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    setNewMemberForm(prev => ({ ...prev, passcode: `${prefix}-${num}` }));
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    if (!newMemberForm.name.trim()) return;
    const finalPasscode = newMemberForm.passcode.trim() || `MEM-${Math.floor(1000 + Math.random() * 9000)}`;
    await addTeamMember({
      name: newMemberForm.name.trim(),
      email: newMemberForm.email.trim(),
      role: newMemberForm.role,
      passcode: finalPasscode,
      permissions: newMemberForm.permissions
    });
    setMemberSuccessMsg(`Added "${newMemberForm.name}" as ${newMemberForm.role}. Credentials registered and synced securely!`);
    setIsAddMemberModalOpen(false);
    setNewMemberForm({
      name: '',
      email: '',
      role: 'Registration & Verification Lead',
      passcode: '',
      permissions: ['registrations', 'checkin']
    });
    setTimeout(() => setMemberSuccessMsg(''), 5000);
  };

  const handleOpenEditMember = (member) => {
    setEditingMember(member);
    setEditMemberForm({
      name: member.name || '',
      email: member.email || '',
      role: member.role || 'Registration & Verification Lead',
      passcode: member.passcode || '',
      permissions: member.permissions || ['registrations', 'checkin']
    });
    setShowEditMemberPass(false);
  };

  const handleSaveEditMember = async (e) => {
    e.preventDefault();
    if (!editingMember || !editMemberForm.name.trim()) return;
    await updateTeamMember(editingMember.id, {
      name: editMemberForm.name.trim(),
      email: editMemberForm.email.trim(),
      role: editMemberForm.role,
      passcode: editMemberForm.passcode.trim(),
      permissions: editMemberForm.permissions
    });
    setMemberSuccessMsg(`Updated member "${editMemberForm.name}". New credentials synced across all links & devices!`);
    setEditingMember(null);
    setTimeout(() => setMemberSuccessMsg(''), 5000);
  };

  const handleRemoveMember = async (id, name) => {
    if (window.confirm(`Are you sure you want to revoke access and remove member "${name}"?`)) {
      await removeTeamMember(id);
      setMemberSuccessMsg(`Revoked access for "${name}".`);
      setTimeout(() => setMemberSuccessMsg(''), 4000);
    }
  };

  const handleSaveMasterPasscode = async (e) => {
    e.preventDefault();
    if (!newMasterPasscode.trim()) return;
    await updateHeadPasscode(newMasterPasscode.trim());
    setMasterPasscodeSuccess('Event Head Master Passcode updated and synced live across all links and devices!');
    setTimeout(() => {
      setMasterPasscodeSuccess('');
      setIsHeadPasscodeModalOpen(false);
      setNewMasterPasscode('');
    }, 2000);
  };

  // Handle Login with live cloud validation
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setAuthError('');
    try {
      const res = await loginAdmin(passcode);
      if (res && res.success) {
        setAuthError('');
        if (!res.user.isEventHead) {
          if (res.user.permissions?.includes('registrations')) {
            setActiveTab('registrations');
          } else if (res.user.permissions?.includes('payment-bank')) {
            setActiveTab('payment-bank');
          } else {
            setActiveTab('registrations');
          }
        }
      } else {
        setAuthError(res?.error || 'Invalid Admin Passcode.');
      }
    } catch (err) {
      setAuthError('Error verifying credentials with cloud database. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle QR File Upload
  const handleQrUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        alert('QR code file must be under 8MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentForm(prev => ({ ...prev, qrCodeImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Save Payment & Bank Details
  const handleSavePaymentSettings = async (e) => {
    e.preventDefault();
    await updatePaymentSettings(paymentForm);
    setSaveSuccessMsg('Bank details and GPay QR code saved! The event website now displays these details live.');
    setTimeout(() => setSaveSuccessMsg(''), 4000);
  };

  // Handle Save Event & Announcement Info
  const handleSaveEventInfo = async (e) => {
    e.preventDefault();

    // Also update pricing tiers
    const updatedTiers = pricingTiers.map(t => {
      return { ...t, price: Number(pricesForm.squad) || 1000 };
    });

    await updatePricingTiers(updatedTiers);
    await updateEventSettings(eventForm, updatedTiers);

    setSaveSuccessMsg('Event details, edition tag & pass prices updated and synced live across all devices!');
    setTimeout(() => setSaveSuccessMsg(''), 4000);
  };

  // Gate Desk Action: Verify & Admit Attendee by Unique Pass Number, Short Code, or Mobile No
  const [gateVerifiedAttendee, setGateVerifiedAttendee] = useState(null);

  const handleGateCheckIn = async (query) => {
    if (!query || !query.trim()) return;
    const cleanQuery = query.trim();
    const res = await checkInAttendee(cleanQuery);
    if (res && res.success) {
      setGateVerifiedAttendee(res.attendee);
      if (res.alreadyCheckedIn) {
        setScanMessage({ 
          success: true, 
          isWarning: true,
          text: `⚠️ Pass Already Checked In! ${res.attendee.attendee?.fullName || 'Attendee'} (${res.attendee.ticketId}) was already admitted at the gate.` 
        });
      } else {
        setScanMessage({ 
          success: true, 
          text: `✅ Gate Entry Confirmed for ${res.attendee.attendee?.fullName || 'Attendee'} (${res.attendee.ticketId}) • ${res.attendee.attendee?.college || 'College'}!` 
        });
      }
      setManualTicketInput('');
    } else {
      setScanMessage({ 
        success: false, 
        text: res?.error || `No attendee found matching "${cleanQuery}". Please verify the Unique Pass Number or Mobile Number.` 
      });
    }
  };

  // Verify Payment Action & Open Share Pass Dialog
  const handleVerifyAttendeePayment = async (ticketId) => {
    if (!ticketId) return;
    const cleanId = String(ticketId).trim();
    await verifyRegistrationPayment(cleanId);
    setScanMessage({ success: true, text: `Payment Approved & Confirmed for ${cleanId.toUpperCase()}!` });
    setTimeout(() => setScanMessage(null), 3500);

    // Automatically open the Pass modal so organizer can directly 1-click share PDF to WhatsApp
    const regObj = registrations.find(r => 
      (r.ticketId && r.ticketId.toUpperCase() === cleanId.toUpperCase()) || 
      (r.id && String(r.id) === cleanId)
    );
    if (regObj) {
      handleGeneratePass({ ...regObj, paymentStatus: 'PAID' });
    }
  };

  // Generate & View Official Delegate Pass (Organizer Function)
  const handleGeneratePass = async (reg) => {
    if (!reg) return;
    const safeTicketId = reg.ticketId || reg.id || `TECH26-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    let ticketToDisplay = { 
      ...reg,
      ticketId: safeTicketId,
      orderId: reg.orderId || reg.utrNumber || safeTicketId
    };
    if (reg.paymentStatus !== 'PAID') {
      await verifyRegistrationPayment(safeTicketId);
      ticketToDisplay.paymentStatus = 'PAID';
      ticketToDisplay.verifiedAt = new Date().toISOString();
      setScanMessage({ success: true, text: `Payment Approved & Official Pass Generated for ${safeTicketId.toUpperCase()}!` });
      setTimeout(() => setScanMessage(null), 3500);
    }
    setSelectedTicketForPass(ticketToDisplay);
  };

  // CSV Export with Blob and formula sanitization
  const exportToCSV = () => {
    if (registrations.length === 0) {
      alert('No registrations available to export.');
      return;
    }
    const headers = ['Ticket ID', 'Full Name', 'Email', 'Phone', 'College', 'Branch', 'Year', 'Pass Type', 'Track', 'Payment Method', 'UTR Number', 'Payment Status', 'Amount Paid', 'Checked In'];
    
    const sanitize = (val) => {
      let str = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(str)) {
        str = "'" + str;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = registrations.map(r => [
      sanitize(r.ticketId),
      sanitize(r.attendee?.fullName),
      sanitize(r.attendee?.email),
      sanitize(r.attendee?.phone),
      sanitize(r.attendee?.college),
      sanitize(r.attendee?.branch),
      sanitize(r.attendee?.year),
      sanitize(r.passType),
      sanitize(r.attendee?.track),
      sanitize(r.paymentMethod),
      sanitize(r.utrNumber || r.paymentId),
      sanitize(r.paymentStatus),
      sanitize(r.amountPaid),
      sanitize(r.checkedIn ? 'Yes' : 'No')
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TechAstra_Registrations_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Metrics
  const totalRevenue = registrations.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);
  const totalCheckedIn = registrations.filter(r => r.checkedIn).length;

  const filteredRegistrations = registrations.filter(r => {
    const q = search.toLowerCase();
    return (
      r.ticketId?.toLowerCase().includes(q) ||
      r.attendee?.fullName?.toLowerCase().includes(q) ||
      r.attendee?.email?.toLowerCase().includes(q) ||
      r.attendee?.phone?.toLowerCase().includes(q) ||
      r.attendee?.teamName?.toLowerCase().includes(q) ||
      r.attendee?.college?.toLowerCase().includes(q) ||
      (r.utrNumber && r.utrNumber.toLowerCase().includes(q))
    );
  });

  // 1. Passcode Screen if Not Authenticated
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200/90 shadow-xl relative">
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-[1.5px] mb-4 shadow-md shadow-blue-500/20">
              <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center">
                <Lock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-chakra">TechAstra Admin Console</h2>
            <p className="text-xs text-slate-500 mt-1">
              Event Organizers & Bank Details Configuration Portal
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Enter Passcode</span>
                <span className="text-[10px] text-blue-600 font-mono font-bold">Head or Member Key</span>
              </label>
              <div className="relative">
                <input
                  type={showLoginPass ? "text" : "password"}
                  placeholder="Enter authorized passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 placeholder-slate-400 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass(!showLoginPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  title={showLoginPass ? "Hide Passcode" : "Show Passcode"}
                >
                  {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoggingIn ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Organizer Console</span>
                </>
              )}
            </button>
          </form>

          {/* Secure Access Notice */}
          <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-center gap-2 text-center">
            <Shield className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Authorized access only. Enter your confidential committee passcode.</span>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 text-center">
            <button
              onClick={() => {
                logoutAdmin();
                onBackToWebsite();
              }}
              className="text-xs text-slate-500 hover:text-slate-900 flex items-center justify-center gap-1.5 mx-auto font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Event Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Full Admin Dashboard (Clean Light TechAstra Console)
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col">
      
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-900 tracking-wide font-chakra">
                TECH<span className="text-blue-600">ASTRA</span> ADMIN
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                LIVE SYNCED
              </span>
            </div>
            <p className="text-[10px] text-slate-500">Organizer Management & Payment Settings</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isHead ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shadow-sm">
              <Crown className="w-3.5 h-3.5 text-amber-600" />
              <span>EVENT HEAD (MASTER ADMIN)</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold shadow-sm">
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>{currentAdminUser?.name} ({currentAdminUser?.role})</span>
            </div>
          )}

          <button
            onClick={() => {
              logoutAdmin();
              onBackToWebsite();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <span>View Public Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={logoutAdmin}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-200"
            title="Lock Console"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        
        {/* Save Notification */}
        {saveSuccessMsg && (
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-sm font-semibold flex items-center gap-2 shadow-sm">
            <Check className="w-5 h-5 text-blue-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Member Action Notification */}
        {memberSuccessMsg && (
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-sm font-semibold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            <span>{memberSuccessMsg}</span>
          </div>
        )}

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Total Registered Attendees</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 font-mono">{registrations.length}</div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Total Revenue Collected</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-1 font-mono">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Gate Checked-in / Attendance</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1 font-mono">
              {totalCheckedIn} / {registrations.length}
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Organizing Committee Members</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1 font-mono">
              {teamMembers.length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-3 sm:gap-6 text-xs sm:text-sm font-bold overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('payment-bank')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'payment-bank'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">1. College GPay QR & Bank Account Details</span>
            <span className="sm:hidden">1. UPI & Bank</span>
          </button>

          <button
            onClick={() => setActiveTab('event-info')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'event-info'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">2. Event Dates, Announcement & Ticket Prices</span>
            <span className="sm:hidden">2. Dates & Prices</span>
          </button>

          <button
            onClick={() => setActiveTab('registrations')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'registrations'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">3. Registrations & Verification Desk ({registrations.length})</span>
            <span className="sm:hidden">3. Registrations ({registrations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('team-members')}
            className={`pb-3 flex items-center gap-2 border-b-2 transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'team-members'
                ? 'border-amber-500 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="hidden sm:inline">4. Team & Member Access ({teamMembers.length})</span>
            <span className="sm:hidden">4. Passcodes ({teamMembers.length})</span>
            {isHead && (
              <span className="text-[10px] bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded border border-amber-200 font-mono font-bold">
                HEAD ONLY
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: BANK & QR CODE CONFIGURATION */}
        {activeTab === 'payment-bank' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Form */}
            <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-chakra">
                  <QrCode className="w-5 h-5 text-blue-600" />
                  <span>College Payment Gateway & Bank Account Details</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Upload your festival GPay / PhonePe QR code and bank account info. All changes automatically update the checkout modal on the main website!
                </p>
              </div>

              <form onSubmit={handleSavePaymentSettings} className="space-y-6">
                
                {/* 1. QR Code Upload */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    College Festival Google Pay / PhonePe QR Code Image *
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 text-slate-900 border-2 border-dashed border-blue-300 min-h-[190px]">
                      {paymentForm.qrCodeImage ? (
                        <>
                          <img
                            src={paymentForm.qrCodeImage}
                            alt="Uploaded College GPay QR Code"
                            className="max-h-40 object-contain rounded-lg shadow-sm"
                          />
                          <span className="text-[10px] text-blue-700 font-bold mt-2">Active College QR Code ✓</span>
                        </>
                      ) : (
                        <div className="text-center p-3">
                          <QrCode className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                          <p className="text-xs text-slate-600 font-medium">No custom QR image uploaded</p>
                          <p className="text-[10px] text-slate-400">Using standard dynamic UPI QR</p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <label className="flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-500 cursor-pointer text-center transition-all group">
                        <Upload className="w-6 h-6 text-blue-600 mb-1.5 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-bold text-slate-900">Upload New GPay QR Code</span>
                        <span className="text-[10px] text-slate-500 mt-0.5">Supports PNG, JPG, JPEG</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQrUpload}
                          className="hidden"
                        />
                      </label>

                      {paymentForm.qrCodeImage && (
                        <button
                          type="button"
                          onClick={() => setPaymentForm(prev => ({ ...prev, qrCodeImage: '' }))}
                          className="w-full py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Remove Custom QR Image</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. UPI ID and Payee Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Official Festival UPI ID *
                    </label>
                    <input
                      type="text"
                      value={paymentForm.upiId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, upiId: e.target.value })}
                      placeholder="e.g. 8010086323@fam"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono text-sm focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">Students will copy this for manual UPI transfer</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Account / Committee Name *
                    </label>
                    <input
                      type="text"
                      value={paymentForm.payeeName}
                      onChange={(e) => setPaymentForm({ ...paymentForm, payeeName: e.target.value })}
                      placeholder="e.g. TechAstra 2026 Organizing Committee"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-blue-500"
                    />
                    <span className="text-[10px] text-slate-500 mt-1 block">Appears on receipt as the receiving party</span>
                  </div>
                </div>

                {/* 3. Direct Bank Details */}
                <div className="p-5 rounded-2xl bg-indigo-50/40 border border-indigo-200 space-y-4">
                  <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold uppercase tracking-wider border-b border-indigo-200/80 pb-2">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    <span>College Bank Account Details (Shown in Net Banking Tab)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name *</label>
                      <input
                        type="text"
                        value={paymentForm.bankDetails.bankName}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, bankName: e.target.value }
                        })}
                        placeholder="e.g. State Bank of India"
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Account Number *</label>
                      <input
                        type="text"
                        value={paymentForm.bankDetails.accountNumber}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, accountNumber: e.target.value }
                        })}
                        placeholder="e.g. 41829019283"
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">IFSC Code *</label>
                      <input
                        type="text"
                        value={paymentForm.bankDetails.ifscCode}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, ifscCode: e.target.value }
                        })}
                        placeholder="e.g. SBIN0001234"
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono text-xs uppercase focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name *</label>
                      <input
                        type="text"
                        value={paymentForm.bankDetails.accountHolder}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, accountHolder: e.target.value }
                        })}
                        placeholder="e.g. TechAstra Student Council"
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Account Type</label>
                      <select
                        value={paymentForm.bankDetails.accountType}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, accountType: e.target.value }
                        })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-blue-500"
                      >
                        <option>Current Account</option>
                        <option>Savings Account</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Branch Name</label>
                      <input
                        type="text"
                        value={paymentForm.bankDetails.branch}
                        onChange={(e) => setPaymentForm({
                          ...paymentForm,
                          bankDetails: { ...paymentForm.bankDetails, branch: e.target.value }
                        })}
                        placeholder="e.g. Campus Branch"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Instructions */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Student Instructions during Checkout
                  </label>
                  <textarea
                    rows={2}
                    value={paymentForm.instructions}
                    onChange={(e) => setPaymentForm({ ...paymentForm, instructions: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                {/* Save Button */}
                <div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:opacity-95 transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save & Publish Payment Settings to Live Website</span>
                  </button>
                </div>

              </form>
            </div>

            {/* Live Preview Card */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-blue-700 flex items-center gap-2 font-chakra">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>Live Student View Preview</span>
              </h4>

              <div className="p-4 rounded-2xl bg-slate-50 text-slate-900 border border-slate-200 shadow-inner text-center">
                <span className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1">Scan & Pay</span>
                {paymentForm.qrCodeImage ? (
                  <img
                    src={paymentForm.qrCodeImage}
                    alt="Preview QR"
                    className="w-36 h-36 mx-auto object-contain rounded-lg shadow-sm"
                  />
                ) : (
                  <div className="w-36 h-36 mx-auto bg-white border border-slate-200 flex items-center justify-center rounded-lg">
                    <QrCode className="w-16 h-16 text-slate-400" />
                  </div>
                )}
                <div className="mt-2 text-xs font-bold text-blue-700 font-mono">{paymentForm.upiId}</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-500">Net Banking Direct Details:</div>
                <div className="text-slate-900 font-semibold">{paymentForm.bankDetails.bankName}</div>
                <div className="text-slate-700 font-mono">A/C: {paymentForm.bankDetails.accountNumber}</div>
                <div className="text-blue-600 font-mono font-bold">IFSC: {paymentForm.bankDetails.ifscCode}</div>
                <div className="text-slate-500 text-[11px]">Holder: {paymentForm.bankDetails.accountHolder}</div>
              </div>

              <div className="text-[11px] text-slate-500 font-medium">
                ✅ When saved, these details immediately reflect in the registration modal for all attendees.
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: EVENT & ANNOUNCEMENT INFO */}
        {activeTab === 'event-info' && (
          <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-chakra">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>Event Announcements, Dates & Pass Pricing</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Update the official dates, countdown timer, venue, and pass prices on the public event website.
              </p>
            </div>

            <form onSubmit={handleSaveEventInfo} className="space-y-6">
              
              {/* TRIGGER TOGGLE: DATES TO BE ANNOUNCED SOON VS LIVE COUNTDOWN */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-blue-50/70 border border-blue-200 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${eventForm.datesAnnounced ? 'bg-blue-600 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
                      <span className="text-sm font-bold text-slate-900 font-mono uppercase tracking-wider">
                        {eventForm.datesAnnounced ? 'Countdown Status: Official Dates Announced (Live Countdown Active)' : 'Countdown Status: To Be Announced Soon'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {eventForm.datesAnnounced 
                        ? 'Official dates are visible on the website and the live countdown clock is ticking.' 
                        : 'Website displays "Dates To Be Announced Soon" badge. The countdown clock stays on hold until you unlock dates.'}
                    </p>
                  </div>

                  {/* Trigger Button */}
                  <button
                    type="button"
                    onClick={async () => {
                      const nextStatus = !eventForm.datesAnnounced;
                      const nextDates = nextStatus ? (eventForm.dates === 'To Be Announced Soon' ? 'December 20, 2026' : eventForm.dates) : 'To Be Announced Soon';
                      const updated = {
                        ...eventForm,
                        datesAnnounced: nextStatus,
                        dates: nextDates,
                        targetDate: nextStatus ? (eventForm.targetDate || '2026-12-20T08:00:00+05:30') : ''
                      };
                      setEventForm(updated);
                      await updateEventSettings(updated);
                      setSaveSuccessMsg(nextStatus ? '🚀 Official dates announced! Live countdown is now active on the public website.' : '⚡ Switched to "Dates To Be Announced Soon" on the public website.');
                      setTimeout(() => setSaveSuccessMsg(''), 4500);
                    }}
                    className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all shadow-sm shrink-0 cursor-pointer ${
                      eventForm.datesAnnounced
                        ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                        : 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    <span>{eventForm.datesAnnounced ? '⚡ Switch to "To Be Announced Soon"' : '🚀 Announce Dates & Start Live Countdown'}</span>
                  </button>
                </div>
              </div>

              {/* TRIGGER TOGGLE: REGISTRATION PORTAL STATUS (LIVE VS OPENING SOON) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50/70 via-teal-50/50 to-emerald-50/70 border border-emerald-200 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${eventForm.registrationOpen !== false ? 'bg-emerald-600 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
                      <span className="text-sm font-bold text-slate-900 font-mono uppercase tracking-wider">
                        {eventForm.registrationOpen !== false ? 'Registration Portal: LIVE & ACCEPTING REGISTRATIONS' : 'Registration Portal: "REGISTRATION WILL START SOON" (PAUSED)'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {eventForm.registrationOpen !== false
                        ? 'Students can select passes, fill details, pay via UPI, and receive verified holographic passes immediately.'
                        : 'Public website and gateway show "Registration Will Start Soon". New registrations are paused.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const nextRegOpen = eventForm.registrationOpen === false ? true : false;
                      const updated = {
                        ...eventForm,
                        registrationOpen: nextRegOpen
                      };
                      setEventForm(updated);
                      await updateEventSettings(updated);
                      setSaveSuccessMsg(nextRegOpen ? '⚡ Registration portal is now LIVE and accepting registrations!' : '🔒 Registrations PAUSED! Website and gateway now show "Registration Will Start Soon".');
                      setTimeout(() => setSaveSuccessMsg(''), 4500);
                    }}
                    className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all shadow-sm shrink-0 cursor-pointer ${
                      eventForm.registrationOpen !== false
                        ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                        : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    <span>{eventForm.registrationOpen !== false ? '🔒 Pause (Show "Registration Will Start Soon")' : '⚡ Open Registrations Live'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Event Name</label>
                  <input
                    type="text"
                    value={eventForm.name}
                    onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Edition Tag</label>
                  <input
                    type="text"
                    value={eventForm.edition}
                    onChange={(e) => setEventForm({ ...eventForm, edition: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1 flex items-center justify-between">
                    <span>Event Dates (Display)</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${eventForm.datesAnnounced ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
                      {eventForm.datesAnnounced ? 'Announced' : 'TBA Soon'}
                    </span>
                  </label>
                  <input
                    type="text"
                    value={eventForm.dates}
                    onChange={(e) => setEventForm({ ...eventForm, dates: e.target.value })}
                    disabled={!eventForm.datesAnnounced}
                    placeholder="e.g. December 20 and 21, 2026"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                      eventForm.datesAnnounced 
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-blue-500' 
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1 flex items-center justify-between">
                    <span>Countdown Target (ISO)</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${eventForm.datesAnnounced ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}`}>
                      {eventForm.datesAnnounced ? 'Timer Active' : 'Timer Paused'}
                    </span>
                  </label>
                  <input
                    type="text"
                    value={eventForm.targetDate}
                    onChange={(e) => setEventForm({ ...eventForm, targetDate: e.target.value })}
                    disabled={!eventForm.datesAnnounced}
                    placeholder="2026-12-20T09:00:00"
                    className={`w-full px-3.5 py-2.5 rounded-xl border font-mono text-xs ${
                      eventForm.datesAnnounced 
                        ? 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white focus:border-blue-500' 
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Venue / Location</label>
                  <input
                    type="text"
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Prize Pool</label>
                  <input
                    type="text"
                    value={eventForm.prizePool}
                    onChange={(e) => setEventForm({ ...eventForm, prizePool: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">Event Theme Tagline</label>
                <input
                  type="text"
                  value={eventForm.tagline}
                  onChange={(e) => setEventForm({ ...eventForm, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500"
                />
              </div>

              {/* Pass Pricing */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block font-chakra">
                  Pass Registration Fees (₹ INR)
                </span>
                
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Hackathon Squad Pass Fee (₹) [Flat Team of 2-3 Members]</label>
                  <input
                    type="number"
                    value={pricesForm.squad}
                    onChange={(e) => setPricesForm({ ...pricesForm, squad: e.target.value, solo: e.target.value, vip: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono font-bold text-sm focus:border-blue-500"
                  />
                  <p className="text-[11px] text-slate-500 font-mono mt-1.5">
                    Single registration charge covering the entire squad (2 to 3 members).
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:opacity-95"
              >
                <Save className="w-4 h-4" />
                <span>Save Event Announcements & Ticket Prices</span>
              </button>

            </form>
          </div>
        )}

        {/* TAB 3: REGISTRATIONS & VERIFICATION DESK */}
        {activeTab === 'registrations' && (
          <div className="space-y-6">
            
            {/* Gate Desk: Unique Number Pass Verification & Check-In */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200 shadow-sm">
                    <Key className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 font-chakra uppercase tracking-wide">
                      Gate Entry Desk: Verify by Unique Pass Number or QR Scanner
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Enter the attendee's Unique Pass Number / Mobile Number, or scan their pass QR code using your camera.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsQrScannerOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-chakra text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Scan QR Code</span>
                  </button>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    MANUAL & QR
                  </span>
                </div>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleGateCheckIn(manualTicketInput); }} className="flex flex-col sm:flex-row items-center gap-2.5">
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Enter Unique Pass Number (e.g. TECH26-ZL1NC or ZL1NC) or 10-digit Mobile..."
                    value={manualTicketInput}
                    onChange={(e) => setManualTicketInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono focus:bg-white focus:border-blue-500 uppercase placeholder:normal-case placeholder:text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="submit"
                    disabled={!manualTicketInput.trim()}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:opacity-95 text-white font-chakra font-bold text-xs uppercase transition-all shadow-md shadow-blue-500/20 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Verify & Admit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsQrScannerOpen(true)}
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-chakra font-bold text-xs uppercase transition-all shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
                    title="Open Camera QR Scanner"
                  >
                    <Camera className="w-4 h-4 text-blue-600" />
                    <span className="hidden sm:inline">Camera QR</span>
                  </button>
                </div>
              </form>

              {/* Verified Attendee Quick Card */}
              {gateVerifiedAttendee && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">{gateVerifiedAttendee.attendee?.fullName}</span>
                      <span className="text-[11px] font-bold text-blue-700 px-2 py-0.5 rounded bg-blue-100">{gateVerifiedAttendee.ticketId}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gateVerifiedAttendee.paymentStatus === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                        {gateVerifiedAttendee.paymentStatus === 'PAID' ? 'PAID / VERIFIED' : 'PENDING PAYMENT'}
                      </span>
                    </div>
                    <div className="text-slate-600 text-[11px]">
                      {gateVerifiedAttendee.attendee?.college} • {gateVerifiedAttendee.passType} {gateVerifiedAttendee.attendee?.teamName ? `• Squad: ${gateVerifiedAttendee.attendee.teamName}` : ''}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      📞 {gateVerifiedAttendee.attendee?.phone || 'N/A'} • Gate Status: <strong className="text-emerald-700 font-bold">Checked In</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleGeneratePass(gateVerifiedAttendee)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-blue-700 font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>View Delegate Pass</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGateVerifiedAttendee(null)}
                      className="px-2.5 py-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-all text-xs"
                      title="Clear"
                    >
                      ✕ Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            {scanMessage && (
              <div className={`p-3.5 rounded-2xl text-xs flex items-center justify-between shadow-sm ${
                scanMessage.isWarning 
                  ? 'bg-amber-50 text-amber-900 border border-amber-200'
                  : scanMessage.success 
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' 
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}>
                <div className="flex items-center gap-2">
                  {scanMessage.isWarning ? (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : scanMessage.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="font-medium">{scanMessage.text}</span>
                </div>
                <button onClick={() => setScanMessage(null)} className="underline ml-4 font-bold text-[11px] cursor-pointer">Dismiss</button>
              </div>
            )}

            {/* Search and Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Unique Pass No, Name, Mobile, UTR..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs placeholder-slate-400 shadow-sm focus:border-blue-500"
                />
              </div>

              <button
                onClick={exportToCSV}
                disabled={registrations.length === 0}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-2 border border-slate-200 shadow-sm disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Export CSV for Gate Desk / Certificates</span>
              </button>
            </div>

            {/* Section-wise Switcher: Round 1 (Free Screening) vs Round 2 (Final Payment) */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 border border-slate-200 rounded-2xl w-fit">
              <button
                type="button"
                onClick={() => setRegSectionTab('round1')}
                className={`px-4 py-2 rounded-xl text-xs font-chakra font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
                  regSectionTab === 'round1'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Round 1: Free Screening</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${regSectionTab === 'round1' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {filteredRegistrations.filter(r => r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-')).length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRegSectionTab('round2')}
                className={`px-4 py-2 rounded-xl text-xs font-chakra font-bold uppercase transition-all cursor-pointer flex items-center gap-2 ${
                  regSectionTab === 'round2'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>Round 2: Final Payment</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${regSectionTab === 'round2' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {filteredRegistrations.filter(r => !(r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-'))).length}
                </span>
              </button>
            </div>

            {/* Registrations Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
              <div className="overflow-x-auto">
                {regSectionTab === 'round1' ? (
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-emerald-50/70 text-emerald-900 uppercase tracking-wider font-mono border-b border-emerald-200">
                      <tr>
                        <th className="p-3.5">Round 1 ID</th>
                        <th className="p-3.5">Team Lead & Squad</th>
                        <th className="p-3.5">College</th>
                        <th className="p-3.5">EduAI Topic & GitHub</th>
                        <th className="p-3.5">Screening Status</th>
                        <th className="p-3.5">Actions (Meeting & Confirm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRegistrations.filter(r => r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-')).length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-slate-400">
                            No Round 1 screening submissions found yet.
                          </td>
                        </tr>
                      ) : (
                        filteredRegistrations
                          .filter(r => r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-'))
                          .map((reg) => {
                            const isConfirmed = reg.paymentStatus === 'ROUND1_CONFIRMED' || reg.paymentStatus === 'PAID' || reg.bankName === 'STATUS:ROUND1_CONFIRMED';
                            const waPhone = formatWhatsAppPhone(reg.attendee?.phone);
                            const githubHref = ensureAbsoluteUrl(reg.attendee?.github);
                            const regKey = reg.ticketId || reg.id;
                            const isConfirmingThis = confirmingRound1Id === regKey;
                            const confirmMsg = `Hello *${reg.attendee?.fullName || 'Participant'}* (Team: *${reg.attendee?.teamName || 'Squad'}*),\n\nCongratulations! 🎉 Your team has been *CONFIRMED / SHORTLISTED* in Round 1 of *TechAstra 2026 — EduAI Hackathon*!\n\n✅ *Round 1 ID:* ${reg.ticketId}\n📌 *Topic:* ${reg.attendee?.track || 'EduAI'}\n\nYou can now proceed to *Round 2 (Final Payment)* on our website using your Round 1 ID (${reg.ticketId}) or registered phone/email.\n\nRegards,\n*TechAstra 2026 Organizing Committee*`;

                            return (
                              <tr key={reg.ticketId || reg.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="p-3.5 font-mono font-bold text-emerald-700">{reg.ticketId}</td>
                                <td className="p-3.5">
                                  <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                                    <span>{reg.attendee?.fullName || 'N/A'}</span>
                                    {reg.attendee?.teamName && (
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono">
                                        {reg.attendee.teamName}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-mono">{reg.attendee?.email}</div>
                                  <div className="text-[11px] text-slate-600 font-mono">{reg.attendee?.phone}</div>
                                </td>
                                <td className="p-3.5 text-xs text-slate-700">{reg.attendee?.college || 'N/A'}</td>
                                <td className="p-3.5 space-y-1 max-w-xs">
                                  <div className="font-semibold text-slate-900 text-xs">{reg.attendee?.track || 'N/A'}</div>
                                  {githubHref && (
                                    <a
                                      href={githubHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[11px] font-mono text-blue-600 hover:underline block truncate"
                                    >
                                      {reg.attendee.github}
                                    </a>
                                  )}
                                </td>
                                <td className="p-3.5">
                                  {isConfirmed ? (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 inline-flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Confirmed for Round 2</span>
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200 inline-flex items-center gap-1">
                                      <AlertCircle className="w-3 h-3" />
                                      <span>Pending Screening</span>
                                    </span>
                                  )}
                                </td>
                                <td className="p-3.5">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMeetingModalReg(reg);
                                        setMeetingCopied(false);
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                    >
                                      <Calendar className="w-3 h-3" />
                                      <span>Schedule Meeting</span>
                                    </button>

                                    {!isConfirmed && (
                                      <button
                                        type="button"
                                        disabled={isConfirmingThis}
                                        onClick={async () => {
                                          setConfirmingRound1Id(regKey);
                                          try {
                                            const res = await confirmRound1Registration(regKey);
                                            if (res && res.success) {
                                              const msg = `✅ ${reg.attendee?.teamName || reg.ticketId} confirmed for Round 2!`;
                                              setSaveSuccessMsg(msg);
                                              setScanMessage({ success: true, text: msg });
                                              setTimeout(() => setSaveSuccessMsg(''), 4000);
                                              setTimeout(() => setScanMessage(null), 4000);
                                            } else {
                                              setScanMessage({
                                                success: false,
                                                text: res?.error || `Failed to confirm ${reg.ticketId}. Please verify database permissions and try again.`
                                              });
                                            }
                                          } finally {
                                            setConfirmingRound1Id(null);
                                          }
                                        }}
                                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                      >
                                        {isConfirmingThis ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                        <span>{isConfirmingThis ? 'Confirming...' : 'Confirm Round 1'}</span>
                                      </button>
                                    )}

                                    {waPhone && (
                                      <a
                                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(confirmMsg)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm"
                                        title="Send Round 1 Confirmation Update on WhatsApp"
                                      >
                                        <MessageSquare className="w-3 h-3" />
                                        <span>Send Confirmation Update</span>
                                      </a>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                      )}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-mono border-b border-slate-200">
                      <tr>
                        <th className="p-3.5">Unique Pass No</th>
                        <th className="p-3.5">Attendee (Name, Email & Mobile)</th>
                        <th className="p-3.5">College & Track</th>
                        <th className="p-3.5">Pass & Method</th>
                        <th className="p-3.5">Payment / UTR</th>
                        <th className="p-3.5">Receipt</th>
                        <th className="p-3.5">Payment Status</th>
                        <th className="p-3.5">Gate Status</th>
                        <th className="p-3.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRegistrations.filter(r => !(r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-'))).length === 0 ? (
                        <tr>
                          <td colSpan="9" className="p-8 text-center text-slate-400">
                            No Round 2 payment registrations found yet.
                          </td>
                        </tr>
                      ) : (
                        filteredRegistrations
                          .filter(r => !(r.paymentMethod === 'ROUND1_FREE' || String(r.ticketId || '').startsWith('R1-')))
                          .map((reg) => (
                        <tr key={reg.ticketId} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3.5 font-mono font-bold text-blue-600">{reg.ticketId}</td>
                          <td className="p-3.5">
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>{reg.attendee?.fullName || 'N/A'}</span>
                              {reg.attendee?.teamName && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono">
                                  {reg.attendee.teamName}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-blue-600 font-mono mt-1 flex items-center gap-1">
                              <Mail className="w-3 h-3 text-blue-500 shrink-0" />
                              {reg.attendee?.email ? (
                                <a href={`mailto:${reg.attendee.email}`} className="hover:underline truncate max-w-[200px] inline-block font-medium">
                                  {reg.attendee.email}
                                </a>
                              ) : (
                                <span className="text-slate-400">N/A</span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-700 font-mono mt-0.5 flex items-center gap-1 flex-wrap">
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              {reg.attendee?.phone ? (
                                <a href={`tel:${reg.attendee.phone}`} className="hover:underline font-bold text-slate-800">
                                  {reg.attendee.phone}
                                </a>
                              ) : (
                                <span className="text-slate-400">N/A</span>
                              )}
                              {reg.attendee?.phone && (
                                <button
                                  type="button"
                                  onClick={() => sendDirectToAttendeeWhatsApp(reg)}
                                  className="ml-1 px-1.5 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[10px] border border-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                                  title="Send pass directly to participant on WhatsApp"
                                >
                                  <MessageSquare className="w-2.5 h-2.5 text-emerald-600" />
                                  <span>WhatsApp</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5">
                            <div className="text-slate-800 font-medium">{reg.attendee?.college || 'N/A'}</div>
                            <div className="text-[10px] text-blue-600 font-medium">{reg.attendee?.track || ''}</div>
                          </td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                              {reg.passType}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-1 font-mono">₹{reg.amountPaid} • {reg.paymentMethod || 'UPI'}</div>
                          </td>
                          <td className="p-3.5 font-mono text-[11px]">
                            {reg.utrNumber ? (
                              <div>
                                <span className="text-slate-400 block text-[9px] uppercase">UTR:</span>
                                <span className="text-blue-700 font-bold">{reg.utrNumber}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400">{reg.paymentId || 'N/A'}</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            {reg.paymentScreenshot ? (
                              <button
                                onClick={() => setViewScreenshotModal(reg.paymentScreenshot)}
                                className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3 h-3 text-blue-600" />
                                <span>Receipt</span>
                              </button>
                            ) : (
                              <span className="text-slate-400 text-[10px]">No image</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            {reg.paymentStatus === 'PAID' ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200 flex items-center gap-1 w-fit">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Verified</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200 flex items-center gap-1 w-fit">
                                <AlertCircle className="w-3 h-3" />
                                <span>Pending</span>
                              </span>
                            )}
                          </td>
                          <td className="p-3.5">
                            {reg.checkedIn ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                                Checked In
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px]">
                                Awaiting
                              </span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => handleGeneratePass(reg)}
                                className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:opacity-95 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                title="Generate and view official delegate pass with QR code"
                              >
                                <Ticket className="w-3 h-3 text-white" />
                                <span>{reg.paymentStatus === 'PAID' ? 'View Pass' : 'Generate Pass'}</span>
                              </button>

                              {reg.paymentStatus === 'PAID' && (
                                <button
                                  type="button"
                                  onClick={() => sendDirectToAttendeeWhatsApp(reg)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                  title="Send Official Pass directly to participant on WhatsApp (Zero searching needed)"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                  <span>WhatsApp Pass</span>
                                </button>
                              )}

                              {reg.paymentStatus !== 'PAID' && (
                                <button
                                  onClick={() => handleVerifyAttendeePayment(reg.ticketId || reg.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                  title="Approve participant payment"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Approve</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setMeetingModalReg(reg);
                                  setMeetingCopied(false);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-[10px] font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                                title="Generate & send meeting schedule message directly to participant"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Schedule Meeting</span>
                              </button>

                              {!reg.checkedIn && (
                                <button
                                  onClick={() => handleGateCheckIn(reg.ticketId || reg.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-all border border-slate-200 cursor-pointer"
                                >
                                  Check In
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: ORGANIZING TEAM & MEMBER ACCESS CONTROL */}
        {activeTab === 'team-members' && (
          <div className="space-y-6">
            
            {/* Header & Control Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shadow-sm">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 font-chakra">
                      <span>Organizing Committee & Member Access</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-mono font-bold border border-amber-200">
                        {teamMembers.length} Members
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Event Head controls administrative delegation, creates team passcodes, and manages member permissions.
                    </p>
                  </div>
                </div>
              </div>

              {/* Event Head Actions */}
              {isHead ? (
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <button
                    onClick={() => setIsAddMemberModalOpen(true)}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 font-bold hover:brightness-105 transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Add Committee Member</span>
                  </button>

                  <button
                    onClick={() => setIsHeadPasscodeModalOpen(true)}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                    title="Change Event Head Master Key"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-600" />
                    <span className="hidden md:inline">Master Key</span>
                  </button>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Logged in as <b>{currentAdminUser?.name}</b>. Only the Event Head can add or modify member passcodes.</span>
                </div>
              )}
            </div>

            {/* Event Head Master Admin Showcase Card */}
            <div className="p-6 rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-blue-50/50 shadow-sm relative overflow-hidden">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-200 p-[2px] shadow-md shadow-amber-500/10">
                    <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center">
                      <Crown className="w-7 h-7 text-amber-600" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="text-lg font-black text-slate-900 font-chakra">Event Head (Lead Organizer)</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider border border-amber-300 font-mono">
                        MASTER ADMINISTRATOR
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Full supreme authority over Bank Details, QR Codes, Event Announcement, Ticket Pricing, Registrations & Team Members.
                    </p>
                  </div>
                </div>

                {/* Master Passcode Display */}
                <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-amber-200 shadow-sm">
                  <div>
                    <div className="text-[10px] text-amber-700 uppercase font-mono font-bold">Master Passcode</div>
                    <div className="text-sm font-mono font-black text-slate-900 mt-0.5 tracking-wider">
                      {revealedPasscodes['head-master'] ? (headPasscode || '••••••••') : '••••••••'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                    <button
                      onClick={() => togglePasscodeReveal('head-master')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                      title={revealedPasscodes['head-master'] ? 'Hide' : 'Reveal'}
                    >
                      {revealedPasscodes['head-master'] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleCopyPasscode('head-master', headPasscode || '')}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center gap-1"
                      title="Copy Master Key"
                    >
                      {copiedId === 'head-master' ? <Check className="w-4 h-4 text-blue-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Committee Members Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2 font-chakra">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>Committee Members & Designated Leads ({teamMembers.filter(m => !m.isEventHead).length})</span>
                </h4>
                <span className="text-xs text-slate-500 font-medium">Each member logs in with their unique passcode</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamMembers.filter(m => !m.isEventHead).map((member) => (
                  <div
                    key={member.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 text-slate-900"
                  >
                    <div>
                      {/* Top Info */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-sm font-mono shadow-sm">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <h5 className="text-sm font-extrabold text-slate-900">{member.name}</h5>
                            <span className="text-[11px] text-blue-600 font-medium block">{member.role}</span>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                          {member.status || 'Active'}
                        </span>
                      </div>

                      {member.email && (
                        <p className="text-[11px] text-slate-500 mt-2 truncate font-mono">
                          {member.email}
                        </p>
                      )}

                      {/* Passcode Box */}
                      <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                        <div>
                          <div className="text-[9px] uppercase font-mono text-slate-500 font-bold">Login Passcode</div>
                          <div className="text-xs font-mono font-bold text-slate-900 mt-0.5 tracking-wider">
                            {revealedPasscodes[member.id] ? member.passcode : '••••••••'}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => togglePasscodeReveal(member.id)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 text-xs border border-slate-200"
                            title={revealedPasscodes[member.id] ? 'Hide' : 'Reveal'}
                          >
                            {revealedPasscodes[member.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleCopyPasscode(member.id, member.passcode)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 text-xs flex items-center gap-1 border border-slate-200"
                            title="Copy Passcode"
                          >
                            {copiedId === member.id ? <Check className="w-3.5 h-3.5 text-blue-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Permissions Pills */}
                      <div className="mt-3">
                        <div className="text-[9px] uppercase font-mono text-slate-400 mb-1.5 font-bold">Permissions Granted</div>
                        <div className="flex flex-wrap gap-1">
                          {member.permissions?.map((perm) => (
                            <span
                              key={perm}
                              className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] text-slate-700 font-medium"
                            >
                              {perm === 'registrations' && '📋 Registrations & UTR'}
                              {perm === 'checkin' && '🎟️ Gate Check-In'}
                              {perm === 'payment-bank' && '🏛️ Bank & QR'}
                              {perm === 'event-info' && '✨ Dates & Prices'}
                              {perm === 'all' && '👑 Full Access'}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer / Remove Action */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Added: {member.addedAt || '2026'}</span>
                      {isHead && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditMember(member)}
                            className="text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-all text-xs font-semibold px-2 py-1 rounded-lg hover:bg-blue-50"
                            title="Edit Member or Passcode"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleRemoveMember(member.id, member.name)}
                            className="text-rose-600 hover:text-rose-700 flex items-center gap-1 transition-all text-xs font-semibold px-2 py-1 rounded-lg hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Revoke</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* MODAL 1: ADD COMMITTEE MEMBER */}
      {isAddMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative max-w-lg w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xl space-y-6 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 font-chakra">Add Committee Member</h4>
                  <p className="text-[11px] text-slate-500">Create access key for an organizing team member</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddMemberModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Member Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sneha Deshmukh"
                  required
                  value={newMemberForm.name}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College Email / ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. member@chmcollege.edu"
                    value={newMemberForm.email}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Committee Role *
                  </label>
                  <select
                    value={newMemberForm.role}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                  >
                    <option value="Registration & Verification Lead">Registration & Verification Lead</option>
                    <option value="Finance & Accounts Coordinator">Finance & Accounts Coordinator</option>
                    <option value="Discipline & Gate Security Lead">Discipline & Gate Security Lead</option>
                    <option value="Hackathon Arena Coordinator">Hackathon Arena Coordinator</option>
                    <option value="Technical & Web Lead">Technical & Web Lead</option>
                    <option value="Sponsorship & PR Lead">Sponsorship & PR Lead</option>
                    <option value="Student Volunteer">Student Volunteer</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Member Login Passcode
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateRandomPasscode}
                    className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 font-mono font-bold"
                  >
                    <span>🎲 Auto-Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewMemberPass ? "text" : "password"}
                    placeholder="Enter passcode or click Auto-Generate"
                    value={newMemberForm.passcode}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, passcode: e.target.value })}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:bg-white focus:border-blue-500 placeholder-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewMemberPass(!showNewMemberPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    title={showNewMemberPass ? "Hide Passcode" : "Show Passcode"}
                  >
                    {showNewMemberPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Module Permissions
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newMemberForm.permissions.includes('registrations')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...newMemberForm.permissions, 'registrations']
                          : newMemberForm.permissions.filter(p => p !== 'registrations');
                        setNewMemberForm({ ...newMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>📋 Registrations & UTR Desk</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newMemberForm.permissions.includes('checkin')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...newMemberForm.permissions, 'checkin']
                          : newMemberForm.permissions.filter(p => p !== 'checkin');
                        setNewMemberForm({ ...newMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>🎟️ Gate Check-In & Scanner</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newMemberForm.permissions.includes('payment-bank')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...newMemberForm.permissions, 'payment-bank']
                          : newMemberForm.permissions.filter(p => p !== 'payment-bank');
                        setNewMemberForm({ ...newMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>🏛️ College Bank & QR Code</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={newMemberForm.permissions.includes('event-info')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...newMemberForm.permissions, 'event-info']
                          : newMemberForm.permissions.filter(p => p !== 'event-info');
                        setNewMemberForm({ ...newMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>✨ Event Dates & Prices</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddMemberModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 hover:bg-blue-700 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Member & Grant Access</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CHANGE EVENT HEAD MASTER PASSCODE */}
      {isHeadPasscodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xl space-y-5 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 font-chakra">Change Master Passcode</h4>
                  <p className="text-[11px] text-slate-500">Update Event Head supreme access key</p>
                </div>
              </div>
              <button
                onClick={() => setIsHeadPasscodeModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            {masterPasscodeSuccess && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 text-blue-600" />
                <span>{masterPasscodeSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveMasterPasscode} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Master Passcode *
                </label>
                <div className="relative">
                  <input
                    type={showNewMasterPass ? "text" : "password"}
                    placeholder="Enter new master passcode"
                    required
                    value={newMasterPasscode}
                    onChange={(e) => setNewMasterPasscode(e.target.value)}
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:bg-white focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewMasterPass(!showNewMasterPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    title={showNewMasterPass ? "Hide Passcode" : "Show Passcode"}
                  >
                    {showNewMasterPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">🔒 Encrypted and synchronized across all devices (phone, laptop, tablet).</span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsHeadPasscodeModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold shadow-md shadow-amber-500/20 flex items-center gap-1.5 hover:from-amber-400 hover:to-amber-500"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Master Key</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT COMMITTEE MEMBER */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative max-w-lg w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xl space-y-6 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 font-chakra">Edit Committee Member</h4>
                  <p className="text-[11px] text-slate-500">Update member role, passcode, and module permissions</p>
                </div>
              </div>
              <button
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditMember} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editMemberForm.name}
                  onChange={(e) => setEditMemberForm({ ...editMemberForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College Email / ID
                  </label>
                  <input
                    type="text"
                    value={editMemberForm.email}
                    onChange={(e) => setEditMemberForm({ ...editMemberForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Committee Role *
                  </label>
                  <select
                    value={editMemberForm.role}
                    onChange={(e) => setEditMemberForm({ ...editMemberForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-blue-500"
                  >
                    <option value="Registration & Verification Lead">Registration & Verification Lead</option>
                    <option value="Finance & Accounts Coordinator">Finance & Accounts Coordinator</option>
                    <option value="Discipline & Gate Security Lead">Discipline & Gate Security Lead</option>
                    <option value="Hackathon Arena Coordinator">Hackathon Arena Coordinator</option>
                    <option value="Technical & Web Lead">Technical & Web Lead</option>
                    <option value="Sponsorship & PR Lead">Sponsorship & PR Lead</option>
                    <option value="Student Volunteer">Student Volunteer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Member Login Passcode *
                </label>
                <div className="relative">
                  <input
                    type={showEditMemberPass ? "text" : "password"}
                    required
                    value={editMemberForm.passcode}
                    onChange={(e) => setEditMemberForm({ ...editMemberForm, passcode: e.target.value })}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:bg-white focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditMemberPass(!showEditMemberPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showEditMemberPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Module Permissions
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={editMemberForm.permissions.includes('registrations')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...editMemberForm.permissions, 'registrations']
                          : editMemberForm.permissions.filter(p => p !== 'registrations');
                        setEditMemberForm({ ...editMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>📋 Registrations & UTR Desk</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={editMemberForm.permissions.includes('checkin')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...editMemberForm.permissions, 'checkin']
                          : editMemberForm.permissions.filter(p => p !== 'checkin');
                        setEditMemberForm({ ...editMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>🎟️ Gate Check-In & Scanner</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={editMemberForm.permissions.includes('payment-bank')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...editMemberForm.permissions, 'payment-bank']
                          : editMemberForm.permissions.filter(p => p !== 'payment-bank');
                        setEditMemberForm({ ...editMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>🏛️ College Bank & QR Code</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100">
                    <input
                      type="checkbox"
                      checked={editMemberForm.permissions.includes('event-info')}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...editMemberForm.permissions, 'event-info']
                          : editMemberForm.permissions.filter(p => p !== 'event-info');
                        setEditMemberForm({ ...editMemberForm, permissions: next });
                      }}
                      className="rounded text-blue-600"
                    />
                    <span>✨ Event Dates & Prices</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Member Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Screenshot Modal */}
      {viewScreenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="relative max-w-lg w-full bg-white p-5 rounded-3xl border border-slate-200 shadow-2xl flex flex-col items-center text-slate-900">
            <button
              onClick={() => setViewScreenshotModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              ✕
            </button>
            <h4 className="text-xs font-bold uppercase text-slate-700 mb-3 font-mono">Participant Payment Receipt Screenshot</h4>
            <img
              src={viewScreenshotModal}
              alt="Payment Receipt"
              className="max-h-[70vh] object-contain rounded-xl border border-slate-200 shadow-sm"
            />
          </div>
        </div>
      )}

      {/* Generated Delegate Pass Modal */}
      {selectedTicketForPass && (
        <TicketModal
          ticket={selectedTicketForPass}
          isOpen={Boolean(selectedTicketForPass)}
          onClose={() => setSelectedTicketForPass(null)}
        />
      )}

      {/* Live Camera QR Code Scanner Modal */}
      {isQrScannerOpen && (
        <CameraQrScannerModal
          isOpen={isQrScannerOpen}
          onClose={() => setIsQrScannerOpen(false)}
          onScanSuccess={(decodedText) => {
            setIsQrScannerOpen(false);
            handleGateCheckIn(decodedText);
          }}
        />
      )}

      {/* Round 1 Meeting Scheduler Message Generator Modal */}
      {meetingModalReg && (() => {
        const attendeeName = meetingModalReg.attendee?.fullName || 'Participant';
        const teamName = meetingModalReg.attendee?.teamName || 'Your Squad';
        const topic = meetingModalReg.attendee?.track || 'EduAI Hackathon';
        const waPhone = formatWhatsAppPhone(meetingModalReg.attendee?.phone);

        const scheduleMsg = `Hello *${attendeeName}* (Team: *${teamName}*),\n\nYour meeting has been scheduled for *TechAstra 2026* Round 1 screening. You will get a call from our team.\n\n📞 *Caller Name:* ${callerName || 'TechAstra Coordinator'}\n📅 *Date:* ${meetingDate}\n⏰ *Time:* ${meetingTime}\n\nPlease be available on your registered number.\n\nRegards,\n*TechAstra 2026 Organizing Committee*`;

        return (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto"
            onClick={() => setMeetingModalReg(null)}
          >
            <div
              className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden text-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 sm:p-5 bg-purple-50 border-b border-purple-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <div>
                    <h3 className="text-sm font-chakra font-black text-slate-900 uppercase">
                      Schedule Round 1 Meeting
                    </h3>
                    <p className="text-[11px] font-mono text-purple-700">
                      {attendeeName} • {teamName} ({meetingModalReg.attendee?.phone})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMeetingModalReg(null)}
                  className="p-1.5 rounded-xl bg-white border border-purple-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Meeting Date</label>
                    <input
                      type="text"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      placeholder="e.g. Tomorrow / 04 Dec 2026"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">Meeting Time</label>
                    <input
                      type="text"
                      value={meetingTime}
                      onChange={(e) => setMeetingTime(e.target.value)}
                      placeholder="e.g. 04:00 PM"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Caller Name
                  </label>
                  <input
                    type="text"
                    value={callerName}
                    onChange={(e) => setCallerName(e.target.value)}
                    placeholder="e.g. Parth Salunke / Alisha Khan"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                    Generated Message Preview
                  </label>
                  <textarea
                    readOnly
                    rows={7}
                    value={scheduleMsg}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-800 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(scheduleMsg);
                      setMeetingCopied(true);
                      setTimeout(() => setMeetingCopied(false), 2500);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-chakra font-bold text-xs uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-600" />
                    <span>{meetingCopied ? 'Copied!' : 'Copy Message'}</span>
                  </button>

                  {waPhone && (
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(scheduleMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-chakra font-bold text-xs uppercase flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all text-center"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Send on WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
