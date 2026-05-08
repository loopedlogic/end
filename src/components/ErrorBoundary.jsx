import { Component } from 'react';
import { Button } from './ui';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-mist p-6 text-slate-950 dark:bg-slate-950 dark:text-white">
          <section className="mx-auto mt-20 max-w-xl rounded-lg border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-xl font-semibold">Dashboard recovered from an error</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              A rendering error was contained so the app did not crash permanently.
            </p>
            <p className="mt-4 rounded-md bg-slate-100 p-3 text-sm dark:bg-slate-950">
              {this.state.error.message || 'Unknown dashboard error.'}
            </p>
            <Button className="mt-5" onClick={this.reset}>
              Try again
            </Button>
          </section>
        </div>
      );
    }

    return this.props.children;
  }
}
