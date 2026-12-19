import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { alertApi } from '../services/api.js';
import useIssues from '../hooks/useIssues.js';
import MapView from '../components/MapView.jsx';
import { SeverityBadge } from '../components/Badge.jsx';
import { timeAgo } from '../utils/format.js';
import demoAlerts from '../data/demoAlerts.js';

const features = [
  { tone: 'blue', icon: '👥', title: 'Crowdsourced Reports', text: 'Report issues like floods, potholes, or emergencies.' },
  { tone: 'teal', icon: '📍', title: 'Live Map Tracking', text: 'View real-time reports and response status.' },
  { tone: 'coral', icon: '🚨', title: 'Instant Alerts', text: 'Get notified about nearby disasters and updates.' },
  { tone: 'saffron', icon: '🤝', title: 'Community Support', text: 'Volunteer or donate to help affected areas.' },
  { tone: 'green', icon: '🛡️', title: 'Government Collaboration', text: 'Work together for faster and efficient response.' },
];

export default function Home() {
  const { data: issues, loading, error } = useIssues({ limit: 6 });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    alertApi.list().then((a) => setAlert(a[0] || demoAlerts[0])).catch(() => setAlert(demoAlerts[0]));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Crowdsourced <span>Civic Issue &amp; Disaster Response</span> Hub</h1>
          <p>Together, we can build safer, smarter and more responsive communities.</p>
          <div className="row">
            <Link className="btn btn-primary btn-lg" to="/report">Report an Issue</Link>
            <Link className="btn btn-outline btn-lg" to="/resources#donate">♥ Support Relief Efforts</Link>
          </div>
        </div>
        <p className="tagline">Report. Help. Recover.</p>
      </section>

      <section className="features" aria-label="What CivicConnect offers">
        {features.map((f) => (
          <div key={f.title} className={`feature tone-${f.tone}`}>
            <span className="feature-icon" aria-hidden="true">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </section>

      <section className="home-grid">
        <div className="card">
          <div className="card-head">
            <h2>📍 Live Issue Map</h2>
            <Link className="btn btn-ghost btn-sm" to="/issues">View Full Map →</Link>
          </div>
          <div className="map-split">
            <MapView issues={issues} height={260} />
            <ul className="mini-list">
              {loading && <li className="muted">Loading reports…</li>}
              {error && <li className="error">{error}</li>}
              {!loading && !error && issues.length === 0 && <li className="muted">No reports yet. Be the first to report an issue.</li>}
              {issues.slice(0, 3).map((i) => (
                <li key={i._id}>
                  <Link to={`/issues/${i._id}`}>
                    <strong>{i.title}</strong>
                    <SeverityBadge value={i.severity} />
                    <span className="muted">{timeAgo(i.createdAt)} · {i.location.city}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="side">
          <div className={`alert-box sev-${alert?.severity || 'critical'}`}>
            <div className="card-head">
              <h2>⚠️ Disaster Alert</h2>
              {alert && <span className={alert.demo ? 'live demo' : 'live'}>{alert.demo ? 'Demo' : '● Live'}</span>}
            </div>
            {alert ? (
              <>
                <p><strong>{alert.title}.</strong> {alert.message}</p>
                <Link className="btn btn-danger btn-sm" to="/alerts">View Details →</Link>
              </>
            ) : (
              <p className="muted">No active alerts right now.</p>
            )}
          </div>
          <div className="card">
            <h2>⚡ Quick Actions</h2>
            <div className="quick">
              <Link className="q-report" to="/report">✏️<span>Report Issue</span></Link>
              <Link className="q-volunteer" to="/resources#volunteer">💙<span>Volunteer</span></Link>
              <Link className="q-donate" to="/resources#donate">🤲<span>Donate</span></Link>
              <Link className="q-safety" to="/resources#safety">📖<span>Safety Tips</span></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>A Safer Community, A Stronger Tomorrow</h2>
          <p>Be the change. Report issues, support others, and help your community recover.</p>
        </div>
        <Link className="btn btn-outline btn-lg" to="/register">Join the Movement →</Link>
      </section>
    </>
  );
}
