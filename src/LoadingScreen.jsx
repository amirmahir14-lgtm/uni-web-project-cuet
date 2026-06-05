import React from 'react';
import './LoadingScreen.css';

export default function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-container">
        <div className="spinner"></div>
        <h2>Loading Data...</h2>
        <p>Please wait while we fetch your information</p>
      </div>
    </div>
  );
}
