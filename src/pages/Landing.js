import React from 'react';
import { Link } from 'react-router-dom';

function Landing() {
  return (
    <div className="hero">
      <div className="hero-content">
        <h1 className="text-gradient">Master Code, Challenge Yourself.</h1>
        <p>
          Welcome to the ultimate technical quiz platform. Test your skills in Java, Python, HTML, and more with our rigorous 20-minute challenges. Elevate your coding journey today.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn-primary">Get Started Now</Link>
          <Link to="/login" className="btn-secondary">I have an account</Link>
        </div>
      </div>
      <div className="hero-image">
        <img src="/hero.png" alt="Hero Abstract" className="hero-img-element" />
      </div>
    </div>
  );
}

export default Landing;
