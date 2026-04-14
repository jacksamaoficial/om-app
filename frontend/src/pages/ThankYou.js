import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const BG_IMAGE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/j8uk7ww6_Background.png";
const OM_WHITE = "https://customer-assets.emergentagent.com/job_e7662567-9063-4090-b1f6-c41dc7ed69b9/artifacts/q9rwj8q1_OM-One-Line-White.svg";

export default function ThankYou() {
  const navigate = useNavigate();

  return (
    <div
      data-testid="thank-you-page"
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{
        backgroundImage: `url(${BG_IMAGE})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl max-w-md w-full text-center animate-slide-up">
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 rounded-full p-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>
        <h2
          data-testid="thank-you-heading"
          className="text-2xl md:text-3xl font-bold text-gray-900 mb-3"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          ¡GRACIAS!
        </h2>
        <p className="text-gray-600 mb-8 text-base leading-relaxed">
          Tu respuesta ha sido registrada exitosamente. Agradecemos tu participacion.
        </p>
        <button
          data-testid="submit-another-button"
          onClick={() => navigate("/")}
          className="w-full bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white font-bold py-4 rounded-xl hover:opacity-90 transition-all uppercase tracking-wider"
        >
          Responder otra pregunta
        </button>
      </div>

      <div className="mt-8">
        <img src={OM_WHITE} alt="Omnicom Media" className="h-6 opacity-80" />
      </div>
    </div>
  );
}
