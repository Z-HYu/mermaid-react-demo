export function getFlowSource(input: string) {
  const fence = input.trim().match(/^\x60{3}(?:mermaid)?\s*\n([\s\S]*?)\n?\x60{3}$/i);
  const source = (fence?.[1] ?? input).trim();
  if (!source) throw new Error('输入 Mermaid 流程图源码即可预览。');
  if (source.length > 50_000) throw new Error('流程图源码超过 50,000 字符。');
  if (/%%\s*\{/.test(source) || /^---/.test(source)) {
    throw new Error('请移除图内初始化配置，用工作台切换布局和主题。');
  }
  const header = source.replace(/^\s*%%[^\n]*$/gm, '').trimStart();
  if (!/^(flowchart|graph)\b/i.test(header)) {
    throw new Error('仅支持以 flowchart 或 graph 开头的 Mermaid 流程图。');
  }
  return source;
}
