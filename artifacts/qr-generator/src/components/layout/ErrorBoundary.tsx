import { Component, type ReactNode } from "react";

type Recover = () => void;

/** Shows a refresh message instead of a blank page if the app crashes or a page file fails to load. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    // Defined in index.html, so the same recovery works when the app itself cannot load.
    const recover = (window as Window & { __recoverSite?: Recover }).__recoverSite;

    return (
      <div role="alert" className="min-h-screen flex items-center justify-center px-4 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-semibold">This page did not load</h1>
          <p className="text-sm text-muted-foreground">Please refresh to get the latest version.</p>
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => (recover ? recover() : window.location.reload())}
          >
            Refresh page
          </button>
        </div>
      </div>
    );
  }
}
