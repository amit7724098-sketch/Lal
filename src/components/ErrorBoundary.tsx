import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Something went wrong.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught app error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFF8EF] text-[#241A15] px-6 py-16">
          <div className="max-w-md w-full bg-white border border-[#241A15]/10 rounded-xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#171717] mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#5C4E46] mb-6 leading-relaxed">
              We hit an unexpected issue while loading the page. Reloading usually resolves it right away.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
