import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import IssueForm from '../components/IssueForm.jsx';
import { issueApi, parseError } from '../services/api.js';

export default function IssueFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!id) return;
    issueApi.get(id).then(setInitial).catch((e) => setError(parseError(e).message)).finally(() => setLoading(false));
  }, [id]);

  const submit = async (body) => {
    setBusy(true);
    setError('');
    setFieldErrors({});
    try {
      const saved = id ? await issueApi.update(id, body) : await issueApi.create(body);
      navigate(`/issues/${saved._id}`);
    } catch (e) {
      const parsed = parseError(e);
      setError(parsed.message);
      setFieldErrors(parsed.fields);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="state">Loading report…</p>;

  return (
    <section className="page narrow">
      <h1>{id ? 'Edit your report' : 'Report an issue'}</h1>
      <p className="muted">Clear details and an exact location help responders act faster.</p>
      {error && <p className="error banner" role="alert">{error}</p>}
      <IssueForm initial={initial} onSubmit={submit} busy={busy} serverErrors={fieldErrors} submitLabel={id ? 'Save changes' : 'Submit report'} />
    </section>
  );
}
