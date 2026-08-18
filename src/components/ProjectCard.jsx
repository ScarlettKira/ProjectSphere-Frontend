export default function ProjectCard({ project }) {
  return (
    <article className="project-card" tabIndex="0">
      <div className="home-project-image">
        <img className="project-image" src={project.image} alt={`${project.title} preview`} />
      </div>
      <div className="project-content">
        <div className="tags">
          <span>{project.category}</span>
          {(project.batchLabels?.length ? project.batchLabels : [project.batchLabel].filter(Boolean)).map(label => <span className="batch-tag" key={label}>{label}</span>)}
        </div>
        <h3>{project.title}</h3>
        <p>{project.tagline || project.description}</p>
        <footer><div className="author"><span>{project.initials}</span><strong>{project.author}</strong></div></footer>
      </div>
    </article>
  );
}
