import { Navigate, Outlet } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import SessionLoadingScreen from "../Components/SessionLoadingScreen";

export default function CoordinatorsRoute() {
  const { data: access, loading, error } = useFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/coordinatoraccess`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (loading) {
    return (
      <SessionLoadingScreen
        title="Leadership Portal"
        subtitle="Verifying Coordinator & Leadership Access"
        hint="Authenticating permissions..."
      />
    );
  }

  if (error) {
    return <Navigate to={error.includes("401") ? "/signin" : "/noteligible"} replace />;
  }

  return access?.hasaccess === true ? <Outlet /> : <Navigate to="/noteligible" replace />;
}
