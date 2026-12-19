import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useIssues from '../hooks/useIssues.js';
import useDebounce from '../hooks/useDebounce.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { issueApi, parseError } from '../services/api.js';
import IssueCard from '../components/IssueCard.jsx';
import MapView from '../components/MapView.jsx';
import Pagination from '../components/Pagination.jsx';
import { CATEGORIES, SEVERITIES, STATUSES } from '../utils/format.js';

const initial = { q: '', category: '', severity: '', status: '', sort: 'newest', mine: false, page: 1 };

export default function Issues() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(initial);
  const [notice, setNotice] = useState('');
  const q = useDebounce(filters.q);

  const params = useMemo(() => {
    const p = { limit: 9, page: filters.page, sort: filters.sort };
    if (q) p.q = q;
    ['category', 'severity', 'status'].forEach((k) => filters[k] && (p[k] = filters[k]));
    if (filters.mine) p.mine = 'true';
    return p;
  }, [q, filters]);

  const { data, pagination, loading, error, replaceItem } = useIssues(params);

  // Reset to page 1 whenever the search text changes
  useEffect(() => setFilters((f) => ({ ...f, page: 1 })), [q]);

  const change = (key) => (e) =>
    setFilters((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value, page: key === 'sort' ? f.page : 1 }));

  const upvote = async (issue) => {
    try {
      replaceItem(await issueApi.upvote(issue._id));
    } catch (err) {
      setNotice(parseError(err).message);
    }
  };

  const active = ['q', 'category', 'severity', 'status'].some((k) => filters[k]) || filters.mine;

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Live Issue Map</h1>
          <p className="muted">Real-time civic reports and response status.</p>
        </div>
        <Link className="btn btn-primary" to="/report">Report an Issue</Link>
      </div>

      <MapView issues={data} height={340} />

      <form className="filters card" onSubmit={(e) => e.preventDefault()} aria-label="Filter issues">
        <input type="search" placeholder="Search title, description or place" value={filters.q} onChange={change('q')} aria-label="Search" />
        <select value={filters.category} onChange={change('category')} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={filters.severity} onChange={change('severity')} aria-label="Severity">
          <option value="">Any severity</option>
          {SEVERITIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={filters.status} onChange={change('status')} aria-label="Status">
          <option value="">Any status</option>
          {STATUSES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select value={filters.sort} onChange={change('sort')} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="popular">Most confirmed</option>
        </select>
        {user && (
          <label className="check"><input type="checkbox" checked={filters.mine} onChange={change('mine')} /> My reports</label>
        )}
        {active && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters(initial)}>Clear filters</button>}
      </form>

      {notice && <p className="error" role="alert">{notice}</p>}
      {loading && <p className="state">Loading reports…</p>}
      {error && <p className="state error" role="alert">{error}</p>}
      {!loading && !error && data.length === 0 && (
        <p className="state">{active ? 'No reports match these filters. Try clearing them.' : 'No reports yet. Report the first issue in your area.'}</p>
      )}

      <div className="issue-grid">
        {data.map((i) => <IssueCard key={i._id} issue={i} canVote={Boolean(user)} onUpvote={upvote} />)}
      </div>
      <Pagination pagination={pagination} onChange={(page) => setFilters((f) => ({ ...f, page }))} />
    </section>
  );
}
