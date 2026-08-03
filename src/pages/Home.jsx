import { useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import Trending from '../components/Trending.jsx';
import CTA from '../components/CTA.jsx';
import Footer from '../components/Footer.jsx';

export default function Home({ setToast }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <>
      <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} onNavigate={scrollTo} />
      <main id="top">
        <Hero onExplore={() => scrollTo('projects')} />
        <Trending setToast={setToast} />
        <CTA setToast={setToast} />
      </main>
      <Footer />
    </>
  );
}
