import { AlertTriangle } from "lucide-react";

export default function ErrorComponent({ message = "Something went wrong!", onRetry }) {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-white/90 dark:bg-gray-800/90 z-50 py-10">
      <div className="flex flex-col items-center gap-4 bg-red-100 dark:bg-red-900/40 p-6 rounded-xl shadow-lg border-2 border-red-400">
        <div className="flex flex-row items-center gap-3">
          <AlertTriangle className="text-red-600 dark:text-red-400 w-8 h-8" />
          <span className="font-bold text-red-800 dark:text-red-200 text-lg">{message}</span>
        </div>
        {typeof onRetry === "function" && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
