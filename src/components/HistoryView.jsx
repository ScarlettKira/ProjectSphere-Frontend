import { useMemo, useState } from 'react';
import { ChevronRight, Rocket, Search, Settings, Trash2 } from 'lucide-react';

const initialHistory = [
  { id: 1, title: 'Neural Network Data Visualizer', category: 'AI', description: 'Designing a mobile application to track and encourage...' },
  { id: 2, title: 'Eco-Predictor', category: 'AI', description: 'Machine learning models predicting local climate anomalies using open-source...' },
  { id: 3, title: 'Aero-Drone V2', category: 'Robotics', description: 'A lightweight, energy-efficient drone chassis designed for rapid urban...' },
  { id: 4, title: 'Nebula UI Kit', category: 'UI/UX', description: 'A comprehensive design system focusing on spatial interfaces and glassmorphic...' },
];

export default function HistoryView({ filter, setFilter }) {
  const [history, setHistory] = useState(initialHistory);
  const [query, setQuery] = useState('');

  const visibleHistory = useMemo(() => history.filter(item => {
    const matchesFilter = filter === 'All' || item.category === filter;
    const searchText = `${item.title} ${item.description} ${item.category}`.toLowerCase();
    return matchesFilter && searchText.includes(query.trim().toLowerCase());
  }), [filter, history, query]);

  return (
    <section className="history-view" aria-label="Watch history">
      <div className="history-main-column">
        <div className="history-section-title">
          <h2>Recently View Projects</h2><ChevronRight aria-hidden="true" />
        </div>

        <div className="history-list">
          {visibleHistory.map(item => (
            <article className="history-card" key={item.id}>
              <div className="history-thumbnail"><Rocket aria-hidden="true" /></div>
              <div className="history-copy"><h3>{item.title}</h3><p>{item.description}</p></div>
              <button className="history-delete" aria-label={`Remove ${item.title} from history`} onClick={() => setHistory(items => items.filter(entry => entry.id !== item.id))}><Trash2 /></button>
            </article>
          ))}
          {!visibleHistory.length && <div className="history-empty"><Rocket /><h3>No projects found</h3><p>Try another filter or search term.</p></div>}
        </div>
      </div>

      <aside className="history-tools" aria-label="History tools">
        <label><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="search History" /></label>
        <div className="history-actions">
          <button onClick={() => setHistory([])} disabled={!history.length}><Trash2 />Clear all History</button>
          <button onClick={() => document.querySelector('.history-filters button')?.focus()}><Settings />Manage History</button>
        </div>
      </aside>
    </section>
  );
}
