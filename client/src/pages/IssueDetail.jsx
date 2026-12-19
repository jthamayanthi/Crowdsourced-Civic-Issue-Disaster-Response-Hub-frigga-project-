import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { issueApi, parseError } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { SeverityBadge, StatusBadge } from '../components/Badge.jsx';
import MapView from '../components/MapView.jsx';
import { CATEGORIES, STATUSES, labelFor, timeAgo } from '../utils/format.js';

export default function IssueDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    issueApi.get(id).then(setIssue).catch((e) => setError(parseError(e).message));
  }, [id]);

  if (error && !issue) return <p className="state error">{error}</p>;
  if (!issue) return <p className="state">Loading report…</p>;

  const isOwner = user && issue.reporter?._id === user.id;
  const isAdmin = user?.role === 'admin';

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(parseError(e).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    if (!window.confirm('Delete this report? This cannot be undone.')) return;
    run(async () => {
      await issueApi.remove(issue._id);
      navigate('/issues');
    });
  };

  return (
    <section className="page narrow">
      <Link to="/issues" className="muted">← Back to all reports</Link>
      <article className="card detail">
        <div className="issue-top">
          <h1>{issue.title}</h1>
          <SeverityBadge value={issue.severity} />
        </div>
        <p className="muted">{labelFor(CATEGORIES, issue.category)} · reported by {issue.reporter?.name || 'a citizen'} · {timeAgo(issue.createdAt)}</p>
        <p className="muted pin">📍 {issue.location.address}, {issue.location.city}</p>
        <p className="body-text">{issue.description}</p>
        <div className="row">
          <StatusBadge value={issue.status} />
          <button
            className={`vote ${issue.hasUpvoted ? 'on' : ''}`}
            disabled={!user || busy}
            onClick={() => run(async () => setIssue(await issueApi.upvote(issue._id)))}
            title={user ? 'Confirm this issue' : 'Log in to confirm issues'}
          >
            ▲ {issue.upvoteCount} confirmed
          </button>
        </div>

        {typeof issue.location.lat === 'number' && <MapView issues={[issue]} height={220} />}

        {isAdmin && (
          <label className="field inline">
            <span>Response status</span>
            <select value={issue.status} disabled={busy} onChange={(e) => run(async () => setIssue(await issueApi.update(issue._id, { status: e.target.value })))}>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        )}

        {error && <p className="error" role="alert">{error}</p>}
        {(isOwner || isAdmin) && (
          <div className="row">
            <Link className="btn btn-outline-dark" to={`/issues/${issue._id}/edit`}>Edit report</Link>
            <button className="btn btn-danger" onClick={remove} disabled={busy}>Delete report</button>
          </div>
        )}
      </article>
    </section>
  );
}
