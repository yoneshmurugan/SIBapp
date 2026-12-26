import ActivityBadge from "../../MyActivity/Components/ActivityBadge";

function Meeting({
  header = false,
  content = {},
}) {
  if (header) {
    return (
      <div className="sticky top-0 z-10 flex flex-row items-center justify-between gap-2 border-b border-gray-400 dark:border-gray-700 pt-4 px-4 pb-3 bg-gray-200 dark:bg-gray-800 rounded-t-2xl w-full min-w-[700px] transition-colors duration-300">
        <p className="w-[100px] shrink-0 font-bold text-center text-gray-900 dark:text-gray-100">Date</p>
        <p className="flex-1 min-w-[140px] max-w-[260px] font-bold text-center text-gray-900 dark:text-gray-100">Meeting Name</p>
        <p className="w-[100px] shrink-0 font-bold text-center text-gray-900 dark:text-gray-100">Type</p>
        <p className="flex-1 min-w-[130px] max-w-[220px] font-bold text-center text-gray-900 dark:text-gray-100">Location</p>
        <p className="w-[100px] shrink-0 font-bold text-center text-gray-900 dark:text-gray-100">Status</p>
        <p className="w-[90px] shrink-0 font-bold text-center text-gray-900 dark:text-gray-100">Duration</p>
      </div>
    );
  }

  return (
    <div className="activity-field nth-[odd]:bg-gray-200 dark:nth-[odd]:bg-gray-700 flex flex-row items-center justify-between gap-2 py-2.5 px-4 w-full min-w-[700px] cursor-auto transition-colors duration-300 hover:bg-amber-200/20 dark:hover:bg-amber-200/20 nth-[odd]:hover:bg-amber-200/20 dark:nth-[odd]:hover:bg-amber-200/20">
      <p className="w-[100px] shrink-0 text-center font-semibold text-gray-900 dark:text-gray-100 truncate">
        {content.meetingDate}
      </p>
      <p
        className="flex-1 min-w-[140px] max-w-[260px] text-center font-bold text-gray-900 dark:text-gray-100 truncate"
        title={content.title}
      >
        {content.title}
      </p>
      <p className="w-[100px] shrink-0 text-center font-semibold text-gray-900 dark:text-gray-100 truncate">
        {content.meetingType}
      </p>
      <p
        className="flex-1 min-w-[130px] max-w-[220px] text-center text-gray-900 dark:text-gray-100 truncate"
        title={content.location}
      >
        {content.location}
      </p>
      <div className="w-[100px] shrink-0 flex justify-center">
        <ActivityBadge
          content={content.status === "present" ? "Present" : "Absent"}
          color={content.status === "present" ? "green" : "red"}
        />
      </div>
      <p className="w-[90px] shrink-0 text-center font-semibold text-gray-900 dark:text-gray-100 truncate">
        {content.duration}
      </p>
    </div>
  );
}

export default Meeting;
