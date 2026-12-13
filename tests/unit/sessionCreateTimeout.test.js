import { coalesceInflight } from '../../lib/inflight.js';

// Mirrors server.js withTimeout (not exported: server.js starts the app on import).
const withTimeout = (p, ms, label) => Promise.race([
  p,
  new Promise((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
]);

describe('session creation timeout', () => {
  test('a newContext that never settles does not wedge later creates for that user', async () => {
    const creations = new Map();
    const hung = new Promise(() => {}); // browser killed mid-newContext

    await expect(
      coalesceInflight(creations, 'booko', () => withTimeout(hung, 20, 'newContext')),
    ).rejects.toThrow('newContext timed out');

    expect(creations.has('booko')).toBe(false);
    await expect(coalesceInflight(creations, 'booko', async () => 'fresh')).resolves.toBe('fresh');
  });
});
