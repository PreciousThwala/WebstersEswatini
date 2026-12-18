import React from 'react';
import PreciousStatus from './PreciousStatus.jsx';

export default class PreciousErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[Websters application error]', error, info.componentStack);
  }

  retry = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <main className="precious-fallback">
          <PreciousStatus type="critical_error" onRetry={this.retry} />
        </main>
      );
    }
    return this.props.children;
  }
}
