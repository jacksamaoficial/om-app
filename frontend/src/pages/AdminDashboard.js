import { useState, useEffect } from "react";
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
import { useAdminAuth } from "../hooks/useAdminAuth";
import { useResponses } from "../hooks/useResponses";

const OM_LOGO = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/nqurz8ej_OM.svg";

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function StatsCards({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-total-responses">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-blue-500/10 rounded-lg p-2"><MessageSquare className="w-5 h-5 text-blue-400" /></div>
          <span className="text-gray-400 text-sm">Total Respuestas</span>
        </div>
        <p className="text-white text-3xl font-bold">{stats.total_responses}</p>
      </div>
      <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-departments">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-fuchsia-500/10 rounded-lg p-2"><Users className="w-5 h-5 text-fuchsia-400" /></div>
          <span className="text-gray-400 text-sm">Disciplinas</span>
        </div>
        <p className="text-white text-3xl font-bold">{stats.total_departments}</p>
      </div>
      <div className="bg-[#160B2B] border border-white/10 rounded-2xl p-5" data-testid="stat-chart">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-green-500/10 rounded-lg p-2"><BarChart3 className="w-5 h-5 text-green-400" /></div>
          <span className="text-gray-400 text-sm">Preguntas Activas</span>
        </div>
        <p className="text-white text-3xl font-bold">4</p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20 text-gray-400">
      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-40" />
      <p className="text-lg">No hay respuestas aún.</p>
      <p className="text-sm mt-1">Las respuestas aparecerán aquí cuando los empleados respondan.</p>
    </div>
  );
}

function ResponsesTable({ responses }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="border-white/10 hover:bg-transparent">
          <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Nombre</TableHead>
          <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Disciplina</TableHead>
          <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4 hidden md:table-cell">Pregunta</TableHead>
          <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4">Respuesta</TableHead>
          <TableHead className="text-gray-400 font-semibold text-xs uppercase tracking-wider py-4 px-4 hidden lg:table-cell">Fecha</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {responses.map((r) => (
          <TableRow key={r.id} className="border-white/5 hover:bg-white/5">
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
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { authed, logout } = useAdminAuth();
  const { responses, stats, loading, fetchData, handleExport } = useResponses(() => navigate("/admin/login"));
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (authed) fetchData();
  }, [authed, fetchData]);

  const filtered = responses.filter(
    (r) =>
      r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.answer?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authed === null) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#090414" }}>
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div data-testid="admin-dashboard" className="min-h-screen" style={{ backgroundColor: "#090414" }}>
      <header className="border-b border-white/10 px-6 py-4" data-testid="admin-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={OM_LOGO} alt="OM" className="w-8 h-8" />
            <h1 className="text-white font-bold text-lg" style={{ fontFamily: "'Anton', sans-serif", letterSpacing: "0.05em" }}>PANEL ADMIN</h1>
          </div>
          <div className="flex items-center gap-3">
            <button data-testid="refresh-button" onClick={fetchData} className="text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5" title="Refrescar">
              <RefreshCw className="w-4 h-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button data-testid="export-dropdown-trigger" className="bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2 text-sm">
                  <Download className="w-4 h-4" />Exportar
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-[#160B2B] border-white/10 text-white">
                <DropdownMenuItem data-testid="export-csv-button" onClick={() => handleExport("csv")} className="cursor-pointer hover:bg-white/10 focus:bg-white/10 focus:text-white">
                  <Download className="w-4 h-4 mr-2" />Descargar CSV
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="export-excel-button" onClick={() => handleExport("excel")} className="cursor-pointer hover:bg-white/10 focus:bg-white/10 focus:text-white">
                  <FileSpreadsheet className="w-4 h-4 mr-2" />Descargar Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button data-testid="logout-button" onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-white/5" title="Cerrar sesión">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <StatsCards stats={stats} />
        <div className="mb-6">
          <input
            data-testid="search-responses"
            type="text"
            placeholder="Buscar por nombre, disciplina o respuesta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-96 bg-[#160B2B] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none text-sm transition-all"
          />
        </div>
        <div data-testid="responses-table" className="bg-[#160B2B] border border-white/10 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <ResponsesTable responses={filtered} />
          )}
        </div>
      </main>
    </div>
  );
}
