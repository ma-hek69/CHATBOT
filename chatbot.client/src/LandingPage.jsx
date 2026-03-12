import React, { useEffect } from "react";
import "./LandingPage.css";

export default function LandingPage({ onDone }) {
    useEffect(() => {
        const t = setTimeout(() => onDone?.(), 5000); 
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div className="lp">
            <div className="lp-card">
                <div className="lp-badge">Self .NET AI</div>

                <h1 className="lp-title">ChatBot</h1>
                <p className="lp-subtitle">
                    Preparing your assistant… please wait a moment.
                </p>

                <div className="lp-loader">
                    <span></span><span></span><span></span>
                </div>

                <div className="lp-footer">Loading in 5 seconds</div>
            </div>

            <div className="lp-glow lp-glow-1"></div>
            <div className="lp-glow lp-glow-2"></div>
        </div>
    );
}