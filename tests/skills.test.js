import test from 'node:test';
import assert from 'node:assert/strict';
import { publishedSkillProjection, publishedSkillUpdates, sortSkillGroups } from '../src/shared/skills.js';

const groups = [
  { id: 'ungrouped', name: 'Individual skills', published: false, order: 0, items: [
    { id: 'react', name: 'React', published: true, order: 0 },
    { id: 'hidden', name: 'Hidden skill', published: false, order: 1 }
  ] },
  { id: 'grouped', name: 'Data Science', published: true, order: 1, items: [
    { id: 'python', name: 'Python', note: 'Data work', published: true, order: 0 }
  ] },
  { id: 'hidden-group', name: 'Private', published: false, order: 2, items: [
    { id: 'secret', name: 'Secret skill', published: true, order: 0 }
  ] }
];

test('publishes each visible skill as an individual record with optional group metadata', () => {
  const result = publishedSkillProjection(groups);
  assert.deepEqual(Object.keys(result), ['ungrouped_react', 'grouped_python']);
  assert.equal(result.ungrouped_react.groupName, '');
  assert.equal(result.ungrouped_react.legacyKey, 'ungrouped/react');
  assert.equal(result.grouped_python.groupName, 'Data Science');
  assert.equal(result.grouped_python.name, 'Python');
});

test('removes stale and hidden skills from the public projection', () => {
  const updates = publishedSkillUpdates({ old: { name: 'Old' }, ungrouped_hidden: { name: 'Hidden' } }, groups);
  assert.equal(updates['publicSkills/old'], null);
  assert.equal(updates['publicSkills/ungrouped_hidden'], null);
  assert.equal(updates['publicSkills/ungrouped_react'].name, 'React');
});

test('loads legacy group objects in display order while keeping nested skill IDs', () => {
  const result = sortSkillGroups({ a: { name: 'B', order: 2, items: { item: { name: 'Second', order: 2 } } }, b: { name: 'A', order: 1, items: {} } });
  assert.deepEqual(result.map(group => group.name), ['A', 'B']);
  assert.equal(result[1].items[0].id, 'item');
});
