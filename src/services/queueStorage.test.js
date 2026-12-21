import { beforeEach, describe, expect, it } from 'vitest';
import { callNextToken, estimateWaitMinutes, generateNextTokenNumber, getQueueInsights, getQueueStats, sortQueue, updateTokenStatus } from './queueStorage';

const queue = [
  { id: 'a', tokenNumber: 'ST-002', status: 'Waiting', createdAt: '2026-01-02T10:00:00Z', serviceType: 'Printing' },
  { id: 'b', tokenNumber: 'ST-003', status: 'Currently Serving', createdAt: '2026-01-01T10:00:00Z', serviceType: 'Binding' },
  { id: 'c', tokenNumber: 'ST-004', status: 'Waiting', createdAt: '2026-01-03T10:00:00Z', serviceType: 'Photocopy' },
];
describe('queue helpers', () => {
  it('sorts FCFS then token sequence', () => expect(sortQueue(queue).map((x) => x.id)).toEqual(['b', 'a', 'c']));
  it('generates a unique padded number after the highest token', () => expect(generateNextTokenNumber([{ tokenNumber: 'ST-001' }, { tokenNumber: 'ST-009' }])).toBe('ST-010'));
  it('computes status statistics', () => expect(getQueueStats(queue)).toEqual({ total: 3, waiting: 2, serving: 1, completed: 0 }));
  it('keeps one serving token when marking a token', () => expect(updateTokenStatus(queue, 'a', 'Currently Serving').filter((x) => x.status === 'Currently Serving')).toHaveLength(1));
  it('completes current and promotes the earliest waiting token', () => { const next = callNextToken(queue); expect(next.find((x) => x.id === 'b').status).toBe('Completed'); expect(next.find((x) => x.id === 'a').status).toBe('Currently Serving'); });
  it('returns a finite wait estimate', () => expect(estimateWaitMinutes(queue, queue[2])).toBeGreaterThan(0));
  it('puts approved priority tokens first and keeps their FCFS order', () => expect(sortQueue([{ ...queue[2], priorityApproved: true }, queue[0]]).map((x) => x.id)).toEqual(['c', 'a']));
  it('derives average wait and service time from timestamps', () => { const insight = getQueueInsights([{ createdAt: '2026-01-01T09:55:00Z', startedAt: '2026-01-01T10:00:00Z', completedAt: '2026-01-01T10:05:00Z' }]); expect(insight.averageServiceMinutes).toBe(5); expect(insight.averageWaitMinutes).toBe(5); });
});
