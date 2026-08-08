import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Heart } from "lucide-react";
import nebula from "../assets/nebula-ui.png";

const categories = [
  ["all", "All Projects"],
  ["ai", "Artificial Intelligence"],
  ["web", "Web Development"],
  ["ui", "UX/UI Design"],
  ["robotics", "Robotics"],
];

function matchesCategory(project, category) {
  const tags = (project.tags ?? []).join(" ").toLowerCase();
  if (category === "all") return true;
  if (category === "ai")
    return tags.includes("data science") || tags.includes("ai");
  if (category === "ui")
    return tags.includes("ui/ux") || tags.includes("ux/ui");
  if (category === "robotics")
    return tags.includes("engineering") || tags.includes("robot");
  return tags.includes(category);
}

function ProjectTile({ project, onLike, onBookmark }) {
  return (
    <article className="project-tile">
      <div className="project-tile-image">
        <img src={project.image} alt={project.title} />
        <button
          aria-label={`Bookmark ${project.title}`}
          onClick={() => onBookmark(project.id)}
        >
          {project.bookmarked ? <BookmarkCheck /> : <Bookmark />}
        </button>
      </div>
      <div className="project-tile-body">
        <div className="tags">
          {(project.tags ?? []).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <footer>
          <b>{project.initials}</b>
          <strong>{project.author}</strong>
          <button
            aria-label={`Like ${project.title}`}
            onClick={() => onLike(project.id)}
          >
            <Heart fill={project.liked ? "currentColor" : "none"} />
          </button>
        </footer>
      </div>
    </article>
  );
}

export default function ProjectsView({ projects, onLike, onBookmark }) {
  const [category, setCategory] = useState("all");
  const visibleProjects = useMemo(
    () => projects.filter((project) => matchesCategory(project, category)),
    [projects, category],
  );

  return (
    <section className="projects-view">
      <div className="projects-hero">
        <div>
          <h1>
            Discover the next,
            <br />
            <span>Big Idea.</span>
          </h1>
          <p>
            A comprehensive design system focusing on spatial interfaces and
            glassmorphic...
          </p>
          <button
            onClick={() =>
              document
                .querySelector(".project-grid")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Start Exploring
          </button>
        </div>
        <img src={nebula} alt="Featured project interface" />
      </div>
      <div className="project-filters" aria-label="Project categories">
        {categories.map(([id, label]) => (
          <button
            key={id}
            className={category === id ? "active" : ""}
            onClick={() => setCategory(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {visibleProjects.map((project) => (
          <ProjectTile
            key={project.id}
            project={project}
            onLike={onLike}
            onBookmark={onBookmark}
          />
        ))}
      </div>
      {!visibleProjects.length && (
        <p className="empty">No projects found in this category.</p>
      )}
    </section>
  );
}
