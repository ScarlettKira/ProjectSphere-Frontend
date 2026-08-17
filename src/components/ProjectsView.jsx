import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ChevronDown, GraduationCap, Heart, Search } from 'lucide-react';

const semesterCounts = {
  2018: 10,
  2019: 10,
  2021: 9,
  2022: 8,
  2023: 6,
  2024: 4,
  2025: 2,
};

const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const batchOptions = Object.entries(semesterCounts)
  .flatMap(([year, semesterCount]) => Array.from({ length: semesterCount }, (_, index) => index + 1).map(semester => ({
    id: `${year}-${semester}`,
    year: Number(year),
    semester: String(semester),
    label: `Batch ${year} Semester ${romanNumerals[semester - 1]}`,
  })));

const categories = [
  ['all', 'All Projects'],
  ['ai', 'Artificial Intelligence'],
  ['web', 'Web Development'],
  ['ui', 'UX/UI Design'],
  ['robotics', 'Robotics'],
];

function matchesCategory(project, category) {
  const tags = (project.tags?.[0] || '').toLowerCase();
  if (category === 'all') return true;
  if (category === 'ai') return tags.includes('data science') || tags.includes('ai');
  if (category === 'ui') return tags.includes('ui/ux') || tags.includes('ux/ui');
  if (category === 'robotics') return tags.includes('engineering') || tags.includes('robot');
  return tags.includes(category);
}

function ProjectTile({ project, onLike, onBookmark, onOpen, isGuest }) {
  return <article className="project-tile clickable-card" role="button" tabIndex="0" onClick={() => onOpen(project.id)} onKeyDown={event => { if (event.key === 'Enter') onOpen(project.id); }}>
    <div className="project-tile-image"><img src={project.image} alt={project.title}/><button className={project.bookmarked ? 'bookmarked' : ''} aria-label={isGuest ? 'Log in to bookmark projects' : `Bookmark ${project.title}`} title={isGuest ? 'Log in to bookmark projects' : undefined} disabled={isGuest} onClick={event => { event.stopPropagation(); onBookmark(project.id); }}>{project.bookmarked ? <BookmarkCheck fill="currentColor"/> : <Bookmark/>}</button></div>
    <div className="project-tile-body"><div className="tags"><span>{project.tags?.[0] || 'Other'}</span>{project.batchLabel && <span className="batch-tag">{project.batchLabel}</span>}</div><h3>{project.title}</h3><p>{project.tagline || project.description}</p><footer><b>{project.initials}</b><strong>{project.author}</strong><button aria-label={`Like ${project.title}`} onClick={event => { event.stopPropagation(); onLike(project.id); }}><Heart fill={project.liked ? 'currentColor' : 'none'}/></button></footer></div>
  </article>;
}

export default function ProjectsView({ projects, onLike, onBookmark, onOpen, isGuest = false }) {
  const [category, setCategory] = useState('all');
  const [batch, setBatch] = useState(null);
  const [batchQuery, setBatchQuery] = useState('');
  const [batchOpen, setBatchOpen] = useState(false);
  const matchingBatches = batchOptions.filter(option => option.label.toLowerCase().includes(batchQuery.toLowerCase().trim()));
  const visibleProjects = useMemo(() => projects.filter(project => {
    const matchesBatch = !batch || (
      Number(project.batch_year) === batch.year
      && String(project.semester || '') === batch.semester
    );
    return matchesCategory(project, category) && matchesBatch;
  }), [projects, category, batch]);

  return <section className="projects-view">
    <header className="projects-discover"><h1>Discover Innovation</h1><p>Explore groundbreaking projects. Get inspired and connect with creators.</p></header>
    <div className="project-filters" aria-label="Project categories">{categories.map(([id, label]) => <button key={id} className={category === id ? 'active' : ''} onClick={() => setCategory(id)}>{label}</button>)}</div>
    <div className={`project-batch-combobox ${batchOpen ? 'open' : ''}`}>
      <div className="project-batch-filter" onClick={() => setBatchOpen(true)}>
        <GraduationCap aria-hidden="true"/>
        <input role="combobox" aria-label="Select batch and semester" aria-expanded={batchOpen} aria-controls="batch-options" value={batchOpen ? batchQuery : (batch?.label || '')} placeholder="Select Batch" onFocus={() => { setBatchQuery(''); setBatchOpen(true); }} onBlur={() => setBatchOpen(false)} onChange={event => { setBatchQuery(event.target.value); setBatch(null); setBatchOpen(true); }}/>
        <ChevronDown className="project-batch-chevron" aria-hidden="true"/>
      </div>
      {batchOpen && <div className="project-batch-options" id="batch-options" role="listbox">
        <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => { setBatch(null); setBatchQuery(''); setBatchOpen(false); }}><Search/>All batches</button>
        {matchingBatches.map(option => <button type="button" role="option" aria-selected={batch?.id === option.id} key={option.id} onMouseDown={event => event.preventDefault()} onClick={() => { setBatch(option); setBatchQuery(option.label); setBatchOpen(false); }}><GraduationCap/>{option.label}</button>)}
        {!matchingBatches.length && <p>No matching batch</p>}
      </div>}
    </div>
    <div className="project-grid">{visibleProjects.map(project => <ProjectTile key={project.id} project={project} onLike={onLike} onBookmark={onBookmark} onOpen={onOpen} isGuest={isGuest}/>)}</div>
    {!visibleProjects.length && <p className="empty">No projects found in this category.</p>}
  </section>;
}
