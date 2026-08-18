import { useEffect, useMemo, useState } from 'react';
import { CheckSquare, ChevronRight, Rocket, Search, Settings, Square, Trash2, X } from 'lucide-react';

export default function HistoryView({ history, filter, setFilter, onOpen, onRemove, onRemoveMany, onClear }) {
  const [query, setQuery] = useState('');
  const [managing, setManaging] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const visibleHistory = useMemo(() => history.filter(item => {
    const category = item.tags?.[0] || 'Other';
    const matchesFilter = filter === 'All' || category === filter;
    const searchText = `${item.title} ${item.tagline || ''} ${item.description} ${category}`.toLowerCase();
    return matchesFilter && searchText.includes(query.trim().toLowerCase());
  }), [filter, history, query]);

  useEffect(() => {
    const historyIds = new Set(history.map(item => item.id));
    setSelectedIds(current => current.filter(id => historyIds.has(id)));
  }, [history]);

  const toggleSelected = id => {
    setSelectedIds(current => current.includes(id)
      ? current.filter(selectedId => selectedId !== id)
      : [...current, id]);
  };

  const leaveManagement = () => {
    setManaging(false);
    setSelectedIds([]);
  };

  const removeSelected = () => {
    onRemoveMany(selectedIds);
    leaveManagement();
  };

  const allVisibleSelected = visibleHistory.length > 0
    && visibleHistory.every(item => selectedIds.includes(item.id));

  const toggleAllVisible = () => {
    const visibleIds = visibleHistory.map(item => item.id);
    setSelectedIds(current => allVisibleSelected
      ? current.filter(id => !visibleIds.includes(id))
      : [...new Set([...current, ...visibleIds])]);
  };

  return (
    <section className="history-view" aria-label="Watch history">
      <div className="history-main-column">
        <div className="history-section-title">
          <h2>Recently View Projects</h2><ChevronRight aria-hidden="true" />
        </div>

        <div className="history-list">
          {visibleHistory.map(item => {
            const selected = selectedIds.includes(item.id);
            const activate = () => managing ? toggleSelected(item.id) : onOpen(item.id);
            return (
            <article className={`history-card${selected ? ' selected' : ''}`} key={item.id} role="button" tabIndex="0" aria-pressed={managing ? selected : undefined} onClick={activate} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } }}>
              <div className="history-thumbnail">{item.image ? <img src={item.image} alt="" /> : <Rocket aria-hidden="true" />}</div>
              <div className="history-copy"><h3>{item.title}</h3><p>{item.tagline || item.description}</p></div>
              {managing
                ? <span className="history-select" aria-hidden="true">{selected ? <CheckSquare /> : <Square />}</span>
                : <button className="history-delete" aria-label={`Remove ${item.title} from history`} onClick={event => { event.stopPropagation(); onRemove(item.id); }}><Trash2 /></button>}
            </article>
          )})}
          {!visibleHistory.length && <div className="history-empty"><Rocket /><h3>No projects found</h3><p>{history.length ? 'Try another filter or search term.' : 'Projects you view will stay here for 24 hours.'}</p></div>}
        </div>
      </div>

      <aside className="history-tools" aria-label="History tools">
        <label><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="search History" /></label>
        <div className="history-actions">
          {managing ? <>
            <button onClick={toggleAllVisible} disabled={!visibleHistory.length}><CheckSquare />{allVisibleSelected ? 'Deselect all' : 'Select all'}</button>
            <button className="remove-selected" onClick={removeSelected} disabled={!selectedIds.length}><Trash2 />Remove selected ({selectedIds.length})</button>
            <button onClick={leaveManagement}><X />Done</button>
          </> : <>
            <button onClick={onClear} disabled={!history.length}><Trash2 />Clear all History</button>
            <button onClick={() => setManaging(true)} disabled={!history.length}><Settings />Manage History</button>
          </>}
        </div>
      </aside>
    </section>
  );
}
