import { useMemo, useState } from 'react';
import { ChevronRight, Rocket, Search, Settings, Trash2 } from 'lucide-react';

export default function HistoryView({ history, filter, setFilter, onOpen, onRemove, onClear }) {
  const [query, setQuery] = useState('');

  const visibleHistory = useMemo(() => history.filter(item => {
    const category = item.tags?.[0] || 'Other';
    const matchesFilter = filter === 'All' || category === filter;
    const searchText = `${item.title} ${item.tagline || ''} ${item.description} ${category}`.toLowerCase();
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
            <article className="history-card" key={item.id} role="button" tabIndex="0" onClick={() => onOpen(item.id)} onKeyDown={event => { if (event.key === 'Enter') onOpen(item.id); }}>
              <div className="history-thumbnail">{item.image ? <img src={item.image} alt="" /> : <Rocket aria-hidden="true" />}</div>
              <div className="history-copy"><h3>{item.title}</h3><p>{item.tagline || item.description}</p></div>
              <button className="history-delete" aria-label={`Remove ${item.title} from history`} onClick={event => { event.stopPropagation(); onRemove(item.id); }}><Trash2 /></button>
            </article>
          ))}
          {!visibleHistory.length && <div className="history-empty"><Rocket /><h3>No projects found</h3><p>{history.length ? 'Try another filter or search term.' : 'Projects you view will stay here for 24 hours.'}</p></div>}
        </div>
      </div>

      <aside className="history-tools" aria-label="History tools">
        <label><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="search History" /></label>
        <div className="history-actions">
          <button onClick={onClear} disabled={!history.length}><Trash2 />Clear all History</button>
          <button onClick={() => document.querySelector('.history-filters button')?.focus()}><Settings />Manage History</button>
        </div>
      </aside>
    </section>
  );
}
