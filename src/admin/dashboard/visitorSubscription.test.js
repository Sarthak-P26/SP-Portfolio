import test from 'node:test';
import assert from 'node:assert/strict';
import { subscribeVisitorStats } from './visitorSubscription.js';

test('visitor subscriptions update live and detach together', () => {
  const callbacks = new Map(), stopped = [], values = [];
  const subscribe = (path, data, error) => {
    callbacks.set(path, { data, error });
    return () => stopped.push(path);
  };
  const close = subscribeVisitorStats(subscribe, value => values.push(value), () => assert.fail('Unexpected error'));
  callbacks.get('visitors/daily').data(null);
  assert.equal(values.length, 0);
  callbacks.get('visitors/total').data(0);
  callbacks.get('visitors/daily').data({ '2026-12-20': 1 });
  callbacks.get('visitors/total').data(1);
  assert.deepEqual(values.at(-1), { daily: { '2026-12-20': 1 }, total: 1 });
  close();
  callbacks.get('visitors/total').data(2);
  assert.equal(values.length, 3);
  assert.deepEqual(stopped, ['visitors/daily', 'visitors/total']);
});

test('visitor subscription errors stay visible until a new subscription', () => {
  const callbacks = new Map(), values = [];
  let errors = 0;
  const close = subscribeVisitorStats((path, data, error) => {
    callbacks.set(path, { data, error });
    return () => {};
  }, value => values.push(value), () => errors++);
  callbacks.get('visitors/daily').error();
  callbacks.get('visitors/total').error();
  callbacks.get('visitors/daily').data({});
  callbacks.get('visitors/total').data(0);
  assert.equal(errors, 1);
  assert.equal(values.length, 0);
  close();
});
