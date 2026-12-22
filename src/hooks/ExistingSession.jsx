import { Navigate } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import SessionLoadingScreen from '../Components/SessionLoadingScreen';

export default function ExistingSession() {
  const { data: access, loading, error } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/authenticate`,
    {
      method: 'GET',
      credentials: 'include',
    }
  );

  if (loading) {
    return <SessionLoadingScreen hint="Verifying active session..." />;
  }

  if (error || access?.message !== 'Authenticated') {
    return <Navigate to="/signin" replace />;
  }

  if (access?.isAdmin === true) {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/dashboard" replace />;
}
