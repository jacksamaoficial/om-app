import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function useAdminAuth() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(null); // null=checking, true=ok, false=no

  const checkAuth = useCallback(async () => {
    try {
      await axios.get(`${API}/auth/me`, { withCredentials: true });
      setAuthed(true);
    } catch {
      setAuthed(false);
      navigate("/admin/login");
    }
  }, [navigate]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const logout = useCallback(async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch {
      // ignore
    }
    navigate("/admin/login");
  }, [navigate]);

  return { authed, logout };
}
