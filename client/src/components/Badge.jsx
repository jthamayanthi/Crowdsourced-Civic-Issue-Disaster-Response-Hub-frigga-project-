import { labelFor, SEVERITIES, STATUSES } from '../utils/format.js';

export const SeverityBadge = ({ value }) => <span className={`badge sev-${value}`}>{labelFor(SEVERITIES, value)}</span>;
export const StatusBadge = ({ value }) => <span className={`badge st-${value}`}>{labelFor(STATUSES, value)}</span>;
