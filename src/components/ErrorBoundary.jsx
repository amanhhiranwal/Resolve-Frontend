import { Component } from 'react';
import Button from './ui/Button.jsx';

// If a page fails to draw, says so in its place. Without this React removes everything,
// menu included, and leaves a blank window.
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="rl-loading" role="alert">
        <div>This page couldn’t be shown. Something in it may be damaged.</div>
        <Button onClick={() => window.location.assign('/')}>Go to the home page</Button>
      </div>
    );
  }
}
