import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CalendarDays, ExternalLink, Heart, Images, Link as LinkIcon, X } from 'lucide-react';

export default function ProjectDetailView({ project, onLike, onBookmark, onBack }) {
  const [viewedImage, setViewedImage] = useState(null);
  const createdDate = project.createdAt
    ? new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(new Date(project.createdAt))
    : '';
  const technologies = project.tags?.slice(1) || [];
  const favoriteCount = Number(project.favorite_count || 0);

  useEffect(() => {
    if (!viewedImage) return undefined;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setViewedImage(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [viewedImage]);

  return <section className="project-detail-view">
    <button className="detail-back" type="button" onClick={onBack} aria-label="Back to projects"><ArrowLeft/></button>
    <article className="detail-hero">
      <button type="button" className="detail-image-trigger detail-hero-image" onClick={() => setViewedImage({ src: project.image, alt: project.title })} aria-label={`View ${project.title} image full size`}><img src={project.image} alt={project.title}/></button>
      <div className="detail-hero-copy"><div className="detail-meta"><span>{project.tags?.[0] || 'Project'}</span>{createdDate && <time><CalendarDays/> {createdDate}</time>}</div><h1>{project.title}</h1><p>{project.tagline || project.description}</p><div className="detail-actions"><button className={`like ${project.liked ? 'active' : ''}`} onClick={() => onLike(project.id)} aria-label={`${project.liked ? 'Remove like from' : 'Like'} project. ${favoriteCount} ${favoriteCount === 1 ? 'like' : 'likes'}`} aria-pressed={project.liked}><Heart fill={project.liked ? 'currentColor' : 'white'}/><span>{favoriteCount}</span></button><button className={project.bookmarked ? 'saved' : ''} onClick={() => onBookmark(project.id)} aria-label="Bookmark project"><Bookmark fill={project.bookmarked ? 'currentColor' : 'none'}/></button></div></div>
    </article>

    <div className="detail-columns"><div className="detail-primary">
      <article className="detail-panel about-project"><h2>About the Project</h2><p>{project.description}</p></article>
      {project.gallery?.length > 0 && <article className="detail-panel detail-gallery"><h2><Images/> Gallery</h2><div>{project.gallery.map((image, index) => <button type="button" className="detail-image-trigger" key={image} onClick={() => setViewedImage({ src: image, alt: `${project.title} screenshot ${index + 1}` })} aria-label={`View ${project.title} screenshot ${index + 1} full size`}><img src={image} alt={`${project.title} screenshot ${index + 1}`}/></button>)}</div></article>}
    </div><aside className="detail-secondary">
      <article className="detail-panel"><h2>Project Team</h2><div className="team-member"><b>{project.initials}</b><span><strong>{project.author}</strong><small>Project Owner</small></span></div>{project.collaborators?.map(member => <div className="team-member" key={member.user_id}><b>{member.username.slice(0, 2).toUpperCase()}</b><span><strong>{member.username}</strong><small>{member.role}</small></span></div>)}</article>
      {technologies.length > 0 && <article className="detail-panel"><h2>Tech Stack</h2><div className="tech-stack">{technologies.map(item => <span key={item}>{item}</span>)}</div></article>}
      {(project.github_link || project.demo_link || project.demo_video_url) && <article className="detail-panel resources"><h2>Resources</h2>{project.github_link && <a href={project.github_link} target="_blank" rel="noreferrer"><LinkIcon/> GitHub Repository <ExternalLink/></a>}{project.demo_link && <a href={project.demo_link} target="_blank" rel="noreferrer"><LinkIcon/> Live Demo <ExternalLink/></a>}{project.demo_video_url && <a href={project.demo_video_url} target="_blank" rel="noreferrer"><LinkIcon/> Demo Video <ExternalLink/></a>}</article>}
    </aside></div>
    {viewedImage && <div className="detail-lightbox" role="dialog" aria-modal="true" aria-label="Project image viewer" onMouseDown={event => { if (event.target === event.currentTarget) setViewedImage(null); }}><button type="button" onClick={() => setViewedImage(null)} aria-label="Close image viewer"><X/></button><img src={viewedImage.src} alt={viewedImage.alt}/></div>}
  </section>;
}
