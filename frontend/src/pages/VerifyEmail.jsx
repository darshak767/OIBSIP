import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState("Verifying your email...");
  const [success, setSuccess] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const verify = async () => {
      try {
        const data = await apiRequest(
          `/auth/verify-email/${encodeURIComponent(token)}`,
        );

        setStatus(data.message || "Your email has been verified successfully.");
        setSuccess(true);
      } catch (err) {
        setStatus(err.message);
        setSuccess(false);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="auth-container">
      <div className="auth-card text-center">
        <div className="auth-icon">{success ? "✅" : "📧"}</div>
        <h1>{success ? "Email Verified!" : "Email Verification"}</h1>
        <p className="subtitle">{status}</p>

        <Link to="/login" className="primary-btn button-link">
          Go to Login
        </Link>
      </div>
    </div>
  );
}
