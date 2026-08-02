export default function ProjectCard({ project }) {
  return (
    <article className="project-card" tabIndex="0">
      <img className="project-image" src={project.image} alt={`${project.title} preview`} />
      <div className="project-content">
        <div className="tags">
          {project.tags.map((tag) => (
            <span key={tag} className={`tag-${tag.toLowerCase().replace(/[^a-z]+/g, '-')}`}>{tag}</span>
          ))}
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="author"><span>{project.initials}</span><strong>{project.author}</strong></div>
      </div>
    </article>
  );
}
