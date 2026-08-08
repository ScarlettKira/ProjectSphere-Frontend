import { useMemo, useState } from "react";
import { Bookmark, Heart } from "lucide-react";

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

function SavedProjectCard({ project, onLike, onBookmark, onOpen }) {
  return (
    <article
      className="bookmark-card clickable-card"
      role="button"
      tabIndex="0"
      onClick={() => onOpen(project.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen(project.id);
      }}
    >
      <div className="bookmark-card-image">
        <img src={project.image} alt={project.title} />
        <button
          aria-label={`Remove ${project.title} from bookmarks`}
          onClick={(event) => {
            event.stopPropagation();
            onBookmark(project.id);
          }}
        >
          <Bookmark fill="currentColor" />
        </button>
      </div>
      <div className="bookmark-card-body">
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
            onClick={(event) => {
              event.stopPropagation();
              onLike(project.id);
            }}
          >
            <Heart fill={project.liked ? "currentColor" : "none"} />
          </button>
        </footer>
      </div>
    </article>
  );
}

export default function BookmarksView({
  projects,
  onLike,
  onBookmark,
  onOpen,
  onBrowseProjects,
  query,
}) {
  const [category, setCategory] = useState("all");
  const visibleProjects = useMemo(
    () =>
      projects.filter((project) => {
        const text =
          `${project.title} ${project.description} ${project.author} ${(project.tags ?? []).join(" ")}`.toLowerCase();
        return (
          project.bookmarked &&
          text.includes(query.toLowerCase().trim()) &&
          matchesCategory(project, category)
        );
      }),
    [projects, query, category],
  );

  return (
    <section className="bookmarks-view">
      <div className="bookmark-filters">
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
      {visibleProjects.length ? (
        <div className="bookmark-grid">
          {visibleProjects.map((project) => (
            <SavedProjectCard
              key={project.id}
              project={project}
              onLike={onLike}
              onBookmark={onBookmark}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : (
        <div className="bookmarks-empty">
          <Bookmark />
          <h2>No saved projects yet</h2>
          <p>Bookmark a project from the dashboard and it will appear here.</p>
          <button onClick={onBrowseProjects}>Browse Projects</button>
        </div>
      )}
    </section>
  );
}
