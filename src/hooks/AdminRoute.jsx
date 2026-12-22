import { Navigate, Outlet } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import SessionLoadingScreen from "../Components/SessionLoadingScreen";

export default function AdminRoute() {
  const { data: access, loading, error } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/isadmin`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (loading) {
    return (
      <SessionLoadingScreen
        title="Administration Console"
        subtitle="Verifying Administrative Privileges"
        hint="Authenticating security clearance..."
      />
    );
  }

  if (error) {
    return <Navigate to={error.includes("401") ? "/signin" : "/noteligible"} replace />;
  }

  return access?.hasaccess === true ? <Outlet /> : <Navigate to="/noteligible" replace />;
}
