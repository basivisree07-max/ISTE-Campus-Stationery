import { Link } from 'react-router-dom';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { formatWaitTime } from '../services/queueStorage';

function getStatusClass(status) {
  if (status === QUEUE_STATUSES.SERVING) return 'status-label status-serving';
  if (status === QUEUE_STATUSES.COMPLETED) return 'status-label status-completed';
  return 'status-label status-waiting';
}

function formatDateTime(isoString) {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function TokenCard({
  token,
  queuePosition,
  estimatedWaitMinutes,
  avgServiceMinutes,
}) {
  if (!token) {
    return (
      <div className="card empty-state">
        <h3>No Active Token Found</h3>
        <p>
          You haven&apos;t generated a queue token yet, or your previous session was cleared.
        </p>
        <Link className="button-link btn-primary" to="/generate">
          Generate a Token
        </Link>
      </div>
    );
  }

  return (
    <div className="card token-card">
      <div className="token-card-header">
        <div>
          <span className="token-caption">Your Token Number</span>
          <h2 className="token-number-large">{token.tokenNumber}</h2>
        </div>
        <span className={getStatusClass(token.status)}>{token.status}</span>
      </div>

      {token.status === QUEUE_STATUSES.SERVING && (
        <div className="notice notice-success">
          Your token is currently being served! Please proceed to the counter.
        </div>
      )}

      {token.status === QUEUE_STATUSES.WAITING && typeof queuePosition === 'number' && (
        <div className="notice notice-info">
          <div>
            <strong>Queue Position:</strong> #{queuePosition} in waiting queue (
            {queuePosition - 1 === 0
              ? 'You are next in line!'
              : `${queuePosition - 1} ${queuePosition - 1 === 1 ? 'person' : 'people'} ahead of you`}
            )
          </div>
          {typeof estimatedWaitMinutes === 'number' && (
            <div className="wait-estimate-line">
              <strong>Estimated Waiting Time:</strong>{' '}
              {queuePosition - 1 === 0
                ? 'Next up (0 mins)'
                : `${formatWaitTime(estimatedWaitMinutes)} (${queuePosition - 1} ahead × ${avgServiceMinutes} min avg)`}
            </div>
          )}
        </div>
      )}

      {token.status === QUEUE_STATUSES.COMPLETED && (
        <div className="notice">
          This token has been marked as completed. Need another service?{' '}
          <Link to="/generate">Generate a new token</Link>.
        </div>
      )}

      <div className="token-details-grid">
        <p>
          <strong>Student Name:</strong> {token.studentName}
        </p>
        <p>
          <strong>Student ID:</strong> {token.studentId}
        </p>
        <p>
          <strong>Department:</strong> {token.department}
        </p>
        {token.yearOfStudy && (
          <p>
            <strong>Year of Study:</strong> {token.yearOfStudy}
          </p>
        )}
        <p>
          <strong>Service Requested:</strong> {token.serviceType}
        </p>
        <p>
          <strong>Request Time:</strong> {formatDateTime(token.createdAt)}
        </p>
        {token.description && (
          <p className="token-description">
            <strong>Description:</strong> {token.description}
          </p>
        )}
      </div>
    </div>
  );
}
