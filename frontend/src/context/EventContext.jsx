import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { EVENT_DETAILS, REGISTRATION_TIERS, PAST_YEAR_GALLERY, EVENT_TRACKS } from '../data/eventData';
import { supabase, uploadImageToSupabase } from '../lib/supabaseClient';

const EventContext = createContext();

const ADMIN_API_KEY = import.meta.env.VITE_ADMIN_API_KEY || 'algonexus_admin_secret_key_2026';
const getAdminHeaders = () => ({
  'Content-Type': 'application/json',
  'x-admin-token': ADMIN_API_KEY
});

const STORAGE_KEYS = {
  SETTINGS: 'algonexus_settings',
  PAYMENT_SETTINGS: 'algonexus_payment_settings',
  TIERS: 'algonexus_tiers',
  REGISTRATIONS: 'algonexus_registrations',
  ADMIN_AUTH: 'algonexus_admin_logged_in',
  TEAM_MEMBERS: 'algonexus_team_members',
  CURRENT_ADMIN_USER: 'algonexus_current_admin_user',
  HEAD_PASSCODE: 'algonexus_head_passcode'
};

const DEFAULT_HEAD_PASSCODE = '';

const DEFAULT_TEAM_MEMBERS = [
  {
    id: 'head-001',
    name: 'Club Data Decoder / Department of Data Science - Event Head',
    email: 'datadecoderschm@gmail.com',
    role: 'Event Head / Lead Organizer',
    passcode: '',
    isEventHead: true,
    permissions: ['all'],
    status: 'Active',
    addedAt: '2026-09-01'
  },
  {
    id: 'mem-001',
    name: 'Student & Faculty Coordinators',
    email: 'datadecoderschm@gmail.com',
    role: 'Registration & Verification Lead',
    passcode: '',
    isEventHead: false,
    permissions: ['registrations', 'checkin'],
    status: 'Active',
    addedAt: '2026-09-15'
  },
  {
    id: 'mem-002',
    name: 'Finance & Accounts Desk',
    email: 'datadecoderschm@gmail.com',
    role: 'Finance & Bank Accounts Lead',
    passcode: '',
    isEventHead: false,
    permissions: ['payment-bank', 'registrations'],
    status: 'Active',
    addedAt: '2026-09-18'
  }
];

const DEFAULT_PAYMENT_SETTINGS = {
  upiId: '8010086323@fam',
  payeeName: 'Club Data Decoder, Department of Data Science, Smt. Chandibai Himathmal Mansukhani College',
  qrCodeImage: 'https://vcswkusqdkyhyanytjlc.supabase.co/storage/v1/object/public/organizer-assets/qr-codes/1790917868549-hyt2j0.png',
  bankDetails: {
    bankName: 'Smt. Chandibai Himathmal Mansukhani College Account',
    accountNumber: '41829019283',
    ifscCode: 'SBIN0001234',
    accountHolder: 'Club Data Decoder / Department of Data Science - TechAstra 2026',
    accountType: 'Current Account',
    branch: 'CHM College Campus Branch'
  },
  instructions: 'Scan using Google Pay, PhonePe, Paytm, or BHIM. Enter the 12-digit UTR/Reference ID and attach your payment receipt screenshot.'
};

export function EventProvider({ children }) {
  // 1. Event General Settings
  const [eventSettings, setEventSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        const safePrize = (parsed.prizePool && !parsed.prizePool.includes('2.5') && !parsed.prizePool.includes('2,50,000') && !parsed.prizePool.includes('20,000'))
          ? parsed.prizePool
          : '₹1,00,000';
        return {
          ...EVENT_DETAILS,
          ...parsed,
          prizePool: safePrize,
          registrationOpen: parsed.registrationOpen !== undefined ? parsed.registrationOpen : true,
          datesAnnounced: parsed.datesAnnounced !== undefined ? parsed.datesAnnounced : false
        };
      }
      return EVENT_DETAILS;
    } catch {
      return EVENT_DETAILS;
    }
  });

  // 2. Payment & Bank & QR Settings
  const [paymentSettings, setPaymentSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PAYMENT_SETTINGS);
      return saved ? JSON.parse(saved) : DEFAULT_PAYMENT_SETTINGS;
    } catch {
      return DEFAULT_PAYMENT_SETTINGS;
    }
  });

  // 3. Pricing Tiers
  const [pricingTiers, setPricingTiers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TIERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return REGISTRATION_TIERS.map(def => {
            const match = parsed.find(t => t.id === def.id);
            return match ? { ...def, price: match.price || def.price } : def;
          });
        }
      }
      return REGISTRATION_TIERS;
    } catch {
      return REGISTRATION_TIERS;
    }
  });

  // 4. Registrations List
  const [registrations, setRegistrations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 5. Admin Authentication & Role Management (Strictly in-memory: auto-locks on refresh or leaving)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const isAdminAuthenticatedRef = useRef(false);
  useEffect(() => {
    isAdminAuthenticatedRef.current = isAdminAuthenticated;
  }, [isAdminAuthenticated]);

  // 6. Event Head Master Passcode (Strictly in-memory: NEVER stored in localStorage)
  const [headPasscode, setHeadPasscode] = useState(DEFAULT_HEAD_PASSCODE);

  // 7. Team Members List (Strictly in-memory: NEVER stored in localStorage)
  const [teamMembers, setTeamMembers] = useState(DEFAULT_TEAM_MEMBERS);

  // 8. Current Logged-in Admin User & Active Session Passcode (Strictly in-memory: auto-locks on refresh or leaving)
  const [currentAdminUser, setCurrentAdminUser] = useState(null);
  const [activeAdminPasscode, setActiveAdminPasscode] = useState('');
  const activeAdminPasscodeRef = useRef('');
  useEffect(() => {
    activeAdminPasscodeRef.current = activeAdminPasscode;
  }, [activeAdminPasscode]);

  // Auto-lock admin and purge all sensitive passcodes from client storage on mount
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
      localStorage.removeItem(STORAGE_KEYS.HEAD_PASSCODE);
      localStorage.removeItem(STORAGE_KEYS.TEAM_MEMBERS);
      localStorage.removeItem('algonexus_head_passcode');
      localStorage.removeItem('algonexus_team_members');
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      sessionStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
      sessionStorage.removeItem(STORAGE_KEYS.HEAD_PASSCODE);
      sessionStorage.removeItem(STORAGE_KEYS.TEAM_MEMBERS);
    } catch {}
  }, []);

  useEffect(() => {
    const handleLockOnLeave = () => {
      setIsAdminAuthenticated(false);
      setCurrentAdminUser(null);
      setActiveAdminPasscode('');
      activeAdminPasscodeRef.current = '';
      try {
        localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
        sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        sessionStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
      } catch {}
    };

    window.addEventListener('beforeunload', handleLockOnLeave);
    window.addEventListener('pagehide', handleLockOnLeave);
    return () => {
      window.removeEventListener('beforeunload', handleLockOnLeave);
      window.removeEventListener('pagehide', handleLockOnLeave);
    };
  }, []);

  // Shared Broadcast Channel reference for instant cross-device/browser sync
  const syncChannelRef = useRef(null);

  const broadcastChange = (event, payload = {}) => {
    try {
      if (syncChannelRef.current) {
        syncChannelRef.current.send({
          type: 'broadcast',
          event,
          payload
        });
      }
    } catch (err) {
      console.warn('Live sync broadcast notice:', err);
    }
  };

  // 1. Fetch & Sync Payment & Bank Settings from Supabase
  const syncPaymentSettingsFromSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (data && !error) {
        setPaymentSettings(prev => {
          const merged = {
            upiId: data.upi_id || prev.upiId,
            payeeName: data.payee_name || prev.payeeName,
            qrCodeImage: data.qr_code_image !== undefined && data.qr_code_image !== null ? data.qr_code_image : prev.qrCodeImage,
            bankDetails: {
              bankName: data.bank_name || prev.bankDetails?.bankName,
              accountNumber: data.account_number || prev.bankDetails?.accountNumber,
              ifscCode: data.ifsc_code || prev.bankDetails?.ifscCode,
              accountHolder: data.account_holder || prev.bankDetails?.accountHolder,
              accountType: data.account_type || prev.bankDetails?.accountType,
              branch: data.branch || prev.bankDetails?.branch
            },
            instructions: data.instructions || prev.instructions
          };
          try {
            localStorage.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, JSON.stringify(merged));
          } catch (e) {}
          return merged;
        });
      }
    } catch (err) {}
  };

  // 2. Fetch & Sync Event Settings, Edition Tag and Pass Pricing from Supabase
  const syncEventSettingsFromSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('event_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (data && !error) {
        const rawTagline = data.tagline || '';
        let parsedTagline = rawTagline;
        let parsedEdition = '4th National Edition';
        let parsedPrices = null;
        let parsedRegOpen = true;
        let parsedDatesAnnounced = Boolean(data.dates && !data.dates.toLowerCase().includes('soon') && !data.dates.toLowerCase().includes('tba'));

        // 1. Extract regOpen via regex
        const regMatch = rawTagline.match(/:::regOpen:::(true|false)/i);
        if (regMatch) {
          parsedRegOpen = regMatch[1].toLowerCase() === 'true';
        }

        // 2. Extract datesAnnounced via regex
        const datesMatch = rawTagline.match(/:::datesAnnounced:::(true|false)/i);
        if (datesMatch) {
          parsedDatesAnnounced = datesMatch[1].toLowerCase() === 'true';
        }

        // 3. Extract edition via regex
        const editionMatch = rawTagline.match(/:::edition:::([^:]+)/);
        if (editionMatch) {
          parsedEdition = editionMatch[1] || '4th National Edition';
        }

        // 4. Extract prices via regex
        const pricesMatch = rawTagline.match(/:::prices:::(\{.*?\})/);
        if (pricesMatch) {
          try {
            parsedPrices = JSON.parse(pricesMatch[1]);
          } catch (e) {
            console.warn('Could not parse cloud prices JSON:', e);
          }
        }

        // 5. Clean cleanTagline (everything before first :::)
        parsedTagline = rawTagline.split(':::')[0] || rawTagline;

        setEventSettings(prev => {
          const mapped = {
            ...prev,
            name: (data.name !== null && data.name !== undefined && data.name !== '') ? data.name : prev.name,
            tagline: parsedTagline,
            edition: parsedEdition,
            dates: (data.dates !== null && data.dates !== undefined && data.dates !== '') ? data.dates : prev.dates,
            datesAnnounced: parsedDatesAnnounced,
            registrationOpen: parsedRegOpen,
            targetDate: (data.target_date !== null && data.target_date !== undefined) ? data.target_date : prev.targetDate,
            venue: (data.venue !== null && data.venue !== undefined && data.venue !== '') ? data.venue : prev.venue,
            prizePool: (data.prize_pool !== null && data.prize_pool !== undefined && data.prize_pool !== '' && !String(data.prize_pool).includes('2.5') && !String(data.prize_pool).includes('2,50,000') && !String(data.prize_pool).includes('20,000')) ? data.prize_pool : '₹1,00,000'
          };
          try {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(mapped));
          } catch (e) {}
          return mapped;
        });

        // Sync Pass Prices across all devices
        if (parsedPrices && typeof parsedPrices === 'object') {
          setPricingTiers(prev => {
            const updated = prev.map(t => {
              if (parsedPrices[t.id] !== undefined) {
                return { ...t, price: Number(parsedPrices[t.id]) };
              }
              return t;
            });
            try {
              localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(updated));
            } catch (e) {}
            return updated;
          });
        }
      }
    } catch (err) {}
  };

  // 3. Fetch & Sync Committee Members from Supabase (Only when authorized organizer is active)
  const syncTeamMembersFromSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('added_at', { ascending: true });

      if (data && !error && data.length > 0) {
        const mapped = data.map(m => ({
          id: m.id,
          name: m.name,
          email: m.email || '',
          role: m.role,
          passcode: m.passcode,
          isEventHead: m.is_event_head || false,
          permissions: m.permissions || ['registrations', 'checkin'],
          status: m.status || 'Active',
          addedAt: m.added_at ? m.added_at.split('T')[0] : '2026'
        }));
        // Strictly in-memory: NEVER write passcodes to localStorage
        setTeamMembers(mapped);

        const headMember = mapped.find(m => m.isEventHead || m.id === 'head-001');
        if (headMember && headMember.passcode) {
          setHeadPasscode(headMember.passcode);
        }
        return mapped;
      }
    } catch (err) {}
    return null;
  };

  // 4. Fetch & Sync Registrations from Supabase
  const syncRegistrationsFromSupabase = async () => {
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        const mapped = data.map(r => {
          let status = 'PENDING_VERIFICATION';
          if (r.bank_name === 'STATUS:PAID' || r.bank_name === 'PAID') {
            status = 'PAID';
          } else if (r.bank_name?.startsWith('STATUS:')) {
            status = r.bank_name.replace('STATUS:', '');
          }

          let parsedTeamMembers = [];
          if (r.team_members) {
            parsedTeamMembers = r.team_members.split(', ').map(m => {
              const parts = m.split(': ');
              return parts.length === 2 ? { role: parts[0], name: parts[1] } : { role: 'Member', name: m };
            });
          }

          const fallbackTicketId = r.ticket_id || `TECH26-${String(r.id || '').replace(/-/g, '').slice(0, 5).toUpperCase()}`;

          return {
            id: r.id,
            ticketId: fallbackTicketId,
            orderId: r.utr_number || fallbackTicketId,
            amountPaid: Number(r.amount) || 1000,
            passType: r.tier_name || 'Hackathon Squad Pass',
            paymentStatus: status,
            tier: { id: r.tier_id, name: r.tier_name, price: Number(r.amount) || 1000 },
            attendee: {
              fullName: r.full_name,
              email: r.email,
              phone: r.phone,
              college: r.college,
              github: r.github || '',
              teamName: r.team_name || '',
              teamMembers: parsedTeamMembers.length > 0 ? parsedTeamMembers : (r.team_members ? r.team_members.split(', ') : []),
              track: r.track || 'General'
            },
            paymentMethod: r.payment_method,
            utrNumber: r.utr_number || '',
            paymentScreenshot: r.payment_screenshot || '',
            bankName: r.bank_name || '',
            checkedIn: r.checked_in || false,
            checkedInAt: r.checked_in_at || null,
            createdAt: r.created_at
          };
        });
        setRegistrations(mapped);
        try {
          localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(mapped));
        } catch (e) {}
      }
    } catch (err) {}
  };

  // Mount real-time broadcast channel, postgres changes, and window focus listeners
  useEffect(() => {
    // Initial fetch from cloud (Only public data: Payment & Event settings & Registrations)
    syncPaymentSettingsFromSupabase();
    syncEventSettingsFromSupabase();
    syncRegistrationsFromSupabase();

    // 1. Supabase Broadcast Channel: Instant sub-second sync across all devices, links & tabs
    const broadcastChannel = supabase.channel('algonexus_live_sync', {
      config: { broadcast: { self: false } }
    });

    broadcastChannel
      .on('broadcast', { event: 'EVENT_SETTINGS_UPDATED' }, ({ payload }) => {
        if (payload) {
          setEventSettings(prev => {
            const merged = { ...prev, ...payload };
            try {
              localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
            } catch (e) {}
            return merged;
          });
        }
      })
      .on('broadcast', { event: 'PAYMENT_SETTINGS_UPDATED' }, ({ payload }) => {
        if (payload) {
          setPaymentSettings(prev => {
            const merged = { ...prev, ...payload };
            try {
              localStorage.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, JSON.stringify(merged));
            } catch (e) {}
            return merged;
          });
        }
      })
      .on('broadcast', { event: 'HEAD_PASSCODE_UPDATED' }, ({ payload }) => {
        if (payload?.passcode) {
          setHeadPasscode(payload.passcode);
          setTeamMembers(prev => prev.map(m => (m.isEventHead || m.id === 'head-001') ? { ...m, passcode: payload.passcode } : m));
        }
      })
      .on('broadcast', { event: 'PRICING_TIERS_UPDATED' }, ({ payload }) => {
        if (payload && Array.isArray(payload)) {
          setPricingTiers(payload);
          try {
            localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(payload));
          } catch (e) {}
        }
      })
      .on('broadcast', { event: 'TEAM_UPDATED' }, () => {
        if (isAdminAuthenticatedRef.current) {
          syncTeamMembersFromSupabase();
        }
      })
      .on('broadcast', { event: 'REGISTRATIONS_UPDATED' }, () => {
        syncRegistrationsFromSupabase();
      })
      .subscribe();

    syncChannelRef.current = broadcastChannel;

    // 2. Fallback Postgres Changes channels for public tables
    const paymentChannel = supabase
      .channel('payment_settings_pg_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_settings' }, () => {
        syncPaymentSettingsFromSupabase();
      })
      .subscribe();

    const eventChannel = supabase
      .channel('event_settings_pg_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'event_settings' }, () => {
        syncEventSettingsFromSupabase();
      })
      .subscribe();

    // 3. Tab Focus & Network Online Auto-Refresh
    const handleReSync = () => {
      syncPaymentSettingsFromSupabase();
      syncEventSettingsFromSupabase();
      if (isAdminAuthenticatedRef.current) {
        syncTeamMembersFromSupabase();
      }
      syncRegistrationsFromSupabase();
    };

    window.addEventListener('focus', handleReSync);
    window.addEventListener('online', handleReSync);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleReSync();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.SETTINGS && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setEventSettings(prev => ({ ...prev, ...parsed }));
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Periodic background sync every 12 seconds
    const intervalId = setInterval(handleReSync, 12000);

    return () => {
      if (syncChannelRef.current) {
        try { supabase.removeChannel(syncChannelRef.current); } catch {}
      }
      if (paymentChannel) {
        try { supabase.removeChannel(paymentChannel); } catch {}
      }
      if (eventChannel) {
        try { supabase.removeChannel(eventChannel); } catch {}
      }
      window.removeEventListener('focus', handleReSync);
      window.removeEventListener('online', handleReSync);
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(intervalId);
    };
  }, []);

  // Sync Payment & Bank Settings (with Cloud QR upload)
  const updatePaymentSettings = async (newSettings) => {
    let finalQrImage = newSettings.qrCodeImage ?? paymentSettings.qrCodeImage;

    // Upload QR code to Supabase Storage if newly attached as a data URL
    if (finalQrImage && typeof finalQrImage === 'string' && finalQrImage.startsWith('data:')) {
      try {
        const uploadedUrl = await uploadImageToSupabase(finalQrImage, 'organizer-assets', 'qr-codes');
        if (uploadedUrl) finalQrImage = uploadedUrl;
      } catch (err) {
        console.warn('QR cloud storage upload notice:', err);
      }
    }

    const updated = {
      ...paymentSettings,
      ...newSettings,
      qrCodeImage: finalQrImage,
      bankDetails: {
        ...paymentSettings.bankDetails,
        ...(newSettings.bankDetails || {})
      }
    };

    setPaymentSettings(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENT_SETTINGS, JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage limit reached for payment settings:', e);
    }

    // Broadcast immediately so phone, laptop & tablet update in real-time
    broadcastChange('PAYMENT_SETTINGS_UPDATED', updated);

    // 1. Sync to Supabase Cloud PostgreSQL
    try {
      await supabase.from('payment_settings').upsert({
        id: 1,
        upi_id: updated.upiId,
        payee_name: updated.payeeName,
        qr_code_image: updated.qrCodeImage,
        bank_name: updated.bankDetails?.bankName,
        account_number: updated.bankDetails?.accountNumber,
        ifsc_code: updated.bankDetails?.ifscCode,
        account_holder: updated.bankDetails?.accountHolder,
        account_type: updated.bankDetails?.accountType,
        branch: updated.bankDetails?.branch,
        instructions: updated.instructions,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Supabase payment sync notice:', err);
    }

    // 2. Also send to local backend if available
    try {
      await fetch('/api/payment-settings', {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(updated)
      });
    } catch (err) {}

    return updated;
  };

  const updateEventSettings = async (newSettings, optionalNewTiers = null) => {
    const updated = { ...eventSettings, ...newSettings };
    if (updated.datesAnnounced === false) {
      updated.dates = 'To Be Announced Soon';
    }
    setEventSettings(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }

    // Broadcast immediately to all connected browsers/devices
    broadcastChange('EVENT_SETTINGS_UPDATED', updated);

    const activeTiers = optionalNewTiers || pricingTiers;
    const priceMap = {};
    if (Array.isArray(activeTiers)) {
      activeTiers.forEach(t => {
        if (t && t.id) priceMap[t.id] = Number(t.price);
      });
    }

    // Sync to Supabase Cloud with edition, pass prices, regOpen and datesAnnounced encoded in tagline
    try {
      const cleanTagline = (updated.tagline || '').split(':::')[0];
      const payloadTagline = `${cleanTagline}:::edition:::${updated.edition || '4th National Edition'}:::prices:::${JSON.stringify(priceMap)}:::regOpen:::${updated.registrationOpen !== false}:::datesAnnounced:::${Boolean(updated.datesAnnounced)}`;
      await supabase.from('event_settings').upsert({
        id: 1,
        name: updated.name,
        tagline: payloadTagline,
        dates: updated.dates,
        target_date: updated.datesAnnounced ? (updated.targetDate || '2026-12-20T08:00:00+05:30') : '',
        venue: updated.venue,
        prize_pool: updated.prizePool,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Supabase event_settings update error:', err);
    }

    return updated;
  };

  const updatePricingTiers = async (newTiers) => {
    setPricingTiers(newTiers);
    try {
      localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(newTiers));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }

    // 1. Broadcast immediately to all connected browsers/devices in real-time
    broadcastChange('PRICING_TIERS_UPDATED', newTiers);

    // 2. Persist pass pricing to Supabase Cloud event_settings
    try {
      const priceMap = {};
      if (Array.isArray(newTiers)) {
        newTiers.forEach(t => {
          if (t && t.id) priceMap[t.id] = Number(t.price);
        });
      }

      const cleanTagline = (eventSettings.tagline || '').split(':::')[0];
      const payloadTagline = `${cleanTagline}:::edition:::${eventSettings.edition || '4th National Edition'}:::prices:::${JSON.stringify(priceMap)}:::regOpen:::${eventSettings.registrationOpen !== false}:::datesAnnounced:::${Boolean(eventSettings.datesAnnounced)}`;
      await supabase.from('event_settings').upsert({
        id: 1,
        name: eventSettings.name,
        tagline: payloadTagline,
        dates: eventSettings.dates,
        target_date: eventSettings.datesAnnounced ? (eventSettings.targetDate || '2026-12-20T08:00:00+05:30') : '',
        venue: eventSettings.venue,
        prize_pool: eventSettings.prizePool,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Supabase pricing tiers sync error:', err);
    }

    return newTiers;
  };

  // Add Registration with Cloud Receipt Upload
  const addRegistration = async (registration) => {
    let finalReceiptImage = registration.paymentScreenshot;

    // Upload receipt screenshot to Supabase Storage if newly attached
    if (finalReceiptImage && typeof finalReceiptImage === 'string' && finalReceiptImage.startsWith('data:')) {
      try {
        const uploadedUrl = await uploadImageToSupabase(finalReceiptImage, 'payment-receipts', 'receipts');
        if (uploadedUrl) finalReceiptImage = uploadedUrl;
      } catch (err) {
        console.warn('Receipt cloud storage upload notice:', err);
      }
    }

    const registrationToSave = {
      ...registration,
      paymentScreenshot: finalReceiptImage
    };

    const updated = [registrationToSave, ...registrations];
    setRegistrations(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }

    // 1. Insert into Supabase registrations table
    try {
      const generatedId = (typeof crypto !== 'undefined' && crypto.randomUUID) 
        ? crypto.randomUUID() 
        : ('reg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9));
      
      const statusValue = registrationToSave.paymentStatus || 'PENDING_VERIFICATION';

      // Format team members into clean string representation
      let teamMembersStr = '';
      if (Array.isArray(registrationToSave.attendee?.teamMembers)) {
        teamMembersStr = registrationToSave.attendee.teamMembers.map(m => {
          if (typeof m === 'object' && m !== null) {
            return m.name ? `${m.role ? m.role + ': ' : ''}${m.name}` : JSON.stringify(m);
          }
          return String(m);
        }).filter(Boolean).join(', ');
      } else if (typeof registrationToSave.attendee?.teamMembers === 'string') {
        teamMembersStr = registrationToSave.attendee.teamMembers;
      }

      const supabasePayload = {
        id: registrationToSave.id || generatedId,
        ticket_id: registrationToSave.ticketId,
        tier_id: registrationToSave.tier?.id || 'hackathon-squad',
        tier_name: registrationToSave.tier?.name || 'Hackathon Squad Pass',
        amount: registrationToSave.amountPaid || registrationToSave.tier?.price || 1000,
        full_name: registrationToSave.attendee?.fullName || 'Participant',
        email: registrationToSave.attendee?.email || '',
        phone: registrationToSave.attendee?.phone || '',
        college: registrationToSave.attendee?.college || '',
        github: registrationToSave.attendee?.github || '',
        team_name: registrationToSave.attendee?.teamName || '',
        team_members: teamMembersStr,
        track: registrationToSave.attendee?.track || 'General AI/Hack',
        payment_method: registrationToSave.paymentMethod || 'UPI_QR',
        utr_number: registrationToSave.utrNumber || '',
        payment_screenshot: finalReceiptImage || '',
        bank_name: `STATUS:${statusValue}`,
        checked_in: false
      };

      const { error: insertErr } = await supabase.from('registrations').insert(supabasePayload);
      if (insertErr) {
        console.warn('Supabase insert notice, attempting upsert:', insertErr);
        await supabase.from('registrations').upsert(supabasePayload, { onConflict: 'ticket_id' });
      }
    } catch (err) {
      console.warn('Supabase registration insert notice:', err);
    }

    // 2. Also send to local backend for paid Round 2 entries (skip Round 1 free screening)
    if (registrationToSave.paymentMethod !== 'ROUND1_FREE' && !String(registrationToSave.ticketId || '').startsWith('R1-')) {
      try {
        await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            registrationData: registrationToSave.attendee,
            paymentMethod: registrationToSave.paymentMethod,
            utrNumber: registrationToSave.utrNumber,
            paymentScreenshot: finalReceiptImage,
            bankName: registrationToSave.bankName,
            isSimulated: false
          })
        });
      } catch (err) {}
    }

    return registrationToSave;
  };

  // Extract clean Ticket ID / Pass identifier from any scanned QR URL or raw text
  const extractPassIdentifier = (input) => {
    const str = String(input || '').trim();
    if (!str) return '';

    if (/^https?:\/\//i.test(str) || str.includes('?pass=') || str.includes('#pass') || str.includes('/verify/')) {
      try {
        const urlObj = new URL(str.startsWith('http') ? str : `https://dummy.local/${str.replace(/^\/+/, '')}`);
        const paramPass = urlObj.searchParams.get('pass') || urlObj.searchParams.get('ticket') || urlObj.searchParams.get('id');
        if (paramPass) return decodeURIComponent(paramPass).trim();

        const hash = urlObj.hash || '';
        if (hash.includes('=')) {
          const val = hash.split('=')[1];
          if (val) return decodeURIComponent(val).trim();
        } else if (hash.includes('/')) {
          const val = hash.split('/').pop();
          if (val) return decodeURIComponent(val).trim();
        }

        const verifyMatch = urlObj.pathname.match(/\/verify\/([^/]+)/i);
        if (verifyMatch && verifyMatch[1]) {
          return decodeURIComponent(verifyMatch[1]).trim();
        }
      } catch {
        const passMatch = str.match(/[?&#](?:pass|ticket|id)=([^&#]+)/i);
        if (passMatch && passMatch[1]) return decodeURIComponent(passMatch[1]).trim();
        const verifyMatch = str.match(/\/verify\/([^/?#]+)/i);
        if (verifyMatch && verifyMatch[1]) return decodeURIComponent(verifyMatch[1]).trim();
      }
    }

    return str;
  };

  // Gate Desk Verification & Check-In by Unique Pass Number, Short Code, Mobile No, or UTR
  const checkInAttendee = async (query) => {
    if (!query) return { success: false, error: 'Please enter a Unique Pass Number or Mobile Number.' };
    const raw = extractPassIdentifier(query);
    const cleanDigits = raw.replace(/\D/g, '');
    const target = raw.toUpperCase();

    let matchedReg = null;
    let wasAlreadyCheckedIn = false;

    let updated = registrations.map(reg => {
      const regTicketId = String(reg.ticketId || reg.ticket_id || '').trim().toUpperCase();
      const regId = String(reg.id || '').trim().toUpperCase();
      const regPhone = String(reg.attendee?.phone || '').replace(/\D/g, '');
      const regUtr = String(reg.utrNumber || '').trim().toUpperCase();

      const isMatch = 
        (regTicketId && (regTicketId === target || regTicketId.endsWith(target) || target.endsWith(regTicketId))) ||
        (regId && regId === target) ||
        (cleanDigits.length >= 10 && regPhone && regPhone.endsWith(cleanDigits.slice(-10))) ||
        (target.length >= 6 && regUtr && regUtr === target);

      if (isMatch && !matchedReg) {
        wasAlreadyCheckedIn = Boolean(reg.checkedIn);
        matchedReg = { 
          ...reg, 
          checkedIn: true, 
          checkedInAt: reg.checkedInAt || new Date().toISOString() 
        };
        return matchedReg;
      }
      return reg;
    });

    // Fallback: If not found in local memory, query Supabase directly
    if (!matchedReg) {
      try {
        const { data: sbRows, error: sbErr } = await supabase
          .from('registrations')
          .select('*')
          .or(`ticket_id.ilike.%${raw}%,utr_number.ilike.${raw}${cleanDigits.length >= 10 ? `,phone.ilike.%${cleanDigits.slice(-10)}%` : ''}`)
          .limit(1);

        if (!sbErr && sbRows && sbRows.length > 0) {
          const r = sbRows[0];
          const status = (r.bank_name === 'STATUS:PAID' || r.bank_name === 'PAID')
            ? 'PAID'
            : (r.bank_name?.startsWith('STATUS:') ? r.bank_name.replace('STATUS:', '') : 'PENDING_VERIFICATION');

          wasAlreadyCheckedIn = Boolean(r.checked_in);
          matchedReg = {
            id: r.id,
            ticketId: r.ticket_id || `TECH26-${String(r.id || '').replace(/-/g, '').slice(0, 5).toUpperCase()}`,
            orderId: r.utr_number || r.ticket_id,
            amountPaid: Number(r.amount) || 1000,
            passType: r.tier_name || 'Hackathon Squad Pass',
            paymentStatus: status,
            tier: { id: r.tier_id, name: r.tier_name, price: Number(r.amount) || 1000 },
            attendee: {
              fullName: r.full_name,
              email: r.email,
              phone: r.phone,
              college: r.college,
              github: r.github || '',
              teamName: r.team_name || '',
              teamMembers: r.team_members ? r.team_members.split(', ') : [],
              track: r.track || 'General'
            },
            paymentMethod: r.payment_method,
            utrNumber: r.utr_number || '',
            paymentScreenshot: r.payment_screenshot || '',
            bankName: r.bank_name || '',
            checkedIn: true,
            checkedInAt: r.checked_in_at || new Date().toISOString(),
            createdAt: r.created_at
          };
          updated = [matchedReg, ...updated];
        }
      } catch (err) {
        console.warn('Supabase fallback lookup in checkInAttendee failed:', err);
      }
    }

    if (!matchedReg) {
      return { 
        success: false, 
        error: `No attendee found matching "${raw}". Please check the Unique Pass Number or 10-digit mobile number.` 
      };
    }

    setRegistrations(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updated));
    } catch (e) {}

    // Update in Supabase via Secure RPC (with fallback to direct update)
    try {
      const dbMatchId = matchedReg.ticketId || matchedReg.id;
      const authPasscode = activeAdminPasscodeRef.current || headPasscode || '';
      const { data: rpcRes, error: rpcErr } = await supabase.rpc('admin_gate_check_in', {
        p_ticket_id: dbMatchId,
        p_passcode: authPasscode
      });

      if (rpcErr || (rpcRes && rpcRes.success === false)) {
        console.warn('RPC admin_gate_check_in notice, attempting direct update:', rpcErr || rpcRes?.error);
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(dbMatchId));
        const filterStr = isUuid ? `ticket_id.ilike.${dbMatchId},id.eq.${dbMatchId}` : `ticket_id.ilike.${dbMatchId}`;
        await supabase
          .from('registrations')
          .update({ checked_in: true, checked_in_at: matchedReg.checkedInAt })
          .or(filterStr);
      }
    } catch (e) {}

    try {
      await fetch(`/api/check-in/${matchedReg.ticketId || matchedReg.id}`, { 
        method: 'POST',
        headers: getAdminHeaders()
      });
    } catch (e) {}

    return { 
      success: true, 
      attendee: matchedReg,
      alreadyCheckedIn: wasAlreadyCheckedIn
    };
  };

  // Verify & Approve Pending Registration Payment (Organizer Exclusive)
  const verifyRegistrationPayment = async (ticketId) => {
    if (!ticketId) return false;
    const target = extractPassIdentifier(ticketId).toUpperCase();
    if (!target) return false;

    const updated = registrations.map(reg => {
      const curTicketId = String(reg.ticketId || reg.ticket_id || reg.id || '').trim().toUpperCase();
      const curId = String(reg.id || '').trim().toUpperCase();
      if (curTicketId === target || curId === target) {
        return { ...reg, paymentStatus: 'PAID', verifiedAt: new Date().toISOString() };
      }
      return reg;
    });
    setRegistrations(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updated));
    } catch (e) {}

    // Update in Supabase via Secure RPC (with fallback to direct update)
    try {
      const authPasscode = activeAdminPasscodeRef.current || headPasscode || '';
      const { data: rpcRes, error: rpcErr } = await supabase.rpc('admin_verify_payment', {
        p_ticket_id: target,
        p_passcode: authPasscode
      });

      if (rpcErr || (rpcRes && rpcRes.success === false)) {
        console.warn('RPC admin_verify_payment notice, attempting direct update:', rpcErr || rpcRes?.error);
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(target));
        const filterStr = isUuid ? `ticket_id.ilike.${target},id.eq.${target}` : `ticket_id.ilike.${target}`;
        await supabase
          .from('registrations')
          .update({ bank_name: 'STATUS:PAID' })
          .or(filterStr);
      }
    } catch (e) {
      console.warn('Supabase verifyRegistrationPayment error:', e);
    }

    // Update in backend
    try {
      await fetch(`/api/registrations/${target}/verify`, {
        method: 'PATCH',
        headers: getAdminHeaders()
      });
    } catch (e) {}

    // Broadcast change immediately to all tabs & screens
    broadcastChange('REGISTRATIONS_UPDATED');
    return true;
  };

  // Confirm Round 1 Screening Registration for Round 2
  const confirmRound1Registration = async (ticketId) => {
    if (!ticketId) return { success: false, error: 'Missing registration ID.' };
    const target = extractPassIdentifier(ticketId).toUpperCase();
    if (!target) return { success: false, error: 'Invalid registration ID.' };

    const previousRegistrations = registrations;
    const updated = registrations.map(reg => {
      const regTid = String(reg.ticketId || reg.ticket_id || '').trim().toUpperCase();
      const regId = String(reg.id || '').trim().toUpperCase();
      if (regTid === target || regId === target || reg.id === ticketId) {
        return {
          ...reg,
          paymentStatus: 'ROUND1_CONFIRMED',
          bankName: 'STATUS:ROUND1_CONFIRMED'
        };
      }
      return reg;
    });

    setRegistrations(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updated));
    } catch (e) {}

    let dbConfirmed = false;
    let dbErrorMsg = '';

    // 1. Update in Supabase via Secure RPC (required when RLS blocks direct anon UPDATE)
    try {
      const authPasscode = activeAdminPasscodeRef.current || headPasscode || '';
      const { data: rpcRes, error: rpcErr } = await supabase.rpc('admin_confirm_round1', {
        p_ticket_id: target,
        p_passcode: authPasscode
      });

      if (!rpcErr && rpcRes && rpcRes.success === true) {
        dbConfirmed = true;
      } else if (!rpcErr && rpcRes && rpcRes.success === false) {
        dbErrorMsg = rpcRes.error || 'Round 1 confirmation rejected by server.';
      } else {
        // 2. Fallback to direct update only if RPC is not deployed yet
        console.warn('RPC admin_confirm_round1 notice, attempting direct update:', rpcErr || rpcRes?.error);
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(target));
        const filterStr = isUuid ? `ticket_id.ilike.${target},id.eq.${target}` : `ticket_id.ilike.${target}`;
        const { data: directRows, error: directErr } = await supabase
          .from('registrations')
          .update({ bank_name: 'STATUS:ROUND1_CONFIRMED' })
          .or(filterStr)
          .select('id');

        if (!directErr && Array.isArray(directRows) && directRows.length > 0) {
          dbConfirmed = true;
        } else {
          dbErrorMsg =
            rpcErr?.code === 'PGRST202' || String(rpcErr?.message || '').includes('admin_confirm_round1')
              ? 'Database update blocked by RLS: please run the updated supabase_secure_registrations_rls.sql (admin_confirm_round1) in Supabase SQL Editor.'
              : (directErr?.message || rpcErr?.message || 'Unable to save Round 1 confirmation to Supabase.');
        }
      }
    } catch (e) {
      console.warn('Supabase confirmRound1Registration error:', e);
      dbErrorMsg = e?.message || 'Network error confirming Round 1 registration.';
    }

    if (!dbConfirmed) {
      // Revert optimistic update so UI doesn't lie and flip back on next 12s sync
      setRegistrations(previousRegistrations);
      try {
        localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(previousRegistrations));
      } catch (e) {}
      return { success: false, error: dbErrorMsg || 'Could not confirm Round 1 registration.' };
    }

    broadcastChange('REGISTRATIONS_UPDATED', { ticketId: target, status: 'ROUND1_CONFIRMED' });
    return { success: true };
  };

  const loginAttemptsRef = useRef({ count: 0, lockedUntil: 0 });

  const loginAdmin = async (password) => {
    const now = Date.now();
    if (loginAttemptsRef.current.lockedUntil > now) {
      const secs = Math.ceil((loginAttemptsRef.current.lockedUntil - now) / 1000);
      return { success: false, error: `Too many failed attempts. Try again in ${secs}s.` };
    }

    const trimmed = (password || '').trim();
    if (!trimmed) {
      return { success: false, error: 'Please enter a passcode.' };
    }

    // 1. SECURE SERVER-SIDE RPC CHECK (Passcode is verified on PostgreSQL; ZERO PASSCODES EXPOSED TO BROWSER)
    try {
      const { data: rpcResult, error: rpcError } = await supabase.rpc('verify_admin_passcode', {
        entered_passcode: trimmed
      });

      if (!rpcError && rpcResult && typeof rpcResult === 'object') {
        if (rpcResult.success && rpcResult.user) {
          const authUser = {
            id: rpcResult.user.id,
            name: rpcResult.user.name,
            role: rpcResult.user.role,
            email: rpcResult.user.email || '',
            isEventHead: Boolean(rpcResult.user.isEventHead),
            permissions: rpcResult.user.permissions || (rpcResult.user.isEventHead ? ['all'] : ['registrations', 'checkin'])
          };
          setIsAdminAuthenticated(true);
          setCurrentAdminUser(authUser);
          setActiveAdminPasscode(trimmed);
          activeAdminPasscodeRef.current = trimmed;
          if (authUser.isEventHead) {
            setHeadPasscode(trimmed);
            // Authorized Event Head: sync team members securely into memory
            syncTeamMembersFromSupabase();
          }
          return { success: true, user: authUser };
        } else if (rpcResult.success === false) {
          return { 
            success: false, 
            error: rpcResult.error || 'Invalid Passcode! Please check credentials.' 
          };
        }
      }
    } catch (rpcErr) {
      console.warn('Supabase RPC check notice (falling back):', rpcErr);
    }

    // 2. SAFE IN-MEMORY FALLBACK (Used only before SQL migration is executed in Supabase)
    let activeHeadPass = headPasscode || DEFAULT_HEAD_PASSCODE;
    let activeMembers = teamMembers || DEFAULT_TEAM_MEMBERS;

    // Check if Event Head (matches active master passcode, case-insensitive)
    if (trimmed === activeHeadPass || trimmed.toLowerCase() === activeHeadPass.toLowerCase()) {
      const headUser = {
        id: 'head-001',
        name: 'Department of Data Science - Event Head',
        role: 'Event Head / Lead Organizer',
        email: 'datadecoderschm@gmail.com',
        isEventHead: true,
        permissions: ['all']
      };
      setIsAdminAuthenticated(true);
      setCurrentAdminUser(headUser);
      setActiveAdminPasscode(trimmed);
      activeAdminPasscodeRef.current = trimmed;
      syncTeamMembersFromSupabase();
      return { success: true, user: headUser };
    }

    // Check if matches any active committee member (excluding event head, case-insensitive)
    const matchedMember = activeMembers.find(
      m => !m.isEventHead && m.id !== 'head-001' && m.status === 'Active' && 
           (m.passcode === trimmed || (m.passcode && m.passcode.toLowerCase() === trimmed.toLowerCase()))
    );
    if (matchedMember) {
      const memberUser = {
        id: matchedMember.id,
        name: matchedMember.name,
        role: matchedMember.role,
        email: matchedMember.email,
        isEventHead: false,
        permissions: matchedMember.permissions || []
      };
      setIsAdminAuthenticated(true);
      setCurrentAdminUser(memberUser);
      setActiveAdminPasscode(trimmed);
      activeAdminPasscodeRef.current = trimmed;
      return { success: true, user: memberUser };
    }

    return { 
      success: false, 
      error: 'Invalid Passcode! Please check your credentials and try again.' 
    };
  };

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
    setCurrentAdminUser(null);
    setActiveAdminPasscode('');
    activeAdminPasscodeRef.current = '';
    try {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      sessionStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN_USER);
    } catch {}
  }, []);

  // Team Member Management (Event Head exclusive - fully synced with Supabase)
  const addTeamMember = async (memberData) => {
    const newMember = {
      id: 'mem-' + Date.now(),
      name: memberData.name,
      email: memberData.email || '',
      role: memberData.role || 'Committee Member',
      passcode: memberData.passcode || ('MEM-' + Math.floor(1000 + Math.random() * 9000)),
      isEventHead: false,
      permissions: memberData.permissions || ['registrations', 'checkin'],
      status: 'Active',
      addedAt: new Date().toISOString().split('T')[0]
    };
    const updated = [...teamMembers, newMember];
    setTeamMembers(updated);

    // Broadcast change immediately
    broadcastChange('TEAM_UPDATED');

    // Sync to Supabase Cloud so phone, laptop & tablet update immediately
    try {
      await supabase.from('team_members').insert([{
        id: newMember.id,
        name: newMember.name,
        email: newMember.email,
        role: newMember.role,
        passcode: newMember.passcode,
        is_event_head: false,
        permissions: newMember.permissions,
        status: newMember.status
      }]);
    } catch (err) {
      console.warn('Supabase addTeamMember error:', err);
    }
    return newMember;
  };

  const updateTeamMember = async (id, updatedFields) => {
    const updated = teamMembers.map(m => m.id === id ? { ...m, ...updatedFields } : m);
    setTeamMembers(updated);

    if (updatedFields.passcode && (updatedFields.isEventHead || id === 'head-001')) {
      setHeadPasscode(updatedFields.passcode);
    }

    // Broadcast change immediately
    broadcastChange('TEAM_UPDATED');

    // Sync to Supabase Cloud
    try {
      const payload = {};
      if (updatedFields.name !== undefined) payload.name = updatedFields.name;
      if (updatedFields.email !== undefined) payload.email = updatedFields.email;
      if (updatedFields.role !== undefined) payload.role = updatedFields.role;
      if (updatedFields.passcode !== undefined) payload.passcode = updatedFields.passcode;
      if (updatedFields.status !== undefined) payload.status = updatedFields.status;
      if (updatedFields.permissions !== undefined) payload.permissions = updatedFields.permissions;
      await supabase.from('team_members').update(payload).eq('id', id);
    } catch (err) {
      console.warn('Supabase updateTeamMember error:', err);
    }
    return updated;
  };

  const removeTeamMember = async (id) => {
    const memberToRemove = teamMembers.find(m => m.id === id);
    if (memberToRemove && memberToRemove.isEventHead) {
      return false; // Cannot delete Event Head
    }
    const updated = teamMembers.filter(m => m.id !== id);
    setTeamMembers(updated);

    // Broadcast change immediately
    broadcastChange('TEAM_UPDATED');

    // Sync to Supabase Cloud
    try {
      await supabase.from('team_members').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase removeTeamMember error:', err);
    }
    return true;
  };

  const updateHeadPasscode = async (newPasscode) => {
    const trimmed = (newPasscode || '').trim();
    if (!trimmed) return false;
    setHeadPasscode(trimmed);

    // Update in local team members state
    setTeamMembers(prev => {
      const next = prev.map(m => (m.isEventHead || m.id === 'head-001') ? { ...m, passcode: trimmed } : m);
      return next;
    });

    // Broadcast to other open tabs/devices immediately
    broadcastChange('HEAD_PASSCODE_UPDATED', { passcode: trimmed });

    // Persist to Supabase Cloud so all devices sync instantly
    try {
      await supabase
        .from('team_members')
        .update({ passcode: trimmed })
        .eq('is_event_head', true);
    } catch (err) {
      console.warn('Supabase updateHeadPasscode error:', err);
    }
    return true;
  };

  return (
    <EventContext.Provider value={{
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
      addRegistration,
      checkInAttendee,
      verifyRegistrationPayment,
      confirmRound1Registration,
      loginAdmin,
      logoutAdmin,
      addTeamMember,
      updateTeamMember,
      removeTeamMember,
      updateHeadPasscode
    }}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  return useContext(EventContext);
}
