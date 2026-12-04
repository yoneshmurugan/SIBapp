import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  ShieldCheck,
  RefreshCw,
  Pencil,
  Search,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  RotateCcw,
  UserCheck,
  UserMinus,
} from 'lucide-react';

const CORE_ROLES = ['President', 'VP', 'Secretary', 'Treasurer'];

const ROLE_META = {
  President: {
    label: 'President',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
    avatarClass:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  VP: {
    label: 'VP',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
    avatarClass:
      'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  },
  Secretary: {
    label: 'Secretary',
    badgeClass:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:border-violet-800',
    avatarClass:
      'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  },
  Treasurer: {
    label: 'Treasurer',
    badgeClass:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
    avatarClass:
      'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  },
};

const isSeatAssigned = (name) => {
  if (!name || typeof name !== 'string') return false;
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.toLowerCase() !== 'not assigned';
};

const normalizeSeatValue = (name) => {
  if (!isSeatAssigned(name)) return 'Not Assigned';
  return name.trim();
};

export default function ChapterLeadership({ chapterId, chapterName }) {
  const backendUrl = import.meta.env.VITE_BACKEND_SERVER || '';

  const [seats, setSeats] = useState(() =>
    CORE_ROLES.map((role) => ({ _id: role, role, name: 'Not Assigned' }))
  );
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [membersLoading, setMembersLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [membersError, setMembersError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Modal editor state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draftSeats, setDraftSeats] = useState({});
  const [activePickerRole, setActivePickerRole] = useState(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [activeOnlyFilter, setActiveOnlyFilter] = useState(true);
  const [customNameInput, setCustomNameInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  const loadData = useCallback(
    async ({ signal } = {}) => {
      if (!chapterId) return;

      setLoading(true);
      setMembersLoading(true);
      setErrorMsg(null);
      setMembersError(null);

      const coordPromise = fetch(
        `${backendUrl}/admin/coordinator/getcoordinators?chapter_id=${encodeURIComponent(chapterId)}`,
        {
          method: 'GET',
          credentials: 'include',
          signal,
        }
      ).then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.error || json.message || 'Failed to load leadership team.');
        }
        return Array.isArray(json) ? json : [];
      });

      const membersPromise = fetch(
        `${backendUrl}/chapter/membership/getallmemberships?chapter_id=${encodeURIComponent(chapterId)}`,
        {
          method: 'GET',
          credentials: 'include',
          signal,
        }
      ).then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json.error || json.message || 'Failed to load chapter members.');
        }
        return Array.isArray(json) ? json : [];
      });

      const [coordResult, memberResult] = await Promise.allSettled([
        coordPromise,
        membersPromise,
      ]);

      if (signal?.aborted) return;

      if (coordResult.status === 'fulfilled') {
        const list = coordResult.value;
        const normalized = CORE_ROLES.map((role) => {
          const match = list.find((c) => c.role === role);
          return {
            _id: match?._id || role,
            role,
            name: normalizeSeatValue(match?.name),
          };
        });
        setSeats(normalized);
      } else if (coordResult.reason?.name !== 'AbortError') {
        setErrorMsg(coordResult.reason?.message || 'Unable to load leadership team.');
      }
      setLoading(false);

      if (memberResult.status === 'fulfilled') {
        const normalizedMembers = memberResult.value
          .map((item) => {
            const displayName = (item.display_name || '').trim();
            const username = (item.user?.username || '').trim();
            const assignName = displayName || username;
            if (!assignName) return null;
            const isActive =
              item.membership_status !== false && item.membership_status !== 0;
            return {
              id: item._id,
              userId: item.user?._id || '',
              displayName,
              username,
              assignName,
              email: (item.user?.email || '').trim(),
              membershipRole: (item.role || 'Member').trim(),
              isActive,
            };
          })
          .filter(Boolean)
          .sort((a, b) => {
            if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
            return a.assignName.localeCompare(b.assignName);
          });
        setMembers(normalizedMembers);
        const hasActive = normalizedMembers.some((m) => m.isActive);
        setActiveOnlyFilter(hasActive);
      } else if (memberResult.reason?.name !== 'AbortError') {
        setMembersError(memberResult.reason?.message || 'Unable to load chapter members.');
      }
      setMembersLoading(false);
    },
    [backendUrl, chapterId]
  );

  useEffect(() => {
    setIsModalOpen(false);
    setSuccessMsg(null);
    if (!chapterId) return undefined;

    const controller = new AbortController();
    loadData({ signal: controller.signal });
    return () => controller.abort();
  }, [chapterId, loadData]);

  useEffect(() => {
    if (!successMsg) return undefined;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  const savedSeatMap = useMemo(() => {
    const map = {};
    seats.forEach((seat) => {
      map[seat.role] = normalizeSeatValue(seat.name);
    });
    return map;
  }, [seats]);

  const findMemberForName = useCallback(
    (seatName) => {
      if (!isSeatAssigned(seatName)) return null;
      const target = seatName.trim().toLowerCase();
      return (
        members.find(
          (m) =>
            m.assignName.toLowerCase() === target ||
            (m.displayName && m.displayName.toLowerCase() === target) ||
            (m.username && m.username.toLowerCase() === target)
        ) || null
      );
    },
    [members]
  );

  const openEditorModal = (focusRole = null) => {
    const nextDraft = {};
    CORE_ROLES.forEach((role) => {
      nextDraft[role] = savedSeatMap[role] || 'Not Assigned';
    });
    setDraftSeats(nextDraft);
    setActivePickerRole(focusRole);
    setMemberSearch('');
    setCustomNameInput('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeEditorModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setActivePickerRole(null);
    setMemberSearch('');
    setCustomNameInput('');
    setModalError(null);
  };

  const toggleRolePicker = (role) => {
    setMemberSearch('');
    setCustomNameInput('');
    setActivePickerRole((prev) => (prev === role ? null : role));
  };

  const setDraftRoleValue = (role, value) => {
    setDraftSeats((prev) => ({
      ...prev,
      [role]: normalizeSeatValue(value),
    }));
  };

  const changedRoles = useMemo(() => {
    return CORE_ROLES.filter(
      (role) =>
        normalizeSeatValue(draftSeats[role]) !== normalizeSeatValue(savedSeatMap[role])
    );
  }, [draftSeats, savedSeatMap]);

  const activeCount = useMemo(
    () => members.filter((m) => m.isActive).length,
    [members]
  );
  const inactiveCount = members.length - activeCount;

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((member) => {
      if (activeOnlyFilter && !member.isActive) return false;
      if (!q) return true;
      return (
        member.assignName.toLowerCase().includes(q) ||
        member.displayName.toLowerCase().includes(q) ||
        member.username.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.membershipRole.toLowerCase().includes(q)
      );
    });
  }, [members, memberSearch, activeOnlyFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!chapterId) return;

    if (changedRoles.length === 0) {
      closeEditorModal();
      return;
    }

    setSaving(true);
    setModalError(null);

    try {
      await Promise.all(
        changedRoles.map(async (role) => {
          const nextName = normalizeSeatValue(draftSeats[role]);
          const res = await fetch(
            `${backendUrl}/admin/coordinator/updatecoordinatorsbyrole`,
            {
              method: 'PUT',
              credentials: 'include',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                chapter_id: chapterId,
                role,
                name: nextName,
              }),
            }
          );
          const json = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(
              json.error || json.message || `Failed to update ${role} seat.`
            );
          }
          return json;
        })
      );

      setIsModalOpen(false);
      setActivePickerRole(null);
      setSuccessMsg('Leadership team updated successfully.');
      await loadData();
    } catch (err) {
      setModalError(err.message || 'Unable to save leadership changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-5 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2.5">
            <Users className="text-amber-500 shrink-0" size={24} />
            <span>Leadership Team</span>
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Assign President, VP, Secretary, and Treasurer for{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-200">
              {chapterName ? `${chapterName} Chapter` : 'this chapter'}
            </span>
            . Visible read-only on member dashboards.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading || !chapterId}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:text-gray-400 dark:hover:text-amber-400 dark:hover:bg-amber-900/20 transition-colors disabled:opacity-50 cursor-pointer"
            title="Refresh Leadership Team"
            aria-label="Refresh Leadership Team"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            type="button"
            onClick={() => openEditorModal(null)}
            disabled={loading || !chapterId}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Pencil size={16} />
            <span>Update Leadership Team</span>
          </button>
        </div>
      </div>

      {/* Banners */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3 text-sm font-medium">
          <CheckCircle2 size={18} className="shrink-0" />
          <span className="flex-1">{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 flex items-center gap-3 text-sm font-medium">
          <AlertCircle size={18} className="shrink-0" />
          <span className="flex-1">{errorMsg}</span>
          <button
            type="button"
            onClick={() => loadData()}
            className="px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-900/50 text-xs font-bold hover:bg-red-200 dark:hover:bg-red-800/60 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 Core Role Cards */}
      {loading && !seats.some((s) => isSeatAssigned(s.name)) ? (
        <div className="py-10 flex flex-col items-center justify-center gap-3 text-gray-500 dark:text-gray-400">
          <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
          <p className="text-sm font-medium">Loading chapter leadership...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {seats.map((seat) => {
            const meta = ROLE_META[seat.role] || ROLE_META.President;
            const assigned = isSeatAssigned(seat.name);
            const matchedMember = findMemberForName(seat.name);

            return (
              <button
                key={seat.role}
                type="button"
                disabled={loading || !chapterId}
                onClick={() => openEditorModal(seat.role)}
                className={`text-left p-4 rounded-2xl border transition-all group cursor-pointer flex flex-col justify-between gap-3 ${
                  assigned
                    ? 'bg-gray-50/70 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-md'
                    : 'bg-gray-50/30 dark:bg-gray-800/20 border-dashed border-gray-300 dark:border-gray-700 hover:border-amber-400 dark:hover:border-amber-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>

                  <span className="text-xs font-medium text-gray-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 flex items-center gap-1 transition-colors">
                    <Pencil size={13} />
                    <span>Edit</span>
                  </span>
                </div>

                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base shrink-0 ${
                      assigned
                        ? meta.avatarClass
                        : 'bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                    }`}
                  >
                    {assigned ? (
                      seat.name.charAt(0).toUpperCase()
                    ) : (
                      <UserMinus size={18} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm sm:text-base font-bold truncate ${
                        assigned
                          ? 'text-gray-900 dark:text-white'
                          : 'text-gray-400 dark:text-gray-500 italic'
                      }`}
                    >
                      {assigned ? seat.name : 'Not Assigned'}
                    </p>

                    {matchedMember ? (
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        {matchedMember.username && (
                          <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            @{matchedMember.username}
                          </span>
                        )}
                        {!matchedMember.isActive && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                            Inactive
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">
                        {assigned ? 'Custom assignment' : 'Click to assign member'}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Update Leadership Team Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
          onClick={closeEditorModal}
        >
          <div
            className="w-full sm:max-w-2xl bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab bar */}
            <div className="w-12 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mt-3 sm:hidden shrink-0" />

            {/* Modal Header */}
            <div className="px-5 py-4 sm:px-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                    Update Leadership Team
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {chapterName ? `${chapterName} Chapter` : 'Selected Chapter'} — Choose from chapter members or clear any seat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeEditorModal}
                disabled={saving}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSave} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
                {modalError && (
                  <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center gap-2.5">
                    <AlertCircle size={17} className="shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                {membersError && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>
                      Could not load chapter members directory ({membersError}). You can still assign custom names or clear seats.
                    </span>
                  </div>
                )}

                {CORE_ROLES.map((role) => {
                  const meta = ROLE_META[role];
                  const currentVal = draftSeats[role] || 'Not Assigned';
                  const assigned = isSeatAssigned(currentVal);
                  const isExpanded = activePickerRole === role;
                  const isModified =
                    normalizeSeatValue(currentVal) !==
                    normalizeSeatValue(savedSeatMap[role]);

                  return (
                    <div
                      key={role}
                      className={`rounded-2xl border transition-all ${
                        isExpanded
                          ? 'border-amber-400 dark:border-amber-600 bg-amber-50/30 dark:bg-amber-900/10 shadow-sm'
                          : 'border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/40'
                      }`}
                    >
                      {/* Seat Summary Row */}
                      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border shrink-0 ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-bold truncate ${
                                assigned
                                  ? 'text-gray-900 dark:text-white'
                                  : 'text-gray-400 dark:text-gray-500 italic'
                              }`}
                            >
                              {assigned ? currentVal : 'Not Assigned'}
                            </p>
                            {isModified && (
                              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                Pending update
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {assigned && (
                            <button
                              type="button"
                              onClick={() => setDraftRoleValue(role, 'Not Assigned')}
                              disabled={saving}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-red-300 hover:text-red-600 dark:hover:border-red-700 dark:hover:text-red-400 transition-colors cursor-pointer"
                              title={`Clear ${role}`}
                            >
                              <RotateCcw size={13} />
                              <span>Clear</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => toggleRolePicker(role)}
                            disabled={saving}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                              isExpanded
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-amber-400'
                            }`}
                          >
                            <span>{isExpanded ? 'Close Picker' : 'Select Member'}</span>
                            {isExpanded ? (
                              <ChevronUp size={14} />
                            ) : (
                              <ChevronDown size={14} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Member Picker */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 border-t border-gray-200/80 dark:border-gray-700/80 space-y-3">
                          {/* Search & Active Filter */}
                          <div className="flex flex-col sm:flex-row gap-2">
                            <div className="relative flex-1">
                              <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                              />
                              <input
                                type="text"
                                value={memberSearch}
                                onChange={(e) => setMemberSearch(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') e.preventDefault();
                                }}
                                placeholder="Search chapter members by name, username, or email..."
                                className="w-full pl-9 pr-8 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                                autoFocus
                              />
                              {memberSearch && (
                                <button
                                  type="button"
                                  onClick={() => setMemberSearch('')}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                                  aria-label="Clear member search"
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>

                            {inactiveCount > 0 && (
                              <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl shrink-0 self-start sm:self-auto">
                                <button
                                  type="button"
                                  onClick={() => setActiveOnlyFilter(true)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    activeOnlyFilter
                                      ? 'bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                                      : 'text-gray-600 dark:text-gray-400'
                                  }`}
                                >
                                  Active ({activeCount})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveOnlyFilter(false)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                    !activeOnlyFilter
                                      ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                      : 'text-gray-600 dark:text-gray-400'
                                  }`}
                                >
                                  All ({members.length})
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Not Assigned quick option */}
                          <button
                            type="button"
                            onClick={() => {
                              setDraftRoleValue(role, 'Not Assigned');
                              setActivePickerRole(null);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                              !assigned
                                ? 'bg-gray-200/70 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white'
                                : 'bg-white dark:bg-gray-900 border-dashed border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-red-300 hover:text-red-600'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <UserMinus size={14} />
                              <span>Not Assigned (Clear Seat)</span>
                            </span>
                            {!assigned && <Check size={14} />}
                          </button>

                          {/* Chapter Member List */}
                          <div className="max-h-48 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                            {membersLoading ? (
                              <div className="p-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                                <Loader2 size={16} className="animate-spin text-amber-500" />
                                <span>Loading chapter members...</span>
                              </div>
                            ) : filteredMembers.length === 0 ? (
                              <div className="p-4 text-center text-xs text-gray-500 dark:text-gray-400">
                                {members.length === 0
                                  ? 'No members found in this chapter.'
                                  : 'No matching members found.'}
                              </div>
                            ) : (
                              filteredMembers.map((member) => {
                                const isSelected =
                                  currentVal.trim().toLowerCase() ===
                                    member.assignName.toLowerCase() ||
                                  (member.username &&
                                    currentVal.trim().toLowerCase() ===
                                      member.username.toLowerCase());

                                return (
                                  <button
                                    key={member.id}
                                    type="button"
                                    onClick={() => {
                                      setDraftRoleValue(role, member.assignName);
                                      setActivePickerRole(null);
                                      setMemberSearch('');
                                    }}
                                    className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                      isSelected
                                        ? 'bg-amber-50 dark:bg-amber-900/30'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-800/70'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                          member.isActive
                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                            : 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'
                                        }`}
                                      >
                                        {member.assignName.charAt(0).toUpperCase()}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                            {member.assignName}
                                          </span>
                                          {!member.isActive && (
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                                              Inactive
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                          {[
                                            member.username ? `@${member.username}` : null,
                                            member.membershipRole,
                                            member.email,
                                          ]
                                            .filter(Boolean)
                                            .join(' • ')}
                                        </p>
                                      </div>
                                    </div>

                                    {isSelected && (
                                      <UserCheck
                                        size={16}
                                        className="text-amber-600 dark:text-amber-400 shrink-0"
                                      />
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>

                          {/* Custom Name Option */}
                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="text"
                              value={customNameInput}
                              onChange={(e) => setCustomNameInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (customNameInput.trim()) {
                                    setDraftRoleValue(role, customNameInput);
                                    setCustomNameInput('');
                                    setActivePickerRole(null);
                                  }
                                }
                              }}
                              placeholder={`Or enter custom ${role} name...`}
                              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                            />
                            <button
                              type="button"
                              disabled={!customNameInput.trim()}
                              onClick={() => {
                                setDraftRoleValue(role, customNameInput);
                                setCustomNameInput('');
                                setActivePickerRole(null);
                              }}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-900 text-white dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                            >
                              Use Custom Name
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-4 sm:px-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 rounded-b-2xl">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {changedRoles.length > 0
                    ? `${changedRoles.length} role${changedRoles.length > 1 ? 's' : ''} ready to update`
                    : 'No unsaved changes'}
                </span>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={closeEditorModal}
                    disabled={saving}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 bg-gray-200/70 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || changedRoles.length === 0}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
