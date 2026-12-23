import { useEffect, useState } from 'react';
import { useDebounce } from 'ahooks';
import { renderFlowchart, type Diagram } from './render-flowchart';
import type { Mode, Theme } from './flow-theme';

interface LastResult {
  source: string;
  theme: Theme;
  mode: Mode;
  diagram?: Diagram;
  error?: string;
}

function describeError(error: unknown) {
  if (!(error instanceof Error)) return '无法解析当前流程图，请检查源码。';
  if ('code' in error && error.code === 'limit') return '流程图超过 Pele 的渲染限制，请减少节点或连线。';
  if ('line' in error && typeof error.line === 'number' && error.line > 0) {
    return `第 ${error.line} 行附近有语法错误，请检查括号、引号和连线。`;
  }
  const line = error.message.match(/(?:on |at )line (\d+)/i)?.[1];
  if (line) return `第 ${line} 行附近有语法错误，请检查括号、引号和连线。`;
  return error.message.slice(0, 180);
}

export function useFlowchart(source: string, mode: Mode = 'codex', theme: Theme = 'dark', isActive = true) {
  const stableSource = useDebounce(source, { wait: 280 });
  const [result, setResult] = useState<LastResult>();
  useEffect(() => {
    if (!isActive) return;
    const controller = new AbortController();
    const { signal } = controller;
    const request = { source: stableSource, mode, theme };
    if (!stableSource.trim()) {
      setResult(request);
      return;
    }
    renderFlowchart(stableSource, { mode, theme, signal })
      .then(diagram => {
        if (!signal.aborted) setResult({ ...request, diagram });
      })
      .catch((reason: unknown) => {
        if (signal.aborted) return;
        const error = describeError(reason);
        setResult(last => {
          const canReuse = last?.mode === mode && last.theme === theme;
          return { ...request, error, diagram: canReuse ? last.diagram : undefined };
        });
      });
    return () => controller.abort();
  }, [stableSource, mode, theme, isActive]);

  const isPending = result?.source !== source || result.mode !== mode || result.theme !== theme;
  const error = isPending ? undefined : result?.error;
  const isSameRenderer = result?.mode === mode && result.theme === theme;
  const diagram = isSameRenderer ? result.diagram : undefined;
  return { diagram, isPending, error, canExport: Boolean(diagram && !error && !isPending) };
}
