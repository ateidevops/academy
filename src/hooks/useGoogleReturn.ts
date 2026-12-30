import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { saveGoogleTerms, takeGoogleReturn } from "@/lib/googleSignIn";

/** Finishes a Google sign-in: saves the terms they agreed to and opens the page they wanted. */
export function useGoogleReturn() {
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!user?.email_confirmed_at) return;
    const page = takeGoogleReturn();
    if (!page) return;
    void saveGoogleTerms(user);
    navigate(page, { replace: true });
  }, [user, navigate]);
}
