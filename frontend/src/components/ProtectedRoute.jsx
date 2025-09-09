// src/components/ProtectedRoute.jsx
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import api from "../api";
import { REFRESH_TOKEN, ACCESS_TOKEN } from "../constants";

export default function ProtectedRoute() {
  const [isAuthorized, setIsAuthorized] = useState(null); // null = loading
  const location = useLocation();

  useEffect(() => {
    auth().catch(() => setIsAuthorized(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshAccessToken = async () => {
    const refresh = localStorage.getItem(REFRESH_TOKEN);
    if (!refresh) {
      setIsAuthorized(false);
      return;
    }
    try {
      const res = await api.post("/api/token/refresh/", { refresh });
      if (res.status === 200 && res.data?.access) {
        localStorage.setItem(ACCESS_TOKEN, res.data.access); // <-- fixed
        api.defaults.headers.common.Authorization = `Bearer ${res.data.access}`;
        setIsAuthorized(true);
      } else {
        setIsAuthorized(false);
      }
    } catch (error) {
      setIsAuthorized(false);
    }
  };

  const auth = async () => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (!token) {
      setIsAuthorized(false);
      return;
    }

    try {
      const { exp } = jwtDecode(token);
      const now = Math.floor(Date.now() / 1000);

      if (!exp || exp < now) {
        await refreshAccessToken();
      } else {
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        setIsAuthorized(true);
      }
    } catch {
      // token malformed
      setIsAuthorized(false);
    }
  };

  if (isAuthorized === null) {
    return <div className="text-center py-5">Loading…</div>;
  }

  return isAuthorized ? (
    <Outlet /> // renders nested protected routes (e.g., "/", and its "*")
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
