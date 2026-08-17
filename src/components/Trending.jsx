import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import ProjectCard from './ProjectCard.jsx';
import { listProjects } from '../api/projects.js';
import { API_BASE_URL } from '../api/client.js';

const fallbackImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23eef5fb'/%3E%3Ctext x='400' y='230' text-anchor='middle' font-family='sans-serif' font-size='30' fill='%2372879a'%3ENo thumbnail%3C/text%3E%3C/svg%3E";

function normalizeProject(project) {
  const image = project.image
    ? /^(https?:|blob:|data:)/i.test(project.image)
      ? project.image
      : `${API_BASE_URL}/${String(project.image).replace(/^\//, '')}`
    : fallbackImage;

  return {
    ...project,
    id: Number(project.project_id),
    image,
    author: project.username || 'Project Owner',
    initials: (project.username || 'Project Owner').slice(0, 2).toUpperCase(),
    category: project.category_name || 'Other',
    batchLabel: (() => {
      const source = [project.batch_year, project.roll_number, project.email, project.username].filter(Boolean).join(' ');
      const year = source.match(/\b(20\d{2})\b/)?.[1];
      return year ? `B-${year}` : '';
    })(),
  };
}

export default function Trending({ setToast }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    listProjects({ limit: 50 })
      .then(result => {
        if (!cancelled) setProjects((result.projects || []).map(normalizeProject));
      })
      .catch(requestError => {
        if (!cancelled) setError(requestError.message || 'Unable to load trending projects.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const trendingProjects = useMemo(() => [...projects]
    .sort((a, b) => Number(b.favorite_count || 0) - Number(a.favorite_count || 0))
    .slice(0, 3), [projects]);

  return (
    <section className="projects-section" id="projects">
      <div className="section-heading">
        <h2>Trending Innovations</h2>
        <button
          className="text-button"
          onClick={() => setToast('Log in to explore all projects.')}
        >
          View all <ArrowRight size={14} />
        </button>
      </div>

      <div className="project-grid">
        {trendingProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      {loading && <p className="empty">Loading trending projects...</p>}
      {!loading && error && <p className="empty">{error}</p>}
      {!loading && !error && !trendingProjects.length && <p className="empty">No public projects have been uploaded yet.</p>}
    </section>
  );
}
