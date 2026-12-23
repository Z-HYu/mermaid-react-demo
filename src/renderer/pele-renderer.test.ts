import assert from 'node:assert/strict';
import test from 'node:test';
import { PeleError } from 'pele';
import { EXAMPLES } from '../examples.ts';
import { renderPeleSvg } from './pele-renderer.ts';

test('Pele 能独立解析内置流程图，接受重复渲染', () => {
  for (const { source } of Object.values(EXAMPLES)) {
    const result = renderPeleSvg(source, 'test');
    assert.ok(result.startsWith('<svg'));
    assert.equal(renderPeleSvg(source, 'test'), result);
  }
});

test('Pele 输出禁用链接，保留图表内容', () => {
  const diagram = 'graph LR\nA --> B\nclick B "https://example.org"';
  const result = renderPeleSvg(diagram, 'test');
  assert.doesNotMatch(result, /href=|example\.org/);
});

test('超过 500 条边时返回引擎限制错误，不切换其他引擎', () => {
  const links = Array.from({ length: 501 }, (_, index) => `A${index} --> B${index}`);
  const source = ['flowchart LR', ...links].join('\n');
  assert.throws(() => renderPeleSvg(source, 'test'), (error: unknown) => (
    error instanceof PeleError && error.code === 'limit'
  ));
});

test('非法源码保留 Pele 解析错误', () => {
  assert.throws(() => renderPeleSvg('flowchart TD\nA --> B[', 'test'), PeleError);
});
