import { Component } from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Wordz error', error, info && info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="fatal" role="alert">
        <TriangleAlert size={40} aria-hidden="true" />
        <h1>Something went wrong</h1>
        <p>Your saved texts are stored on this device and were not changed.</p>
        <div>
          <button className="btn ghost" onClick={() => this.setState({ error: null })}>Try again</button>
          <button className="btn" onClick={() => window.location.reload()}>
            <RefreshCw size={18} aria-hidden="true" /> Reload
          </button>
        </div>
      </div>
    );
  }
}
