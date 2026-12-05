import { useState, useEffect } from "react";
import { 
  Search, 
  ShieldCheck, 
  ShieldOff, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  X,
  AlertTriangle,
  User,
  UserX,
  Edit2,
  Calendar,
  Clock,
  Mail,
  Info
} from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return isNaN(d.getTime())
    ? "-"
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDateTime = (dateString) => {
  if (!dateString) return null;
  const d = new Date(dateString);
  return isNaN(d.getTime())
    ? null
    : `${d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}, ${d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
};

const capitalize = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export default function PresidentRoleManagement({ chapterId = null }) {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("active"); // "active" | "suspended" | "all"
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: '' }
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [blockConfirm, setBlockConfirm] = useState(null);
  const [editingMember, setEditingMember] = useState(null);
  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editModalError, setEditModalError] = useState(null);

  // Fetch Members
  const fetchMembers = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/chapter/membership/getallmemberships?chapter_id=${chapterId}`, {
        credentials: "include"
      });
      const data = await res.json();
      
      const formattedData = Array.isArray(data)
        ? data.map(item => ({
            id: item._id, // Membership ID
            userId: item.user?._id,
            name: item.user?.username || "Unknown",
            email: item.user?.email || "",
            role: item.role ? capitalize(item.role) : "Member",
            isPresident: /president/i.test(item.role || ""),
            isSuspended: item.membership_status === false || item.membership_status === 0,
            avatar: item.user?.avatar,
            dateJoined: item.join_date || item.createdAt,
            lastSignedIn: item.user?.last_signed_in
          }))
        : [];
        
      setMembers(formattedData);
    } catch {
      setMessage({ type: "error", text: "Could not fetch members. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterId]);

  // Selection Logic
  const handleSelect = (id) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === filteredMembers.length) {
      setSelected([]);
    } else {
      setSelected(filteredMembers.map(m => m.id));
    }
  };

  const initiateChangeUsername = (member, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setEditingMember({
      id: member.id,
      userId: member.userId,
      currentName: member.name || "",
      currentEmail: member.email || ""
    });
    setEditUsername(member.name || "");
    setEditEmail(member.email || "");
    setEditModalError(null);
  };

  const closeEditMemberModal = () => {
    if (saving) return;
    setEditingMember(null);
    setEditModalError(null);
  };

  const handleSaveMemberDetails = async (e) => {
    e.preventDefault();
    if (!editingMember || saving) return;

    if (!editingMember.userId) {
      setEditModalError("Member user account ID is missing. Please refresh the list.");
      return;
    }

    const trimmedUsername = editUsername.trim();
    const trimmedEmail = editEmail.trim();
    const normalizedEmail = trimmedEmail.toLowerCase();
    const currentEmailNormalized = (editingMember.currentEmail || "").trim().toLowerCase();

    const usernameChanged = trimmedUsername !== editingMember.currentName;
    const emailChanged = normalizedEmail !== currentEmailNormalized;

    if (!usernameChanged && !emailChanged) {
      return;
    }

    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      setEditModalError("Username must be between 3 and 50 characters.");
      return;
    }

    if (normalizedEmail.length > 100 || !EMAIL_REGEX.test(normalizedEmail)) {
      setEditModalError("Please enter a valid email address.");
      return;
    }

    setSaving(true);
    setEditModalError(null);
    setMessage(null);

    let savedName = editingMember.currentName;
    let savedEmail = editingMember.currentEmail;
    let didUpdateName = false;
    let didUpdateEmail = false;
    let emailSent = null;

    try {
      if (usernameChanged) {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/admin/change-username`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: editingMember.userId, new_username: trimmedUsername }),
          credentials: "include"
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setEditModalError(data?.error || data?.message || "Failed to update username.");
          return;
        }

        savedName = data?.user?.username || trimmedUsername;
        didUpdateName = true;

        setMembers(prev => prev.map(m =>
          m.userId === editingMember.userId ? { ...m, name: savedName } : m
        ));
        setEditingMember(prev => (prev ? { ...prev, currentName: savedName } : prev));
        setEditUsername(savedName);
      }

      if (emailChanged) {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/admin/change-email`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: editingMember.userId, new_email: normalizedEmail }),
          credentials: "include"
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const errText = data?.error || data?.message || "Failed to update email address.";
          setEditModalError(
            didUpdateName
              ? `Username updated to "${savedName}", but email update failed: ${errText}`
              : errText
          );
          return;
        }

        savedEmail = data?.user?.email || normalizedEmail;
        emailSent = data?.emailSent;
        didUpdateEmail = true;

        setMembers(prev => prev.map(m =>
          m.userId === editingMember.userId ? { ...m, email: savedEmail } : m
        ));
      }

      setEditingMember(null);
      setEditModalError(null);

      if (didUpdateName && didUpdateEmail) {
        setMessage({
          type: "success",
          text: emailSent === false
            ? `Updated details for ${savedName}, though the Set/Reset Password email could not be sent.`
            : `Updated details for ${savedName}. A Set/Reset Password email has been sent to ${savedEmail}.`
        });
      } else if (didUpdateEmail) {
        setMessage({
          type: "success",
          text: emailSent === false
            ? `Email updated to ${savedEmail}, though the Set/Reset Password email could not be sent.`
            : `Email updated to ${savedEmail}. A Set/Reset Password email has been sent.`
        });
      } else if (didUpdateName) {
        setMessage({ type: "success", text: "Username updated successfully." });
      }
    } catch (err) {
      const errText = err?.message || "Failed to update member details. Please try again.";
      setEditModalError(
        didUpdateName
          ? `Username updated to "${savedName}", but email update failed: ${errText}`
          : errText
      );
    } finally {
      setSaving(false);
    }
  };

  // Bulk Role Update Logic
  const handleUpdateRole = async (newRole) => {
    setSaving(true);
    setMessage(null);
    const isPromoting = newRole.toLowerCase() === "president";
    
      

  // Filter members that actually need updating
    const membersToUpdate = members.filter(m => 
      selected.includes(m.id) && 
      (isPromoting ? !m.isPresident : m.role !== "Member")
    );

    if (membersToUpdate.length === 0) {
      setSaving(false);
      setSelected([]);
      setMessage({ type: "success", text: "No changes needed for selected members." });
      return;
    }

    try {
      await Promise.all(
        membersToUpdate.map(async (member) => {
          const res = await fetch(
            `${import.meta.env.VITE_BACKEND_SERVER}/chapter/membership/updatemembershipbyid/${member.id}`,
            {
              method: "PUT",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ role: newRole })
            }
          );
          if (!res.ok) throw new Error(`Failed to update ${member.name}`);
        })
      );

      // Optimistic Local Update
      setMembers(prev => prev.map(m => {
        if (membersToUpdate.find(u => u.id === m.id)) {
          return {
            ...m,
            role: capitalize(newRole),
            isPresident: isPromoting
          };
        }
        return m;
      }));

      setMessage({ 
        type: "success", 
        text: `Successfully ${isPromoting ? "promoted" : "demoted"} ${membersToUpdate.length} member(s).` 
      });
      setSelected([]);

    } catch {
      setMessage({ type: "error", text: "Failed to update some roles. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  // Delete Logic
  const initiateDelete = () => {
    if (selected.length === 0) return;
    const name = selected.length === 1 
      ? members.find(m => m.id === selected[0])?.name 
      : `${selected.length} members`;
      
    setDeleteConfirm({ count: selected.length, name });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setSaving(true);
    setMessage(null);
    
    try {
      await Promise.all(
        selected.map(async (id) => {
          const res = await fetch(
            `${import.meta.env.VITE_BACKEND_SERVER}/admin/user?userId=${id}`,
            {
              method: "DELETE",
              credentials: "include"
            }
          );
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData?.error || errData?.message || "Failed to delete member");
          }
        })
      );

      setMembers(prev => prev.filter(m => !selected.includes(m.id)));
      setMessage({ type: "success", text: "Member(s) deleted successfully." });
      setSelected([]);
    } catch (err) {
      setMessage({ type: "error", text: err?.message || "Failed to delete member(s). Please try again." });
    } finally {
      setSaving(false);
      setDeleteConfirm(null);
    }
  };

  // Filter

  const initiateBlock = () => {
    if (selected.length === 0) return;
    const name = selected.length === 1 
      ? members.find(m => m.id === selected[0])?.name 
      : `${selected.length} members`;
      
    const firstSelected = members.find(m => m.id === selected[0]);
    const isCurrentlySuspended = firstSelected?.isSuspended;

    setBlockConfirm({ count: selected.length, name, block: !isCurrentlySuspended });
  };

  const confirmBlock = async () => {
    if (!blockConfirm) return;
    setSaving(true);
    setMessage(null);
    
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/admin/blockuser`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userIds: selected, block: blockConfirm.block }),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to block/unblock members");

      fetchMembers();
      setMessage({ type: "success", text: `Member(s) ${blockConfirm.block ? 'suspended' : 'reactivated'} successfully.` });
      setSelected([]);
    } catch {
      setMessage({ type: "error", text: "Failed to update member status. Please try again." });
    } finally {
      setSaving(false);
      setBlockConfirm(null);
    }
  };

  const activeMembersCount = members.filter(m => !m.isSuspended).length;
  const suspendedMembersCount = members.filter(m => m.isSuspended).length;

  const filteredMembers = members.filter(m => {
    if (statusFilter === "active" && m.isSuspended) return false;
    if (statusFilter === "suspended" && !m.isSuspended) return false;
    return (
      m.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      m.email.toLowerCase().includes(search.trim().toLowerCase()) ||
      m.role.toLowerCase().includes(search.trim().toLowerCase())
    );
  });

  const editTrimmedUsername = editUsername.trim();
  const editNormalizedEmail = editEmail.trim().toLowerCase();
  const hasMemberDetailChanges = Boolean(
    editingMember &&
    (editTrimmedUsername !== editingMember.currentName ||
      editNormalizedEmail !== (editingMember.currentEmail || "").trim().toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-6 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 relative">
      
      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full">
                <AlertTriangle size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Confirm Deletion</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                  Are you sure you want to permanently delete{" "}
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{deleteConfirm.name}</span>?
                  {" "}This action cannot be undone.
                </p>
              </div>
              <div className="w-full text-left p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-200 space-y-1.5 leading-relaxed">
                <p className="font-semibold">
                  Permanent deletion turns past Referrals, TYFTB, and M2M slips for this member into &quot;Unknown&quot;.
                </p>
                <p className="text-red-700 dark:text-red-300">
                  Recommendation: Use <span className="font-semibold">Edit</span> to fix a member&apos;s name or email, or use{" "}
                  <span className="font-semibold">Suspend</span> to revoke login access while keeping all slip history intact.
                </p>
              </div>
              <div className="flex gap-3 w-full mt-1">
                <button 
                  type="button"
                  disabled={saving}
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  disabled={saving}
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium shadow-sm shadow-red-200 dark:shadow-none transition-colors disabled:opacity-50"
                >
                  {saving ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Block Confirmation Modal */}
      {blockConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-sm w-full animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full">
                <UserX size={32} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Confirm {blockConfirm.block ? 'Suspension' : 'Reactivation'}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Are you sure you want to {blockConfirm.block ? 'suspend' : 'reactivate'} <span className="font-semibold text-gray-900 dark:text-gray-200">{blockConfirm.name}</span>? 
                </p>
              </div>
              <div className="flex gap-3 w-full mt-2">
                <button 
                  type="button"
                  disabled={saving}
                  onClick={() => setBlockConfirm(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  disabled={saving}
                  onClick={confirmBlock}
                  className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50"
                >
                  {blockConfirm.block ? 'Suspend' : 'Reactivate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Details Modal */}
      {editingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={closeEditMemberModal}
        >
          <div
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-md w-full animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <form noValidate onSubmit={handleSaveMemberDetails} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Edit Member Details</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Update portal and login credentials for {editingMember.currentName || "this member"}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeEditMemberModal}
                  disabled={saving}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <Info size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Updating name or email updates both portal and login credentials while keeping all past slips, member ID, and badges intact. Changing the email address sends a Set/Reset Password email to the new address.
                </span>
              </div>

              {editModalError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span className="break-words">{editModalError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="edit-member-username"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Username
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="edit-member-username"
                    type="text"
                    value={editUsername}
                    onChange={(e) => {
                      setEditUsername(e.target.value);
                      if (editModalError) setEditModalError(null);
                    }}
                    maxLength={50}
                    disabled={saving}
                    placeholder="Enter username (3-50 characters)"
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors outline-none text-sm"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  3 to 50 characters
                </p>
              </div>

              <div>
                <label
                  htmlFor="edit-member-email"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id="edit-member-email"
                    type="email"
                    value={editEmail}
                    onChange={(e) => {
                      setEditEmail(e.target.value);
                      if (editModalError) setEditModalError(null);
                    }}
                    maxLength={100}
                    disabled={saving}
                    placeholder="member@example.com"
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors outline-none text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 w-full mt-2">
                <button 
                  type="button"
                  onClick={closeEditMemberModal}
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={saving || !hasMemberDetailChanges}
                  className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg font-medium shadow-sm transition-colors"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <ShieldCheck className="text-emerald-500 shrink-0" />
            <span>Chapter Leadership</span>
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage roles, assign President, and remove members.
          </p>
        </div>
        <button
          onClick={fetchMembers}
          disabled={loading || saving}
          className="self-start md:self-auto p-2 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
          title="Refresh List"
        >
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`p-4 rounded-xl flex items-start sm:items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
          message.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800' 
            : 'bg-red-50 text-red-800 border border-red-100 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={20} className="shrink-0 mt-0.5 sm:mt-0" /> : <AlertCircle size={20} className="shrink-0 mt-0.5 sm:mt-0" />}
          <span className="text-sm font-medium break-words flex-1">{message.text}</span>
          <button onClick={() => setMessage(null)} className="hover:opacity-75 p-1 shrink-0">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Controls & Toolbar */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center sticky top-0 z-20 bg-white dark:bg-gray-900 py-2">
        {/* Search & Active/Suspended Filter Tabs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto flex-1">
          <div className="relative w-full lg:w-72 group">
            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none text-sm"
            />
            <Search className="absolute left-3.5 top-3 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
          </div>

          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "active"
                  ? "bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Active ({activeMembersCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("suspended")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "suspended"
                  ? "bg-white dark:bg-gray-700 text-orange-600 dark:text-orange-400 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Suspended ({suspendedMembersCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "all"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              All ({members.length})
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={`flex flex-wrap sm:flex-nowrap gap-2 transition-all duration-300 ${selected.length > 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
          <button
            onClick={() => handleUpdateRole('president')}
            disabled={saving}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium shadow-sm transition-all active:scale-95 disabled:opacity-50 text-xs sm:text-sm whitespace-nowrap"
          >
            <ShieldCheck size={16} />
            <span className="hidden sm:inline">Make President</span>
            <span className="sm:hidden">Promote</span>
          </button>
          
          <button
            onClick={() => handleUpdateRole('Member')}
            disabled={saving}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 dark:hover:bg-amber-900/20 dark:hover:text-amber-400 dark:hover:border-amber-800 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 text-xs sm:text-sm whitespace-nowrap"
          >
            <ShieldOff size={16} />
            <span className="hidden sm:inline">Revoke Role</span>
            <span className="sm:hidden">Revoke</span>
          </button>

          <button
            onClick={initiateBlock}
            disabled={saving}
            className="flex-none flex items-center justify-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-orange-600 dark:text-orange-400 hover:bg-orange-50 hover:border-orange-200 dark:hover:bg-orange-900/20 dark:hover:border-orange-800 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 text-xs sm:text-sm"
            title="Suspend / Reactivate User"
          >
            <UserX size={16} />
          </button>
          <button
            onClick={initiateDelete}
            disabled={saving}
            className="flex-none flex items-center justify-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-red-600 dark:text-red-400 hover:bg-red-50 hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:border-red-800 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 text-xs sm:text-sm"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm flex flex-col h-[60vh] sm:h-[500px]">
        <div className="overflow-y-auto flex-1 bg-white dark:bg-gray-900">
          
          {/* --- DESKTOP VIEW (Table) --- */}
          <table className="w-full text-left border-collapse hidden md:table">
            <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800 shadow-sm">
              <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 font-semibold">
                <th className="p-4 w-12 text-center bg-gray-50 dark:bg-gray-800">
                  <input
                    type="checkbox"
                    checked={filteredMembers.length > 0 && selected.length === filteredMembers.length}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                    disabled={loading}
                  />
                </th>
                <th className="p-4 bg-gray-50 dark:bg-gray-800">Member</th>
                <th className="p-4 bg-gray-50 dark:bg-gray-800">Current Role</th>
                <th className="p-4 bg-gray-50 dark:bg-gray-800 whitespace-nowrap">Date Joined</th>
                <th className="p-4 bg-gray-50 dark:bg-gray-800 whitespace-nowrap">Last Signed In</th>
                <th className="p-4 text-center bg-gray-50 dark:bg-gray-800">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-3">
                      <RefreshCw className="animate-spin text-emerald-500" size={24} />
                      <span className="text-sm font-medium">Loading data...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-gray-500">
                    <p className="text-sm">No members found.</p>
                  </td>
                </tr>
              ) : (
                filteredMembers.map(member => (
                  <tr 
                    key={member.id} 
                    className={`group transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                      selected.includes(member.id) ? 'bg-emerald-50/30 dark:bg-emerald-900/10' : ''
                    }`}
                  >
                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={selected.includes(member.id)}
                        onChange={() => handleSelect(member.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                        disabled={saving}
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                          member.isSuspended ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' : member.isPresident ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[150px] lg:max-w-xs">{member.name}</p>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  initiateChangeUsername(member, e);
                                }}
                                className="relative z-10 text-gray-400 hover:text-emerald-500 transition-colors p-1 cursor-pointer"
                                title="Edit Member Details"
                                aria-label={`Edit details for ${member.name}`}
                              >
                                <Edit2 size={14} />
                              </button>
                            </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[150px] lg:max-w-xs">{member.email}</p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={12} className="text-gray-400 shrink-0" />
                              Joined: {formatDate(member.dateJoined)}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} className="text-gray-400 shrink-0" />
                              Last Login: {member.lastSignedIn ? formatDateTime(member.lastSignedIn) : <span className="text-rose-500 dark:text-rose-400 italic font-medium">Never</span>}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        member.isPresident
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {member.dateJoined ? (
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                          {formatDate(member.dateJoined)}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 italic">-</span>
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {member.lastSignedIn ? (
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                          {formatDateTime(member.lastSignedIn)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
                          Never
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {member.isSuspended && (
                        <div className="flex justify-center mb-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300">
                            Suspended
                          </span>
                        </div>
                      )}
                      {member.isPresident && (
                        <div className="flex justify-center">
                          <ShieldCheck className="text-emerald-500 drop-shadow-sm" size={20} />
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* --- MOBILE VIEW (List Cards) --- */}
          <div className="md:hidden">
            {/* Mobile Select All Header */}
            <div className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3">
              <input
                type="checkbox"
                checked={filteredMembers.length > 0 && selected.length === filteredMembers.length}
                onChange={handleSelectAll}
                className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                disabled={loading}
              />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {selected.length > 0 ? `${selected.length} Selected` : 'Select All'}
              </span>
            </div>

            {loading ? (
              <div className="p-12 flex flex-col items-center justify-center text-gray-500 gap-3">
                <RefreshCw className="animate-spin text-emerald-500" size={24} />
                <span className="text-sm">Loading members...</span>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="p-12 text-center text-gray-500 text-sm">
                No members found matching your search.
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredMembers.map(member => (
                  <div 
                    key={member.id} 
                    className={`p-4 flex gap-3 transition-colors active:bg-gray-50 dark:active:bg-gray-800 ${
                      selected.includes(member.id) ? 'bg-emerald-50/30 dark:bg-emerald-900/10' : ''
                    }`}
                    onClick={(e) => {
                       // Allow clicking anywhere on card to select, unless clicking a button or checkbox
                       if (e.target.type !== 'checkbox' && !e.target.closest('button')) {
                         handleSelect(member.id);
                       }
                    }}
                  >
                    <div className="pt-1 shrink-0">
                      <input
                        type="checkbox"
                        checked={selected.includes(member.id)}
                        onChange={() => handleSelect(member.id)}
                        className="w-5 h-5 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                        disabled={saving}
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                            member.isSuspended ? 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' : member.isPresident ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900 dark:text-gray-100 text-sm truncate">{member.name}</p>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  initiateChangeUsername(member, e);
                                }}
                                className="relative z-10 text-gray-400 hover:text-emerald-500 transition-colors p-1 cursor-pointer"
                                title="Edit Member Details"
                                aria-label={`Edit details for ${member.name}`}
                              >
                                <Edit2 size={14} />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{member.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {member.isSuspended && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300">
                              Suspended
                            </span>
                          )}
                          {member.isPresident && (
                            <ShieldCheck className="text-emerald-500 shrink-0" size={18} />
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pl-12">
                         <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wide ${
                          member.isPresident
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {member.role}
                        </span>
                      </div>
                      <div className="pl-12 pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} className="text-gray-400 shrink-0" />
                          Joined: <strong className="text-gray-700 dark:text-gray-300 font-medium">{formatDate(member.dateJoined)}</strong>
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} className="text-gray-400 shrink-0" />
                          Last signed in: <strong className={member.lastSignedIn ? "text-gray-700 dark:text-gray-300 font-medium" : "text-rose-600 dark:text-rose-400 italic font-medium"}>
                            {member.lastSignedIn ? formatDateTime(member.lastSignedIn) : "Never"}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Footer / Count */}
        <div className="bg-gray-50 dark:bg-gray-800/50 px-4 sm:px-6 py-3 border-t border-gray-200 dark:border-gray-700 flex flex-wrap justify-between items-center gap-3 text-xs text-gray-500 dark:text-gray-400 font-medium shrink-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-bold text-gray-900 dark:text-gray-100">
              Total Members: <span className="text-emerald-600 dark:text-emerald-400">{activeMembersCount}</span>
            </span>
            {suspendedMembersCount > 0 && (
              <>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900/40 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                  {suspendedMembersCount} Suspended Member{suspendedMembersCount !== 1 ? 's' : ''}
                </span>
              </>
            )}
          </div>
          <div>
            {selected.length > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{selected.length} selected</span>
            ) : 'Select to edit'}
          </div>
        </div>
      </div>
    </div>
  );
}
