import React from 'react';

/* round 9: a page that throws must NOT blank the whole app (the C-home crash). This
   catches a render error, shows a readable fallback, and logs it for diagnosis. */
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err, info) { console.error('[CytoLED page error]', err, info?.componentStack); }
  componentDidUpdate(prev) { if (prev.routeKey !== this.props.routeKey && this.state.err) this.setState({ err: null }); }
  render() {
    if (this.state.err) {
      return (
        <div className="section" style={{ minHeight: '60svh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div className="wrap">
            <p className="eyebrow">Something glitched on this page</p>
            <h2>We hit a snag rendering this view.</h2>
            <p className="lead" style={{ margin: '0 auto' }}>The rest of the site is fine, try another section from the nav. (Details logged to the console.)</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
