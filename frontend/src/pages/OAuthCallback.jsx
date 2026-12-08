import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { takeAfterAuth } from '../utils/draft';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hashParams.get("token");
    const error = searchParams.get("error");

    if (token) {
      localStorage.setItem("token", token);
      navigate(takeAfterAuth(), { replace: true });
    } else {
      navigate("/login", {
        replace: true,
        state: { error: error || "OAuth sign-in failed." },
      });
    }
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#64748B] text-sm font-medium">
      Completing sign-in...
    </div>
  );
}
