import React from "react";

// Keeps the header, emergency numbers and navigation on screen when a page
// fails to load or crashes. Give it a `key` that changes with the page so
// moving to another page clears the error.
export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const isTe = this.props.lang === "te";
    return (
      <div className="card" role="alert">
        <p style={{ marginBottom: "14px", lineHeight: 1.6 }}>
          {isTe
            ? "ఈ పేజీ లోడ్ కాలేదు. ఇంటర్నెట్ కనెక్షన్ చూసి మళ్ళీ ప్రయత్నించండి."
            : "This page could not be loaded. Check your connection and try again."}
        </p>
        <button className="btn-primary" onClick={() => window.location.reload()}>
          {isTe ? "మళ్ళీ లోడ్ చేయండి" : "Reload"}
        </button>
      </div>
    );
  }
}
