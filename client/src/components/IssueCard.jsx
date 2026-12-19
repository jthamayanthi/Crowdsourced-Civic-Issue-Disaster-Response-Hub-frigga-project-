import { Link } from 'react-router-dom';
import { SeverityBadge, StatusBadge } from './Badge.jsx';
import { timeAgo, labelFor, CATEGORIES } from '../utils/format.js';

export default function IssueCard({ issue, onUpvote, canVote }) {
  return (
    <article className="issue-card">
      <div className="issue-top">
        <Link to={`/issues/${issue._id}`} className="issue-title">{issue.title}</Link>
        <SeverityBadge value={issue.severity} />
      </div>
      <p className="muted">{labelFor(CATEGORIES, issue.category)} · {timeAgo(issue.createdAt)}</p>
      <p className="muted pin">📍 {issue.location.address}, {issue.location.city}</p>
      <p className="clamp">{issue.description}</p>
      <div className="issue-bottom">
        <StatusBadge value={issue.status} />
        <button
          className={`vote ${issue.hasUpvoted ? 'on' : ''}`}
          onClick={() => onUpvote?.(issue)}
          disabled={!canVote}
          title={canVote ? 'Confirm this issue' : 'Log in to confirm issues'}
          aria-pressed={issue.hasUpvoted}
        >
          ▲ {issue.upvoteCount}
        </button>
      </div>
    </article>
  );
}
