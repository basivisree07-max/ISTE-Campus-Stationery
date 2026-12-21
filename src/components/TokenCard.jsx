import { Link } from 'react-router-dom';

export default function TokenCard({ token, position, wait }) {
  if (!token) return <div className="card empty-state"><h2>No active token</h2><p>You do not have a token in this browser.</p><Link className="button-link" to="/generate">Request a token</Link></div>;
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(token.createdAt));
  return <article className="card token-card"><div className="token-heading"><p className="eyebrow">Your queue token</p><span className={`status-badge ${token.status === 'Completed' ? 'completed' : token.status === 'Currently Serving' ? 'serving' : 'waiting'}`}>{token.status}</span></div><strong className="large-token">{token.tokenNumber}</strong>
    <div className="detail-grid">{[['Student', token.studentName], ['Student ID', token.studentId], ['Department', token.department], ['Year', token.yearOfStudy], ['Service', token.serviceType], ['Requested', date]].filter(([, value]) => value).map(([label, value]) => <p key={label}><strong>{label}</strong><br />{value}</p>)}</div>
    {token.description && <p>{token.description}</p>}{token.status === 'Waiting' && <p className="position-callout">Position #{position} in line · About {wait} min</p>}{token.status === 'Currently Serving' && <p className="position-callout">Please proceed to the counter.</p>}
  </article>;
}
