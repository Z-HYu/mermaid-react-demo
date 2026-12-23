import assert from 'node:assert/strict';
import test from 'node:test';
import { zoomAt } from './viewport.ts';

test('以鼠标为中心缩放时指向的图内坐标不变', () => {
  const view = { x: 55, y: -40, scale: 0.5 };
  const next = zoomAt(view, 2, 0.1, 90, 120);
  assert.equal((90 - view.x) / view.scale, (90 - next.x) / next.scale);
  assert.equal((120 - view.y) / view.scale, (120 - next.y) / next.scale);
});

test('缩放达到上下限后仍能恢复原始比例', () => {
  const start = { x: 0, y: 0, scale: 1 };
  const min = zoomAt(start, 0.01, 0.1);
  const max = zoomAt(min, 100, 0.1);
  assert.equal(min.scale, 0.1);
  assert.equal(max.scale, 5);
  assert.deepEqual(zoomAt(max, 1 / max.scale, 0.1), start);
});
