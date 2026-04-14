import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  Download,
  FileSpreadsheet,
  LogOut,
  Loader2,
  BarChart3,
  Users,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const OM_LOGO = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/nqurz8ej_OM.svg";

function getAuthHeaders() {
  const token = localStorage.getItem("admin_token");
  return { Authorization: `Bearer ${token}` };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [responses, setResponses] = useState([]);
  const [stats, setStats] = useState({ total_responses: 0, departments: [], total_departments: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resData, statsData] = await Promise.all([
        axios.get(`${API}/admin/responses`, { headers: getAuthHeaders(), withCredentials: true }),
        axios.get(`${API}/admin/stats`, { headers: getAuthHeaders(), withCredentials: true }),
      ]);
      setResponses(resData.data.responses || []);
      setStats(statsData.data);
    } catch (e) {
      if (e.response?.status === 401) {
        toast.error("Sesión expirada.");
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
        navigate("/admin/login");
        return;
      }
      toast.error("Error al cargar datos.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    fetchData();
  }, [navigate, fetchData]);

  const handleExport = async (format) => {
    try {
      const token = localStorage.getItem("admin_token");
      const res = await fetch(`${API}/admin/export/${format}`, {
        headers: { Authorization: `Bearer ${token}` },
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
      toast.success(`Archivo ${format.toUpperCase()} descargado`);
    } catch {
      toast.error("Error al exportar.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    axios.post(`${API}/auth/logout`, {}, { withCredentials: true }).catch(() => {});
    navigate("/admin/login");
  };

  const filtered = responses.filter(
    (r) =>
      r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.answer?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div data-testid="admin-dashboard" className="min-h-screen" style={{ backgroundColor: "#090414" }}>
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4" data-testid="admin-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={OM_LOGO} alt="OM" className="w-8 h-8" />
            <h1 className="text-white font-bold text-lg" style={{ fontFamily: "'Anton', sans-serif", letterSpacing: "0.05em" }}>
              PANEL ADMIN
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              data-testid="refresh-button"
              onClick={fetchData}
              className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5"
              title="Refrescar"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-testid="export-dropdown-trigger"
                  className="bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Exportar
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#160B2B] border-white/10 text-white">
                <DropdownMenuItem
                  data-testid="export-csv-button"
                  onClick={() => handleExport("csv")}
                  className="cursor-pointer hover:bg-white/10 focus:bg-white/10 focus:text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Descargar CSV
                </DropdownMenuItem>
                <DropdownMenuItem
                  data-testid="export-excel-button"
                  onClick={() => handleExport("excel")}
                  className="cursor-pointer hover:bg-white/10 focus:bg-white/10 focus:text-white"
                >
                  <FileSpreadsheet className="w-4 h-4 mr-2" />
                  Descargar Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              data-testid="logout-button"
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-white/5"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-total-responses">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-500/10 rounded-lg p-2">
                <MessageSquare className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-gray-400 text-sm">Total Respuestas</span>
            </div>
            <p className="text-white text-3xl font-bold">{stats.total_responses}</p>
          </div>
          <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-departments">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-fuchsia-500/10 rounded-lg p-2">
                <Users className="w-5 h-5 text-fuchsia-400" />
              </div>
              <span className="text-gray-400 text-sm">Departamentos</span>
            </div>
            <p className="text-white text-3xl font-bold">{stats.total_departments}</p>
          </div>
          <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-chart">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-500/10 rounded-lg p-2">
                <BarChart3 className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-gray-400 text-sm">Preguntas Activas</span>
            </div>
            <p className="text-white text-3xl font-bold">4</p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            data-testid="search-responses"
            type="text"
            placeholder="Buscar por nombre, departamento o respuesta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-96 bg-[#160B2B] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none text-sm transition-all"
          />
        </div>

        {/* Table */}
        <div data-testid="responses-table" className="bg-[#160B2B] border border-white/10 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-40" />
              <p className="text-lg">No hay respuestas aún.</p>
              <p className="text-sm mt-1">Las respuestas aparecerán aquí cuando los empleados respondan.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Nombre</TableHead>
                  <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Depto.</TableHead>
                  <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4 hidden md:table-cell">Pregunta</TableHead>
                  <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Respuesta</TableHead>
                  <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4 hidden lg:table-cell">Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r, i) => (
                  <TableRow key={i} className="border-white/5 hover:bg-white/5">
                    <TableCell className="text-white py-4 px-4 text-sm font-medium">{r.name}</TableCell>
                    <TableCell className="text-gray-300 py-4 px-4 text-sm">
                      <span className="bg-blue-500/10 text-blue-300 px-2 py-1 rounded-md text-xs">{r.department}</span>
                    </TableCell>
                    <TableCell className="text-gray-400 py-4 px-4 text-sm max-w-[200px] truncate hidden md:table-cell">{r.question_text}</TableCell>
                    <TableCell className="text-gray-200 py-4 px-4 text-sm max-w-[300px]">
                      <p className="line-clamp-2">{r.answer}</p>
                    </TableCell>
                    <TableCell className="text-gray-500 py-4 px-4 text-xs whitespace-nowrap hidden lg:table-cell">{formatDate(r.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </main>
    </div>
  );
}