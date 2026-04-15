import { useState, useCallback, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const HTTP_UNAUTHORIZED = 401;

export function useResponses(onUnauthorized) {
  const [responses, setResponses] = useState([]);
  const [stats, setStats] = useState({ total_responses: 0, departments: [], total_departments: 0 });
  const [loading, setLoading] = useState(true);
  const onUnauthorizedRef = useRef(onUnauthorized);
  onUnauthorizedRef.current = onUnauthorized;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resData, statsData] = await Promise.all([
        axios.get(`${API}/admin/responses`, { withCredentials: true }),
        axios.get(`${API}/admin/stats`, { withCredentials: true }),
      ]);
      setResponses(resData.data.responses || []);
      setStats(statsData.data);
    } catch (e) {
      if (e.response?.status === HTTP_UNAUTHORIZED) {
        toast.error("Sesión expirada.");
        onUnauthorizedRef.current?.();
        return;
      }
      toast.error("Error al cargar datos.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleExport = useCallback(async (format) => {
    try {
      const res = await fetch(`${API}/admin/export/${format}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "csv" ? "respuestas_encuesta.csv" : "respuestas_encuesta.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success(`Archivo ${format.toUpperCase()} descargado.`);
    } catch {
      toast.error("Error al exportar.");
    }
  }, []);

  return { responses, stats, loading, fetchData, handleExport };
}
