import { Navigate, Outlet } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import SessionLoadingScreen from "../Components/SessionLoadingScreen";

export default function PresidentRoute() {
  const { data: access, loading, error } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/caneditevents`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (loading) {
    return (
      <SessionLoadingScreen
        title="President Portal"
        subtitle="Verifying Chapter Presidential Privileges"
        hint="Verifying permissions..."
      />
    );
  }

  if (error) {
    return <Navigate to={error.includes("401") ? "/signin" : "/noteligible"} replace />;
  }

  return access?.hasaccess === true ? <Outlet /> : <Navigate to="/noteligible" replace />;
}
