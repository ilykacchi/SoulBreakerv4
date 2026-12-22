import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected system fault.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('SOUL BREAKER ErrorBoundary:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#04070E] p-6 text-center text-slate-100">
          <div className="w-full max-w-md border-2 border-[#FF4B7D] bg-[#090F1E] p-6">
            <p className="font-mono text-xs tracking-widest text-[#FF4B7D]">
              SYSTEM RECOVERY
            </p>
            <h1 className="mt-2 font-mono text-lg font-bold text-white">
              Display Interrupted
            </h1>
            <p className="mt-2 break-words font-mono text-xs text-slate-400">
              {this.state.message.slice(0, 220)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 cursor-pointer border border-[#46EBFF] bg-[#0E2438] px-5 py-2 font-mono text-xs font-bold tracking-wider text-[#46EBFF] hover:bg-[#173958]"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
