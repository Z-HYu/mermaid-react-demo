import assert from 'node:assert/strict';
import test from 'node:test';
import { getFlowSource } from './flow-source.ts';

test('可粘贴带围栏的流程图，保留回路和中文标签的声明顺序', () => {
  const source = '%% example\nflowchart TD\n  A -->|继续| B\n  B --> A';
  assert.equal(getFlowSource(['```mermaid', source, '```'].join('\n')), source);
  assert.equal(getFlowSource('graph LR; A --> B'), 'graph LR; A --> B');
});

test('不允许图内指令覆盖应用初始化配置', () => {
  assert.throws(() => getFlowSource('%%{init: {}}%%\ngraph TD\nA-->B'));
  assert.throws(() => getFlowSource('---\nconfig: {}\n---\nflowchart TD\nA-->B'));
});

test('拒绝空输入、非流程图和超长输入', () => {
  assert.throws(() => getFlowSource(' '));
  assert.throws(() => getFlowSource('sequenceDiagram\nA->>B: hi'));
  assert.throws(() => getFlowSource('flowchart LR\n' + 'a'.repeat(50_000)));
});
