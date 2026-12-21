import { describe, expect, it } from 'vitest';
import { QUEUE_STATUSES, type QueueToken } from '@/src/data/sampleQueue';
import { callNextToken, estimateWaitMinutes, generateNextTokenNumber, getQueueStats, sortQueue, updateTokenStatus } from '@/src/services/queueStorage';

const queue: QueueToken[] = [
  { id: 'a', tokenNumber: 'ST-002', studentName: 'A Student', studentId: 'A2', department: 'CS', yearOfStudy: '1st Year', serviceType: 'Printing', status: QUEUE_STATUSES.WAITING, createdAt: '2026-01-02T10:00:00Z' },
  { id: 'b', tokenNumber: 'ST-003', studentName: 'B Student', studentId: 'B3', department: 'CS', yearOfStudy: '1st Year', serviceType: 'Binding', status: QUEUE_STATUSES.SERVING, createdAt: '2026-01-01T10:00:00Z' },
  { id: 'c', tokenNumber: 'ST-004', studentName: 'C Student', studentId: 'C4', department: 'CS', yearOfStudy: '1st Year', serviceType: 'Photocopy', status: QUEUE_STATUSES.WAITING, createdAt: '2026-01-03T10:00:00Z' },
];

describe('queue service', () => {
  it('sorts FCFS with token sequence as a tie breaker', () => expect(sortQueue(queue).map((token) => token.id)).toEqual(['b', 'a', 'c']));
  it('generates the next unique zero-padded number from the highest token', () => expect(generateNextTokenNumber(queue)).toBe('ST-005'));
  it('computes status counts', () => expect(getQueueStats(queue)).toEqual({ total: 3, waiting: 2, serving: 1, completed: 0 }));
  it('enforces one serving token', () => expect(updateTokenStatus(queue, 'a', QUEUE_STATUSES.SERVING).filter((token) => token.status === QUEUE_STATUSES.SERVING)).toHaveLength(1));
  it('completes the current token and promotes the earliest waiting token', () => { const updated = callNextToken(queue); expect(updated.find((token) => token.id === 'b')?.status).toBe(QUEUE_STATUSES.COMPLETED); expect(updated.find((token) => token.id === 'a')?.status).toBe(QUEUE_STATUSES.SERVING); });
  it('estimates wait from tokens ahead and not from the student own service', () => expect(estimateWaitMinutes(queue, queue[2])).toBe(18));
});
