import { useEffect, useRef, useState } from "react";
import SidebarList from "../SideBar/SidebarList";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "../../utils/classname";

const CLEAR_ON_LOGOUT_KEYS = [
  "header_auth_user",
  "header_user_profile",
  "header_chapter_overview",
  "fcmToken",
  "user_biometric_data",
];

export function HeaderAvatar({
  src = "",
  alt = "User avatar",
  initials = "UA",
  status = "online",
  email = "user@example.com",
  onProfile,
  Name = "Default",
  onSettings,
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logoutUrl = `${import.meta.env.VITE_BACKEND_SERVER}/auth/sessionLogout`;
  const logoutOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  };

  async function onLogout() {
    setLogoutError("");
    try {
      setLoading(true);
      const response = await fetch(logoutUrl, logoutOptions);
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setLogoutError(data?.message || `Logout failed (${response.status})`);
      }
    } catch {
      setLogoutError("Network error while signing out");
    } finally {
      try {
        CLEAR_ON_LOGOUT_KEYS.forEach((key) => localStorage.removeItem(key));
      } catch {
        // Ignore storage access errors
      }
      queryClient.clear();
      setLoading(false);
      setOpen(false);
      navigate("/signin", { replace: true });
    }
  }

  useEffect(() => {
    function onDocClick(e) {
      if (!open) return;
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) setOpen(false);
    }
    function onKey(e) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const statusColor = {
    online: "bg-emerald-500",
    offline: "bg-neutral-400",
    busy: "bg-rose-500",
    away: "bg-amber-500",
    null: "bg-transparent",
  }[status ?? "null"];

  return (
    <div className="relative cursor">
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="User menu"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className="
          group inline-flex items-center gap-2 rounded-full
          p-1.5 hover:bg-yellow-100/10 active:bg-yellow-200
          transition focus:outline-none focus:ring-2 focus:ring-yellow-300
        "
      >
        <span className="relative inline-block h-9 w-9 rounded-full overflow-hidden ring-1 ring-neutral-200 dark:ring-neutral-600">
          {src ? (
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-sm font-medium text-black bg-amber-400 dark:text-white">
              {initials}
            </span>
          )}
          {status && (
            <span
              className={classNames(
                "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-gray-900",
                statusColor
              )}
              aria-hidden="true"
            />
          )}
        </span>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          className="
            absolute right-0 mt-2 w-56
            rounded-lg border border-neutral-200 dark:border-neutral-700
            bg-white dark:bg-gray-800 shadow-lg
            overflow-hidden max-h-[70vh] overflow-y-auto
          "
        >
          <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-700">
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{Name}</p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{email}</p>
          </div>

          <ul className="py-1">
            <SidebarList onClick={() => { setOpen(false); onProfile?.(); }} name={"Profile"} icon={"User"} path="/profile" />
            <SidebarList onClick={() => { setOpen(false); onSettings?.(); }} name={"Settings"} icon={"Settings"} path="/settings" />
          </ul>

          {logoutError && (
            <p className="px-3 pb-1 text-xs text-rose-600">{logoutError}</p>
          )}

          <div className="border-t border-neutral-100 dark:border-neutral-700">
            <button
              role="menuitem"
              onClick={onLogout}
              disabled={loading}
              className={classNames(
                "flex w-full items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-700/20 transition",
                loading && "opacity-50 cursor-not-allowed"
              )}
            >
              {loading ? (
                <svg
                  className="animate-spin h-4 w-4 text-rose-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  ></path>
                </svg>
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>{loading ? "Logging out..." : "Sign out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
