import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BG_IMAGE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/j8uk7ww6_Background.png";
const OM_WHITE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/q9rwj8q1_OM-One-Line-White.svg";

export default function ThankYou() {
  const navigate = useNavigate();

  return (
    <div
      data-testid="thank-you-page"
      className="min-h-screen flex items-center justify-center bg-white px-4 py-6"
    >
      {/* Instagram Story Container 9:16 */}
      <div
        className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundImage: `url(${BG_IMAGE})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          width: "min(100%, 420px)",
          aspectRatio: "9 / 16",
          padding: "2rem 1.5rem",
        }}
      >
        <div className="bg-white rounded-[1.5rem] px-5 pt-5 pb-4 shadow-2xl w-[85%] text-center animate-slide-up">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 rounded-full p-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <h2
            data-testid="thank-you-heading"
            className="text-xl font-bold text-gray-900 mb-2"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            ¡GRACIAS!
          </h2>
          <p className="text-gray-600 mb-5 text-xs leading-relaxed">
            Tu respuesta ha sido registrada exitosamente. Agradecemos tu participación.
          </p>
          <button
            data-testid="submit-another-button"
            onClick={() => navigate("/")}
            className="w-full bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white font-semibold py-2.5 rounded-lg hover:opacity-90 transition-all uppercase tracking-wider text-xs"
          >
            Responder otra pregunta
          </button>
        </div>

        <div className="mt-6">
          <img src={OM_WHITE} alt="Omnicom Media" className="h-4 opacity-80" />
        </div>
      </div>
    </div>
  );
}
