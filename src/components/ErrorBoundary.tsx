import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Unhandled application error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F6F7F8] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-[#E3E6EA] rounded-2xl p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#111827]">
              حدث خطأ غير متوقع
            </h1>
            <p className="mt-2 text-sm text-[#667085] leading-relaxed">
              يرجى إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
