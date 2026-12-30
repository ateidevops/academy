import { Component, Suspense, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";

interface Props {
  path: string;
  children: ReactNode;
}

class LoadBoundary extends Component<Props, { failedAt: string | null }> {
  state = { failedAt: null as string | null };

  static getDerivedStateFromProps(props: Props, state: { failedAt: string | null }) {
    // Going to another page tries again.
    return state.failedAt !== null && state.failedAt !== "" && state.failedAt !== props.path ? { failedAt: null } : null;
  }

  static getDerivedStateFromError() {
    return { failedAt: "" };
  }

  componentDidCatch(error: Error) {
    console.error(error);
    this.setState({ failedAt: this.props.path });
  }

  render() {
    if (this.state.failedAt === null) return this.props.children;
    return (
      <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-bold">This page didn't open</h1>
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">Check your connection, then try again. Your saved progress is safe.</p>
        <button type="button" onClick={() => window.location.reload()} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Try again</button>
      </div>
    );
  }
}

/** Shows a short wait while a page downloads, and a way to try again when it can't. */
export default function PageLoader({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <LoadBoundary path={pathname}>
      <Suspense fallback={<div role="status" className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" /><span className="sr-only">Loading…</span></div>}>
        {children}
      </Suspense>
    </LoadBoundary>
  );
}
