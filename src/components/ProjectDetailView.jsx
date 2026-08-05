import { ArrowLeft, Bookmark, CalendarDays, ExternalLink, Heart, Images, Link as LinkIcon } from 'lucide-react';
import eco from '../assets/eco-predictor.png';
import drone from '../assets/aero-drone.png';

export default function ProjectDetailView({ project, onLike, onBookmark, onBack }) {
  return <section className="project-detail-view">
    <button className="detail-back" type="button" onClick={onBack} aria-label="Back to projects"><ArrowLeft/></button>
    <article className="detail-hero">
      <img src={project.image} alt={project.title}/>
      <div className="detail-hero-copy"><div className="detail-meta"><span>{project.tags[0]}</span><time><CalendarDays/> May 2024</time></div><h1>{project.title}</h1><p>{project.description}</p><div className="detail-actions"><button className="like" onClick={() => onLike(project.id)} aria-label="Like project"><Heart fill={project.liked ? 'currentColor' : 'white'}/></button><button className={project.bookmarked ? 'saved' : ''} onClick={() => onBookmark(project.id)} aria-label="Bookmark project"><Bookmark fill={project.bookmarked ? 'currentColor' : 'none'}/></button></div></div>
    </article>

    <div className="detail-columns"><div className="detail-primary">
      <article className="detail-panel about-project"><h2>About the Project</h2><p>The Nebula Data Visualizer transforms abstract numerical data into stunning visual metaphors based on celestial mechanics. By utilizing WebGL and custom shader pipelines, we've created a tool that allows researchers to “fly” through their datasets, identifying clusters and anomalies intuitively.</p><p>Our primary challenge was ensuring performance while rendering millions of data points simultaneously in a browser environment. We implemented spatial partitioning algorithms and instanced rendering to maintain a stable 60fps even on mid-range hardware.</p><h2>Key Features</h2><ul><li>Real-time 3D rendering of up to 10 million nodes.</li><li>Interactive filtering and multi-dimensional mapping.</li><li>Export to standard visualization formats (CSV, JSON, GLTF).</li></ul></article>
      <article className="detail-panel detail-gallery"><h2><Images/> Gallery</h2><div><img src={eco} alt="Project data visualization"/><img src={drone} alt="Project dashboard preview"/></div></article>
    </div><aside className="detail-secondary">
      <article className="detail-panel"><h2>Project Team</h2><div className="team-member"><b>AR</b><span><strong>Alex Rivera</strong><small>Lead Developer</small></span></div><div className="team-member"><b>SC</b><span><strong>Sarah Chen</strong><small>UI/UX Designer</small></span></div></article>
      <article className="detail-panel"><h2>Tech Stack</h2><div className="tech-stack">{['React','Three.js','WebGL','Node.js','PostgreSQL','Tailwind CSS'].map(item => <span key={item}>{item}</span>)}</div></article>
      <article className="detail-panel resources"><h2>Resources</h2><a href="https://github.com" target="_blank" rel="noreferrer"><LinkIcon/> GitHub Repository <ExternalLink/></a><a href="#demo"><span>◎</span> Live Demo <ExternalLink/></a></article>
    </aside></div>
  </section>;
}
