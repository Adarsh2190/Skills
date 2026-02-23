import type { ReactNode } from 'react';
import { Component } from 'react';

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error('Unknown error') };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="min-h-screen bg-[#f6f7fb] p-6 text-gray-900">
          <h1 className="text-xl font-semibold">App crashed</h1>
          <p className="mt-2 text-sm text-gray-600">
            Fix the error below and reload.
          </p>
          <pre className="mt-4 overflow-auto rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
            {this.state.error.stack ?? this.state.error.message}
          </pre>
        </main>
      );
    }

    return this.props.children;
  }
}
