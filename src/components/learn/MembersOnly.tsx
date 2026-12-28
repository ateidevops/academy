import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { joinLink } from "@/lib/joinLink";

/** Courses and program weeks are for academy members. Visitors go to the sign-up form, then back to the page they wanted. */
export default function MembersOnly() {
  const { user, loading } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (loading) return null;
  if (!user?.email_confirmed_at) return <Navigate to={joinLink(pathname + search + hash)} replace />;
  return <Outlet />;
}
