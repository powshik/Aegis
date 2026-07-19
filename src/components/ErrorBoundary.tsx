import * as React from "react";
import { ShieldAlert, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null, showDetails: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[AEGIS Error Boundary] Uncaught runtime exception:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    // Attempt system recovery by clearing current cached session state and reloading
    try {
      sessionStorage.clear();
      // Keep essential authentication if needed, but clear current view to avoid routing loops
      sessionStorage.removeItem("aegis_current_view");
    } catch (e) {
      console.error("Failed to clear session storage during recovery:", e);
    }
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F5F7] text-slate-900 font-sans flex items-center justify-center p-6 antialiased">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-8 shadow-xl space-y-6">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                <ShieldAlert className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 tracking-tight uppercase">System Exception Halted</h2>
                <p className="text-xs text-slate-400 font-mono">Aegis safeguard kernel intercept</p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                An unexpected runtime exception was intercepted in the client container thread. To protect local health telemetry integrity, current rendering processes have been securely paused.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
              <button
                onClick={() => this.setState(prev => ({ showDetails: !prev.showDetails }))}
                className="flex items-center justify-between w-full text-left font-mono text-[10px] text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
              >
                <span className="font-bold uppercase tracking-wider">Clinical Debug Information</span>
                {this.state.showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {this.state.showDetails && (
                <div className="pt-2 border-t border-slate-200/50 space-y-1.5">
                  <p className="font-mono text-[11px] text-rose-700 font-semibold leading-relaxed">
                    Error: {this.state.error?.message || "Unknown runtime exception"}
                  </p>
                  {this.state.error?.stack && (
                    <pre className="font-mono text-[9px] text-slate-500 bg-slate-100/50 p-2.5 rounded-lg overflow-x-auto max-h-40 max-w-full leading-normal">
                      {this.state.error.stack}
                    </pre>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={this.handleReset}
                className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm hover:shadow"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Recover Workstation Session</span>
              </button>
              <span className="font-mono text-[9px] text-slate-400">Error Code: AEGIS_CORE_RECOVERY</span>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
