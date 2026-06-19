"use client";

import { Component, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="glass rounded-2xl p-8 text-center">
          <AlertTriangle size={32} className="mx-auto text-neon-red mb-3" />
          <p className="text-sm text-text-primary mb-1">
            {this.props.fallbackMessage || "Something went wrong"}
          </p>
          <p className="text-xs text-text-muted mb-4 font-mono">
            {this.state.error?.message}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: undefined })}
            className="flex items-center gap-2 mx-auto px-4 py-2 bg-accent/15 text-accent border border-accent/20 rounded-xl text-sm hover:bg-accent/25 transition-all"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
