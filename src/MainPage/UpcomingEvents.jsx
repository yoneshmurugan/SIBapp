import { AlertCircle, ArrowRight, Loader2, Calendar, MapPin, Clock, Users } from "lucide-react";
import useFetch from "../hooks/useFetch";
import { useEffect, useState, useMemo } from "react";
import { EventsModal } from "../PresidentPortal/components/EventModal";
import { useNavigate } from "react-router-dom";

// --- Helper: Date Formatter (IST) ---
const formatDate = (dateString) => {
  if (!dateString) return { day: "", month: "", year: "", full: "" };
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return { day: "", month: "", year: "", full: dateString };

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).formatToParts(date);
  const day = Number(parts.find(p => p.type === "day")?.value || 0);
  const year = parts.find(p => p.type === "year")?.value || "";
  const month = (parts.find(p => p.type === "month")?.value || "").toUpperCase();

  const getSuffix = (d) => {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
      case 1:  return "st";
      case 2:  return "nd";
      case 3:  return "rd";
      default: return "th";
    }
  };

  return {
    day,
    suffix: getSuffix(day),
    month,
    year,
    full: `${day}${getSuffix(day)} ${month} ${year}`
  };
};

const SCHEDULE_THEME = {
  blue: {
    glow: "bg-blue-500/5 group-hover:bg-blue-500/10",
    badge: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  },
  amber: {
    glow: "bg-amber-500/5 group-hover:bg-amber-500/10",
    badge: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  },
};

// --- Schedule Card Component ---
const ScheduleCard = ({ type, title, dateStr, time, location, iconColor }) => {
  const dt = formatDate(dateStr);
  const theme = SCHEDULE_THEME[iconColor] || SCHEDULE_THEME.amber;
  return (
    <div className="group relative bg-white dark:bg-gray-800/40 rounded-2xl p-4 border border-gray-100 dark:border-gray-800 hover:border-amber-200 dark:hover:border-amber-900/50 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 cursor-pointer overflow-hidden">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full blur-2xl transition-all ${theme.glow}`} />
      
      <div className="flex items-start gap-4">
        {/* Date Block */}
        <div className="flex flex-col items-center justify-center min-w-[60px] h-[64px] bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-100 dark:border-gray-800 group-hover:bg-amber-50 dark:group-hover:bg-amber-900/20 group-hover:border-amber-100 dark:group-hover:border-amber-800 transition-colors">
          <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tighter">
            {dt.month}
          </span>
          <span className="text-xl font-black text-gray-900 dark:text-white leading-none">
            {dt.day}
          </span>
          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500">
            {dt.year}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${theme.badge}`}>
              {type}
            </span>
          </div>
          <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-snug">
            {title}
          </h4>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
              <Clock className="w-3 h-3 text-amber-500" />
              <span>{time || "TBA"}</span>
            </div>
            {location && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                <MapPin className="w-3 h-3 text-red-400" />
                <span className="line-clamp-1">{location}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Team Member Card ---
const TeamMemberCard = ({ name, role, profile }) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (profile && profile._id && profile.user && profile.user._id) {
      navigate(`/profile/${profile._id}?user=${profile.user._id}`);
    }
  };

  const isAssigned = Boolean(name && name.trim() !== "" && name.trim().toLowerCase() !== "not assigned");
  const displayName = isAssigned ? name : "Not Assigned";

  return (
    <div 
      onClick={profile && isAssigned ? handleClick : undefined}
      className={`flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-gray-800/40 border transition-all group ${
        isAssigned 
          ? "border-gray-100 dark:border-gray-800 cursor-pointer hover:border-amber-200 dark:hover:border-amber-900/30 hover:shadow-lg hover:shadow-amber-500/5" 
          : "border-dashed border-gray-200 dark:border-gray-800 opacity-75"
      }`}
    >
      {profile?.profile_image_url && profile.profile_image_url !== "N/A" && isAssigned ? (
        <img 
          src={profile.profile_image_url} 
          alt={displayName} 
          className="w-14 h-14 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 shadow-sm shrink-0"
        />
      ) : (
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-black text-xl shadow-sm shrink-0">
          {displayName.charAt(0) || "U"}
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <p className="text-[11px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-widest mb-1">
          {role}
        </p>
        <p className={`text-base font-bold truncate transition-colors ${
          isAssigned 
            ? "text-gray-900 dark:text-white group-hover:text-amber-600" 
            : "text-gray-400 dark:text-gray-500 italic"
        }`}>
          {displayName}
        </p>
      </div>
    </div>
  );
};

// --- Main Component ---
function UpcomingEvents() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: eventsData, loading: eventsLoading, error: eventsError } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/getupcomingevents`,
    { method: "GET", credentials: "include" }
  );

  const { data: meetingData, loading: meetingLoading, error: meetingError } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/meeting/getmeetings`,
    { method: "GET", credentials: "include" }
  );

  const {
    data: allEvents,
    loading: allEventsLoading,
  } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/event/getallevents`,
    { method: "GET", credentials: "include" }
  );

  const currentEvent = useMemo(() => 
    (!eventsLoading && !eventsError && Array.isArray(eventsData) && eventsData.length > 0) 
      ? eventsData[0] 
      : null, 
  [eventsData, eventsLoading, eventsError]);

  const currentMeeting = useMemo(() => 
    (!meetingLoading && !meetingError && Array.isArray(meetingData) && meetingData.length > 0)
      ? meetingData[0]
      : null, 
  [meetingData, meetingLoading, meetingError]);

  const { data: allProfiles } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/profile/getallprofiles?sort=Name+A-Z&myChapterOnly=true`,
    { method: "GET", credentials: "include" }
  );

  const [coordinators, setCoordinators] = useState([]);
  const [coordLoading, setCoordLoading] = useState(false);
  const [coordError, setCoordError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const loadCoordinators = async () => {
      setCoordLoading(true);
      setCoordError(null);
      try {
        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_SERVER}/admin/coordinator/getcoordinators`,
          { method: "GET", credentials: "include", signal: controller.signal }
        );
        if (!res.ok) throw new Error("Failed to load coordinators");
        const json = await res.json();
        if (!controller.signal.aborted) {
          setCoordinators(Array.isArray(json) ? json : []);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setCoordError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCoordLoading(false);
        }
      }
    };
    loadCoordinators();
    return () => {
      controller.abort();
    };
  }, []);

  const hasEvent = !!currentEvent;
  const hasMeeting = !!currentMeeting;
  const mainLoading = eventsLoading || meetingLoading;

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-700 pb-10">
      
      {/* ─── Schedule Section ─── */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200/80 dark:border-gray-800 shadow-sm dark:shadow-none transition-all">
        {/* Sub-Header */}
        <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-gray-200/60 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-800/20 dark:to-gray-900 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="p-1.5 sm:p-2 bg-amber-100 dark:bg-amber-900/40 rounded-xl shrink-0">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-500" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-gray-900 dark:text-white tracking-tight truncate">Schedule</h3>
              <p className="text-[9px] sm:text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest truncate">Upcoming Activities</p>
            </div>
          </div>
          
          {!allEventsLoading && allEvents && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all active:scale-95 group shrink-0 whitespace-nowrap"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>

        <div className="p-5">
          {mainLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">Syncing Calendar...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {!hasEvent && !hasMeeting && (
                <div className="col-span-full py-12 flex flex-col items-center justify-center text-center opacity-40">
                  <Calendar className="w-12 h-12 mb-3 text-gray-400" />
                  <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Your schedule is clear</p>
                </div>
              )}

              {hasEvent && (
                <ScheduleCard 
                  type="Special Event"
                  title={currentEvent.companyName}
                  dateStr={currentEvent.date}
                  time={currentEvent.time}
                  location={currentEvent.location || currentEvent.VATnumber}
                  iconColor="blue"
                />
              )}

              {hasMeeting && (
                <ScheduleCard 
                  type="Chapter Meeting"
                  title={currentMeeting.title}
                  dateStr={currentMeeting.meeting_date}
                  time={currentMeeting.meeting_time}
                  location={currentMeeting.location}
                  iconColor="amber"
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* ─── Leadership Team Section ─── */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200/80 dark:border-gray-800 shadow-sm dark:shadow-none transition-all">
        <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-gray-200/60 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-800/20 dark:to-gray-900">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-black text-gray-900 dark:text-white tracking-tight">Leadership</h3>
              <p className="text-[9px] sm:text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">The Core Team</p>
            </div>
          </div>
        </div>

        <div className="p-5">
          {coordLoading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="animate-spin text-amber-500 w-6 h-6" />
            </div>
          ) : coordError ? (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 flex items-center gap-3">
              <AlertCircle className="text-red-500 w-5 h-5" />
              <p className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">{coordError}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {coordinators.map((coord, i) => {
                const nameMatch = coord.name?.trim().toLowerCase();
                const matchedProfile = Array.isArray(allProfiles) ? allProfiles.find((p) => {
                  const pName = p.display_name?.trim().toLowerCase() || "";
                  const pUser = p.user?.username?.trim().toLowerCase() || "";
                  return pName === nameMatch || pUser === nameMatch || (pName && nameMatch && pName.includes(nameMatch));
                }) : null;
                
                return (
                  <TeamMemberCard 
                    key={coord._id ?? i}
                    name={coord.name}
                    role={coord.role}
                    profile={matchedProfile}
                  />
                );
              })}
              
              {coordinators.length === 0 && (
                 <div className="col-span-full py-8 text-center">
                    <Users className="w-10 h-10 mx-auto mb-2 text-gray-200 dark:text-gray-800" />
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No team assigned</p>
                 </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Modals */}
      {allEvents && (
        <EventsModal
          events={allEvents}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default UpcomingEvents;
