import assert from 'node:assert/strict';
import test from 'node:test';
import type { LayoutData } from 'mermaid';
import { insetArrows, prepareNodes } from './flow-geometry.ts';

test('分支节点参与矩形布局，保留原有业务分类和子图', () => {
  const nodes: LayoutData['nodes'] = [
    { id: 'a', isGroup: false, shape: 'diamond', cssClasses: 'pending' },
    { id: 'b', isGroup: true, shape: 'rect' },
    { id: 'c', isGroup: false, shape: 'circle' },
  ];
  const before = structuredClone(nodes);
  prepareNodes(nodes);
  assert.equal(nodes[0].shape, 'rect');
  assert.ok(nodes[0].cssClasses?.split(' ').includes('pending'));
  assert.deepEqual(nodes.slice(1), before.slice(1));
});

test('双向边按线段方向缩进，保留 ELK 计算的原始坐标', () => {
  const points = [{ x: 0, y: 0 }, { x: 30, y: 40 }, { x: 64, y: 40 }];
  const before = structuredClone(points);
  const edge = insetArrows({ points, arrowTypeStart: 'arrow_point', arrowTypeEnd: 'arrow_point' });
  assert.deepEqual(edge.points, [{ x: 4.8, y: 6.4 }, { x: 30, y: 40 }, { x: 56, y: 40 }]);
  assert.deepEqual(points, before);
});

test('零长度和极短线段不产生 NaN 或倒置的箭头', () => {
  for (const x of [0, 2, 8]) {
    const points = [{ x: 0, y: 0 }, { x, y: 0 }];
    assert.deepEqual(insetArrows({ points, arrowTypeEnd: 'arrow_point' }).points, points);
  }
  const points = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
  assert.equal(insetArrows({ points, arrowTypeEnd: 'arrow_point' }).points[1].x, 9);
  assert.deepEqual(insetArrows({ points, arrowTypeEnd: 'arrow_circle' }).points, points);
});
