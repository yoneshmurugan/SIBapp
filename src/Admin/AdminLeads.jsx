import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Phone,
  Mail,
  Building,
  Clock,
  Search,
  X,
  Trash2,
  Send,
  Plus,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquare,
} from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_BACKEND_SERVER || '';

const STATUS_META = {
  new: {
    label: 'New',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  },
  read: {
    label: 'Read',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  called: {
    label: 'Called',
    badgeClass:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  },
  replied: {
    label: 'Replied',
    badgeClass:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800',
  },
  converted: {
    label: 'Converted',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  },
  archived: {
    label: 'Archived',
    badgeClass:
      'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
  },
};

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'called', label: 'Called' },
  { key: 'replied', label: 'Replied' },
  { key: 'converted', label: 'Converted' },
  { key: 'archived', label: 'Archived' },
];

const SELECTABLE_STATUSES = ['new', 'called', 'replied', 'converted', 'archived'];

const validateEmail = (emailStr) => {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(emailStr.trim());
};

const validatePhone = (phoneStr) => {
  const clean = phoneStr.replace(/[\s\-()]/g, '');
  const indianRegex = /^(?:\+?91|0)?[6-9]\d{9}$/;
  const intlRegex = /^\+?[1-9]\d{9,14}$/;
  return indianRegex.test(clean) || intlRegex.test(clean);
};

const sanitizePhoneForTel = (rawPhone) => {
  if (!rawPhone) return '';
  const trimmed = String(rawPhone).trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (hasPlus) return `+${digits}`;
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  return digits;
};

const formatISTDateTime = (isoDate) => {
  if (!isoDate) return 'Date unavailable';
  try {
    return (
      new Date(isoDate).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }) + ' IST'
    );
  } catch {
    return String(isoDate);
  }
};

const computeCountsFromList = (list) => {
  const counts = {
    all: list.length,
    new: 0,
    read: 0,
    called: 0,
    replied: 0,
    converted: 0,
    archived: 0,
  };
  list.forEach((item) => {
    const st = item?.status || 'new';
    if (Object.prototype.hasOwnProperty.call(counts, st)) {
      counts[st] += 1;
    }
  });
  return counts;
};

export default function AdminLeads() {
  const navigate = useNavigate();

  // Inquiries state
  const [inquiries, setInquiries] = useState([]);
  const [serverCounts, setServerCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mobile collapsible form state (always expanded on desktop lg+)
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Add / Log New Lead form state (exact 5 fields from Contact.jsx)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    business: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitStatus, setSubmitStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [submitFeedback, setSubmitFeedback] = useState('');

  // Row-level mutations
  const [updatingId, setUpdatingId] = useState(null);
  const [actionBanner, setActionBanner] = useState(null); // { type: 'success' | 'error', text: string }
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);

  const showActionBanner = useCallback((type, text) => {
    setActionBanner({ type, text });
  }, []);

  useEffect(() => {
    if (!actionBanner) return undefined;
    const timer = setTimeout(() => setActionBanner(null), 4000);
    return () => clearTimeout(timer);
  }, [actionBanner]);

  const fetchInquiries = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setRefreshing(true);
    }
    setFetchError('');
    try {
      const response = await fetch(`${BACKEND_URL}/admin/inquiries`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to load contact inquiries.');
      }
      const list = Array.isArray(data.inquiries)
        ? data.inquiries
        : Array.isArray(data)
        ? data
        : [];
      setInquiries(list);
      setServerCounts(data.counts && typeof data.counts === 'object' ? data.counts : null);
    } catch (err) {
      if (!silent) {
        setFetchError(err.message || 'Unable to load contact inquiries.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const derivedCounts = useMemo(() => computeCountsFromList(inquiries), [inquiries]);

  const getTabCount = (key) => {
    if (key === 'all') {
      return serverCounts?.all ?? serverCounts?.total ?? derivedCounts.all;
    }
    return serverCounts?.[key] ?? derivedCounts[key] ?? 0;
  };

  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inquiries.filter((lead) => {
      const leadStatus = lead.status || 'new';
      if (statusFilter !== 'all' && leadStatus !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        (lead.name || '').toLowerCase().includes(query) ||
        (lead.business || '').toLowerCase().includes(query) ||
        (lead.phone || '').toLowerCase().includes(query) ||
        (lead.email || '').toLowerCase().includes(query) ||
        (lead.message || '').toLowerCase().includes(query)
      );
    });
  }, [inquiries, searchQuery, statusFilter]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;

    if (name === 'phone') {
      finalValue = value.replace(/[^0-9+\s\-()]/g, '');
    }

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitStatus === 'error' || submitStatus === 'success') {
      setSubmitStatus('idle');
      setSubmitFeedback('');
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Please enter full name.';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Please enter email address.';
    } else if (!validateEmail(formData.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Please enter phone number.';
    } else if (!validatePhone(formData.phone)) {
      errors.phone = 'Please enter a valid 10-digit mobile number.';
    }

    if (!formData.message.trim()) {
      errors.message = 'Please enter a message.';
    } else if (formData.message.trim().length < 5) {
      errors.message = 'Message must be at least 5 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitStatus('error');
      setSubmitFeedback(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setSubmitStatus('loading');
    setSubmitFeedback('');

    const submittedEmail = formData.email.trim();

    try {
      const response = await fetch(`${BACKEND_URL}/public/contact-us`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: submittedEmail,
          phone: formData.phone.trim(),
          business: formData.business.trim(),
          message: formData.message.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setSubmitStatus('success');
        const autoReplyDelivered = Boolean(
          data.autoReplySent ?? data.inquiry?.autoReplySent
        );
        setSubmitFeedback(
          autoReplyDelivered
            ? `Lead logged and instant auto-reply email sent to ${submittedEmail}.`
            : `Lead logged for ${submittedEmail}.`
        );
        setFormData({
          name: '',
          email: '',
          phone: '',
          business: '',
          message: '',
        });

        if (data.inquiry && data.inquiry._id) {
          setInquiries((prev) => [
            data.inquiry,
            ...prev.filter((item) => item._id !== data.inquiry._id),
          ]);
          setServerCounts(null);
        }
        fetchInquiries({ silent: true });
      } else {
        setSubmitStatus('error');
        setSubmitFeedback(data.error || data.message || 'Failed to log lead. Please try again.');
      }
    } catch {
      setSubmitStatus('error');
      setSubmitFeedback('Network error. Please check your connection and try again.');
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    const previous = inquiries;
    setUpdatingId(id);
    setInquiries((prev) =>
      prev.map((lead) => (lead._id === id ? { ...lead, status: nextStatus } : lead))
    );
    setServerCounts(null);

    try {
      const response = await fetch(`${BACKEND_URL}/admin/inquiries/${id}/status`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to update lead status.');
      }

      if (data.inquiry && data.inquiry._id) {
        setInquiries((prev) =>
          prev.map((lead) => (lead._id === id ? data.inquiry : lead))
        );
      }
      showActionBanner('success', `Lead status updated to ${STATUS_META[nextStatus]?.label || nextStatus}.`);
      fetchInquiries({ silent: true });
    } catch (err) {
      setInquiries(previous);
      showActionBanner('error', err.message || 'Could not update lead status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmDeleteLead = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${BACKEND_URL}/admin/inquiries/${deleteTarget.id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to delete lead.');
      }

      setInquiries((prev) => prev.filter((lead) => lead._id !== deleteTarget.id));
      setServerCounts(null);
      showActionBanner('success', `Deleted inquiry from ${deleteTarget.name}.`);
      setDeleteTarget(null);
      fetchInquiries({ silent: true });
    } catch (err) {
      showActionBanner('error', err.message || 'Failed to delete inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-colors cursor-pointer shrink-0"
              aria-label="Back to Admin Portal"
              title="Back to Admin Portal"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-gray-900 dark:text-white truncate">
                Contact Leads &amp; Inquiries
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchInquiries()}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 transition-colors disabled:opacity-60 cursor-pointer shrink-0"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Global Action Feedback Banner */}
        {actionBanner && (
          <div
            className={`mb-5 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
              actionBanner.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-200'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionBanner.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
              <span>{actionBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Add / Log New Lead Form */}
          <section className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-22">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
              {/* Mobile Collapsible Header */}
              <button
                type="button"
                onClick={() => setIsFormOpen((prev) => !prev)}
                className="w-full lg:hidden flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors cursor-pointer"
                aria-expanded={isFormOpen}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                    <Plus size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 dark:text-white">
                      Add / Log New Lead
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Sends instant auto-reply email to the lead
                    </p>
                  </div>
                </div>
                <span className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700">
                  {isFormOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </span>
              </button>

              {/* Desktop Header */}
              <div className="hidden lg:flex items-center gap-3 px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                  <Plus size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Add / Log New Lead
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Submitting automatically triggers the instant auto-reply email.
                  </p>
                </div>
              </div>

              {/* Form Body */}
              <div
                className={`${
                  isFormOpen ? 'block' : 'hidden'
                } lg:block p-5 sm:p-6 border-t border-gray-100 dark:border-gray-700 lg:border-t-0`}
              >
                {submitStatus === 'success' && submitFeedback && (
                  <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-sm">
                    <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
                    <span>{submitFeedback}</span>
                  </div>
                )}

                {submitStatus === 'error' && submitFeedback && (
                  <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-sm">
                    <AlertCircle size={17} className="shrink-0 mt-0.5" />
                    <span>{submitFeedback}</span>
                  </div>
                )}

                <form onSubmit={handleCreateLead} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
                    >
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="lead-name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.name
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
                    >
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="lead-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.email
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
                    >
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="lead-phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter 10-digit mobile number"
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.phone
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-business"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
                    >
                      Business Name (Optional)
                    </label>
                    <input
                      id="lead-business"
                      name="business"
                      type="text"
                      value={formData.business}
                      onChange={handleInputChange}
                      placeholder="Enter business name"
                      className="w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-message"
                      className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5"
                    >
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="lead-message"
                      name="message"
                      rows={4}
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Write inquiry message here..."
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-colors resize-y min-h-[100px] ${
                        fieldErrors.message
                          ? 'border-red-500 focus:ring-red-500/20'
                          : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-emerald-500/20'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitStatus === 'loading'}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitStatus === 'loading' ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Submitting Lead...</span>
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        <span>Submit Lead &amp; Send Auto-Reply</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Lead Details List */}
          <section className="lg:col-span-7 xl:col-span-8 space-y-4">
            {/* Search & Status Filter Controls */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, business, phone, email, or message..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-base sm:text-sm bg-gray-50 dark:bg-gray-900/70 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {FILTER_TABS.map((tab) => {
                  const active = statusFilter === tab.key;
                  const count = getTabCount(tab.key);
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 dark:bg-gray-900/60 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-700'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                          active
                            ? 'bg-white/20 text-white dark:bg-gray-900/15 dark:text-gray-900'
                            : 'bg-gray-200/80 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Loading / Error / Empty / Lead Cards */}
            {loading ? (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-12 flex flex-col items-center justify-center gap-3">
                <Loader2 size={28} className="animate-spin text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Loading contact inquiries...
                </p>
              </div>
            ) : fetchError ? (
              <div className="bg-white dark:bg-gray-800 border border-red-200 dark:border-red-800 rounded-2xl p-8 text-center space-y-3">
                <AlertCircle size={28} className="mx-auto text-red-500" />
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">{fetchError}</p>
                <button
                  type="button"
                  onClick={() => fetchInquiries()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <RefreshCw size={15} />
                  <span>Try Again</span>
                </button>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-12 text-center space-y-2">
                <MessageSquare size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
                <h3 className="text-base font-bold text-gray-800 dark:text-white">
                  {inquiries.length === 0 ? 'No inquiries yet' : 'No matching leads found'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {inquiries.length === 0
                    ? 'New inquiries from the website or this form will appear here.'
                    : 'Try clearing your search text or selecting another status filter.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInquiries.map((lead) => {
                  const statusKey = lead.status || 'new';
                  const statusInfo = STATUS_META[statusKey] || STATUS_META.new;
                  const telHref = sanitizePhoneForTel(lead.phone);
                  const isUpdating = updatingId === lead._id;

                  return (
                    <article
                      key={lead._id}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                    >
                      {/* Top Row: Name, Business, Badges */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white break-words">
                            {lead.name || 'Unnamed Lead'}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-300">
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <Building size={14} className="text-gray-400 shrink-0" />
                              <span className="truncate">
                                {lead.business && lead.business.trim()
                                  ? lead.business
                                  : 'Business not provided'}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                              <Clock size={13} className="shrink-0" />
                              <span>{formatISTDateTime(lead.createdAt)}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {lead.autoReplySent ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800">
                              <CheckCircle2 size={12} />
                              <span>Auto-Reply Sent</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200 dark:bg-gray-700/60 dark:text-gray-400 dark:border-gray-600">
                              <Mail size={12} />
                              <span>No Auto-Reply</span>
                            </span>
                          )}

                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                        </div>
                      </div>

                      {/* Contact Details Row */}
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/70">
                          <Phone size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="font-semibold text-gray-800 dark:text-gray-100 break-all">
                            {lead.phone && lead.phone.trim() ? lead.phone : 'Not provided'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/70 min-w-0">
                          <Mail size={15} className="text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="text-gray-700 dark:text-gray-200 break-all">
                            {lead.email || 'Not provided'}
                          </span>
                        </div>
                      </div>

                      {/* Message Box */}
                      <div className="mt-3 p-3.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/70">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                          Message
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words leading-relaxed">
                          {lead.message}
                        </p>
                      </div>

                      {/* Actions Row: Prominent 1-Click Call + Email + Status Dropdown + Delete */}
                      <div className="mt-4 pt-3.5 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {telHref ? (
                            <a
                              href={`tel:${telHref}`}
                              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-bold shadow-sm transition-colors"
                            >
                              <Phone size={16} />
                              <span>1-Click Call</span>
                            </a>
                          ) : (
                            <span className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm font-semibold cursor-not-allowed">
                              <Phone size={16} />
                              <span>No Phone</span>
                            </span>
                          )}

                          {lead.email && (() => {
                            const safeEmail = String(lead.email).replace(/[\r\n]+/g, '').trim();
                            if (!safeEmail || /[?&]/.test(safeEmail)) return null;
                            return (
                              <a
                                href={`mailto:${encodeURIComponent(safeEmail).replace(/%40/g, '@')}?subject=${encodeURIComponent(
                                  'Re: Your inquiry to Sengunthar In Business'
                                )}`}
                                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-100 text-sm font-semibold transition-colors"
                              >
                                <Mail size={15} />
                                <span>Email</span>
                              </a>
                            );
                          })()}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-2.5">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`status-${lead._id}`}
                              className="text-xs font-semibold text-gray-500 dark:text-gray-400"
                            >
                              Status
                            </label>
                            <select
                              id={`status-${lead._id}`}
                              value={statusKey}
                              disabled={isUpdating}
                              onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl text-sm font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60 cursor-pointer"
                            >
                              {statusKey === 'read' && <option value="read">Read</option>}
                              {SELECTABLE_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                id: lead._id,
                                name: lead.name || 'this lead',
                              })
                            }
                            className="min-h-[40px] p-2.5 rounded-xl text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 border border-transparent hover:border-red-200 dark:hover:border-red-800 transition-colors cursor-pointer"
                            aria-label={`Delete inquiry from ${lead.name || 'lead'}`}
                            title="Delete Inquiry"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-lead-modal-title"
        >
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <h3
              id="delete-lead-modal-title"
              className="text-lg font-bold text-gray-900 dark:text-white mb-2"
            >
              Delete Inquiry
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to permanently delete the inquiry from{' '}
              <span className="font-semibold text-gray-900 dark:text-white">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteLead}
                disabled={deleting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 size={15} className="animate-spin" />}
                <span>{deleting ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
