import { Component } from "react";

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-5 text-center text-cream">
        <h1 className="font-display text-5xl md:text-7xl">Something came undone.</h1>
        <p className="mt-3 max-w-md text-sm text-dust">
          This page could not be displayed. Reloading usually fixes it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => window.location.reload()} className="btn btn-gold">Reload Page</button>
          <a href="/" className="btn btn-ghost-dark">Go Home</a>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
