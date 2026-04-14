import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Send, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BG_IMAGE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/j8uk7ww6_Background.png";
const OM_LOGO = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/nqurz8ej_OM.svg";
const OM_WHITE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/q9rwj8q1_OM-One-Line-White.svg";

function StoryContainer({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 py-6">
      <div
        className="relative flex flex-col items-center justify-between overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundImage: `url(${BG_IMAGE})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          width: "min(100%, 420px)",
          aspectRatio: "9 / 16",
          padding: "2rem 1.5rem",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function QuestionCard({ question, fetchingQ, onSubmit, loading }) {
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [answer, setAnswer] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !department.trim() || !answer.trim()) {
      toast.error("Por favor, completa todos los campos.");
      return;
    }
    onSubmit({ name: name.trim(), department: department.trim(), answer: answer.trim() });
  };

  return (
    <div className="w-[85%] z-10 animate-slide-up" style={{ animationDelay: "0.2s" }}>
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-[1.5rem] px-5 pt-5 pb-4 shadow-2xl">
          <div className="flex justify-center -mt-9 mb-2">
            <div className="bg-white rounded-full p-1.5 shadow-lg">
              <img src={OM_LOGO} alt="OM" className="w-6 h-6" />
            </div>
          </div>
          {fetchingQ ? (
            <div className="flex justify-center py-2">
              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
            </div>
          ) : (
            <p data-testid="public-question-text" className="text-gray-900 text-sm font-bold text-center leading-snug mb-3">
              {question}
            </p>
          )}
          <input
            data-testid="input-name"
            type="text"
            placeholder="Tu nombre..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-gray-100 border-none rounded-lg p-2.5 mb-2 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs transition-all"
          />
          <input
            data-testid="input-department"
            type="text"
            placeholder="Tu disciplina..."
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full bg-gray-100 border-none rounded-lg p-2.5 mb-2 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs transition-all"
          />
          <textarea
            data-testid="input-answer"
            placeholder="Escribe algo..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={2}
            className="w-full bg-gray-100 border-none rounded-lg p-2.5 mb-2.5 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs resize-none transition-all"
          />
          <button
            data-testid="submit-answer-button"
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white font-semibold py-2.5 rounded-lg hover:opacity-90 transition-all uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 text-xs"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-3.5 h-3.5" />Enviar</>}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function PublicQuestion() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingQ, setFetchingQ] = useState(true);

  const fetchQuestion = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/questions/random`);
      setQuestion(data.question);
    } catch {
      toast.error("Error al cargar la pregunta.");
    } finally {
      setFetchingQ(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const handleSubmit = async ({ name, department, answer }) => {
    setLoading(true);
    try {
      await axios.post(`${API}/responses`, { name, department, answer, question_text: question });
      navigate("/gracias");
    } catch {
      toast.error("Error al enviar tu respuesta. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <StoryContainer>
      <div data-testid="public-question-page" className="flex flex-col items-center z-10 animate-fade-in pt-2">
        <h1
          className="font-heading text-white text-4xl tracking-tight text-center drop-shadow-2xl"
          style={{ textShadow: "0 4px 24px rgba(0,0,0,0.5)" }}
          data-testid="charlemos-heading"
        >
          ¡CHARLEMOS!
        </h1>
      </div>
      <QuestionCard question={question} fetchingQ={fetchingQ} onSubmit={handleSubmit} loading={loading} />
      <div className="z-10 animate-fade-in pb-1" style={{ animationDelay: "0.4s" }}>
        <img src={OM_WHITE} alt="Omnicom Media" className="h-4 opacity-80" data-testid="om-logo-bottom" />
      </div>
    </StoryContainer>
  );
}
