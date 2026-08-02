import { ArrowRight } from 'lucide-react';
import ProjectCard from './ProjectCard.jsx';
import nebulaImage from '../assets/nebula-ui.png';
import ecoImage from '../assets/eco-predictor.png';
import aeroImage from '../assets/aero-drone.png';

const projects = [
  {
    image: nebulaImage,
    title: 'Nebula UI Kit',
    description: 'A comprehensive design system focusing on spatial interfaces and glassmorphic experiences.',
    tags: ['UI/UX', 'Senior Year'],
    author: 'Alex Santos',
    initials: 'AS',
  },
  {
    image: ecoImage,
    title: 'Eco-Predictor',
    description: 'Machine learning models predicting local climate anomalies using open-source environmental data.',
    tags: ['Data Science'],
    author: 'Mia Chen',
    initials: 'MC',
  },
  {
    image: aeroImage,
    title: 'Aero-Drone V2',
    description: 'A lightweight, energy-efficient drone chassis designed for rapid urban delivery research.',
    tags: ['Engineering'],
    author: 'James Doe',
    initials: 'JD',
  },
];

export default function Trending({ setToast }) {
  return (
    <section className="projects-section" id="projects">
      <div className="section-heading">
        <h2>Trending Innovations</h2>
        <button
          className="text-button"
          onClick={() => setToast('All project categories are coming soon.')}
        >
          View all <ArrowRight size={14} />
        </button>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  );
}
