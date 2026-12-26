import { Navigate, Outlet } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useSession from '../hooks/useSession';
import SessionLoadingScreen from '../Components/SessionLoadingScreen';

export default function AdminRoute() {
  const isValid = useSession();
  const { data: access, loading, error, status, refetch } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/isadmin`,
    {
      method: 'GET',
      credentials: 'include',
      enabled: isValid === true,
    }
  );

  if (isValid === null || loading) {
    return (
      <SessionLoadingScreen
        title="Administration Console"
        subtitle="Verifying Administrative Privileges"
        hint="Authenticating security clearance..."
      />
    );
  }

  if (!isValid) {
    return <Navigate to="/signin" replace />;
  }

  if (error) {
    if (status === 401) return <Navigate to="/signin" replace />;
    if (status === 403) return <Navigate to="/noteligible" replace />;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-950 text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Unable to verify access
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-5 max-w-sm">
          We could not reach the server to verify your administrative permissions. Please check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-gray-950 font-semibold text-sm transition-colors cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return access?.hasaccess === true ? <Outlet /> : <Navigate to="/noteligible" replace />;
}
