import { QUEUE_STATUSES } from '../data/sampleQueue';

function getStatusClass(status) {
  if (status === QUEUE_STATUSES.SERVING) return 'status-label status-serving';
  if (status === QUEUE_STATUSES.COMPLETED) return 'status-label status-completed';
  return 'status-label status-waiting';
}

function formatStudentDisplay(name = '', id = '', mask = false) {
  if (!mask) {
    return `${name} (${id})`;
  }
  const parts = name.trim().split(/\s+/);
  const maskedName =
    parts.length > 1
      ? `${parts[0]} ${parts[parts.length - 1][0]}.`
      : name;
  const maskedId =
    id.length > 4 ? `${id.slice(0, 4)}***` : '***';
  return `${maskedName} (${maskedId})`;
}

export default function QueueTable({
  items = [],
  showActions = false,
  maskStudentInfo = false,
  emptyMessage = 'No queue entries available.',
  onServeToken,
  onCompleteToken,
}) {
  if (items.length === 0) {
    return (
      <div className="card empty-state">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="queue-table">
        <thead>
          <tr>
            <th>Token #</th>
            <th>Student</th>
            <th>Department</th>
            <th>Service Type</th>
            <th>Status</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isServing = item.status === QUEUE_STATUSES.SERVING;
            const isCompleted = item.status === QUEUE_STATUSES.COMPLETED;

            return (
              <tr
                key={item.id}
                className={isServing ? 'row-serving' : undefined}
              >
                <td>
                  <strong>{item.tokenNumber}</strong>
                </td>
                <td>
                  {formatStudentDisplay(
                    item.studentName,
                    item.studentId,
                    maskStudentInfo
                  )}
                </td>
                <td>{item.department}</td>
                <td>{item.serviceType}</td>
                <td>
                  <span className={getStatusClass(item.status)}>
                    {item.status}
                  </span>
                </td>
                {showActions && (
                  <td className="action-buttons-cell">
                    <button
                      type="button"
                      disabled={isServing || isCompleted}
                      onClick={() => onServeToken && onServeToken(item.id)}
                    >
                      Mark Serving
                    </button>
                    <button
                      type="button"
                      disabled={isCompleted}
                      onClick={() => onCompleteToken && onCompleteToken(item.id)}
                    >
                      Mark Completed
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
