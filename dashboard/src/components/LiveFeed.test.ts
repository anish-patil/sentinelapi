import type { LiveEvent } from '../types';
import { pushEvent } from './LiveFeed';

const ev = (id: string, type: LiveEvent['type'], clientIp: string, username: string): LiveEvent => ({ id, type, clientIp, username, at: '2026-12-02T10:00:00Z' });

test('repeats from one source collapse into one row that counts events and accounts', () => {
  let rows = pushEvent([], ev('1', 'LOGIN_FAILURE', '203.0.113.7', 'priya.s'));
  rows = pushEvent(rows, ev('2', 'LOGIN_FAILURE', '203.0.113.7', 'rahul.k'));
  rows = pushEvent(rows, ev('3', 'LOGIN_FAILURE', '203.0.113.7', 'priya.s'));
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ id: '3', count: 3, users: ['priya.s', 'rahul.k'] });
});

test('a different source or event type starts a new row, and the tape is capped', () => {
  let rows = pushEvent([], ev('1', 'LOGIN_FAILURE', '203.0.113.7', 'a.b'));
  rows = pushEvent(rows, ev('2', 'LOGIN_SUCCESS', '203.0.113.7', 'a.b'));
  rows = pushEvent(rows, ev('3', 'LOGIN_SUCCESS', '10.0.0.1', 'a.b'));
  expect(rows.map((r) => r.id)).toEqual(['3', '2', '1']);
  expect(pushEvent(rows, ev('4', 'LOGIN_FAILURE', '10.0.0.9', 'a.b'), 3).map((r) => r.id)).toEqual(['4', '3', '2']);
});
