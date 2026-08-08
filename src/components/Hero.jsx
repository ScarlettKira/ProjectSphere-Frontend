import { ArrowRight } from 'lucide-react';
import planet from '../assets/planet.png';

export default function Hero({ onExplore }) {
  return (
    <section className="hero" id="discover">
      <div className="hero-copy">
        <h1>Showcase Student Innovation.<br />Discover, Explore.</h1>
        <h2 className="gradient-heading">Build The Future Together.</h2>
        <p className="hero-description">Project Sphere is a platform for university students to showcase their projects—a sphere for exchanging creative ideas.</p>
        <button className="primary-button" onClick={onExplore}>Explore Projects <ArrowRight size={17} /></button>
      </div>
      <div className="hero-art" aria-hidden="true">
        <img src={planet} alt="" />
        <span className="planet-shadow" />
      </div>
    </section>
  );
}

