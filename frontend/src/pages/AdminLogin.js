import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const OM_LOGO = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/nqurz8ej_OM.svg";

function LoginForm({ onSubmit, loading }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Por favor, completa todos los campos.");
      return;
    }
    onSubmit(email.trim(), password);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          data-testid="admin-email-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-[#160B2B] border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none text-sm transition-all"
        />
      </div>
      <div className="relative">
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          data-testid="admin-password-input"
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-[#160B2B] border border-white/10 rounded-xl pl-11 pr-11 py-3.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none text-sm transition-all"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <button
        data-testid="admin-login-button"
        type="submit"
        disabled={loading}
        className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Iniciar Sesión"}
      </button>
    </form>
  );
}

function formatApiError(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((e) => e?.msg || JSON.stringify(e)).join(" ");
  return "Error al iniciar sesión.";
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      await axios.post(
        `${API}/auth/login`,
        { email, password },
        { withCredentials: true }
      );
      toast.success("Bienvenido al panel de administración.");
      navigate("/admin/dashboard");
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="admin-login-page"
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: "#090414" }}
    >
      <div className="w-full max-w-sm animate-slide-up">
        <div className="flex justify-center mb-8">
          <img src={OM_LOGO} alt="OM" className="w-16 h-16" />
        </div>
        <h1
          className="text-white text-3xl font-bold text-center mb-2"
          style={{ fontFamily: "'Anton', sans-serif" }}
          data-testid="admin-login-heading"
        >
          PANEL ADMIN
        </h1>
        <p className="text-gray-400 text-center mb-8 text-sm">
          Ingresa tus credenciales para acceder
        </p>
        <LoginForm onSubmit={handleLogin} loading={loading} />
        <p className="text-gray-600 text-xs text-center mt-6">
          Omnicom Media - Panel de Administración
        </p>
      </div>
    </div>
  );
}
