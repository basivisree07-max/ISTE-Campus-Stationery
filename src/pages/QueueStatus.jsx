import { useEffect, useState } from 'react';
import QueueTable from '../components/QueueTable';
import { QUEUE_STATUSES } from '../data/sampleQueue';
import { loadQueue, sortQueueFCFS } from '../services/queueStorage';

export default function QueueStatus() {
  const [queue, setQueue] = useState(() => loadQueue());
  const [filter, setFilter] = useState('Active');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const syncFromStorage = () => setQueue(loadQueue());
    window.addEventListener('queue-updated', syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      window.removeEventListener('queue-updated', syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, []);

  const serving = queue.filter(
    (item) => item.status === QUEUE_STATUSES.SERVING
  );
  const waiting = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.WAITING)
  );
  const completed = sortQueueFCFS(
    queue.filter((item) => item.status === QUEUE_STATUSES.COMPLETED)
  );

  const filterCounts = {
    Active: serving.length + waiting.length,
    Waiting: waiting.length,
    Completed: completed.length,
    All: queue.length,
  };

  let filteredItems = [];
  if (filter === 'Active') {
    filteredItems = [...serving, ...waiting];
  } else if (filter === 'Waiting') {
    filteredItems = waiting;
  } else if (filter === 'Completed') {
    filteredItems = completed;
  } else {
    filteredItems = [...serving, ...waiting, ...completed];
  }

  const query = searchQuery.trim().toLowerCase();
  if (query) {
    filteredItems = filteredItems.filter(
      (item) =>
        item.tokenNumber.toLowerCase().includes(query) ||
        item.department.toLowerCase().includes(query) ||
        item.serviceType.toLowerCase().includes(query)
    );
  }

  return (
    <div>
      <h1>Queue Status</h1>
      <p className="page-subtitle">
        Live queue ordered first-come, first-served. Completed tokens are separated from the active waiting queue.
      </p>

      <div className="filter-bar">
        <div className="filter-tabs" role="tablist" aria-label="Queue filter">
          {Object.keys(filterCounts).map((option) => (
            <button
              key={option}
              type="button"
              className={filter === option ? 'btn-primary' : ''}
              onClick={() => setFilter(option)}
            >
              {option} ({filterCounts[option]})
            </button>
          ))}
        </div>

        <input
          type="search"
          className="search-input"
          placeholder="Search token #, department, or service..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search queue"
        />
      </div>

      <QueueTable
        items={filteredItems}
        showActions={false}
        maskStudentInfo={true}
        emptyMessage={`No ${filter.toLowerCase()} tokens match your view.`}
      />
    </div>
  );
}
