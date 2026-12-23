export const EXAMPLES = {
  'agent-loop': {
    name: 'Agent Loop · 工具调用',
    source: `flowchart TD
    A[用户发送消息] --> B[Runtime 初始化 Agent]
    B --> C[加载 System Prompt、历史消息、可用工具]
    C --> D[构建 LLM Request]

    D --> E[调用大模型]
    E --> F{模型输出内容}

    F -->|最终回答| G[流式输出回答]
    G --> H[结束本次 Run]

    F -->|Function Call| I[解析工具名称和参数]
    I --> J[查找已注册的工具]
    J --> K[执行一个或多个工具]

    K --> L[获取 Function Response]
    L --> M[写入 Session 上下文]

    M --> N{检查循环条件}
    N -->|继续执行| D
    N -->|需要用户确认| O[暂停并等待用户输入]
    N -->|达到限制| P[禁用业务工具并强制总结]
    N -->|工具已直接回答| H

    O -->|Resume| D
    P --> G

    K -.工具执行进度.-> Q[AG-UI 事件流]
    G -.文本增量.-> Q`,
  },
  'review': {
    name: '代码评审 · 条件分支',
    source: `flowchart TD
    A[提交代码] --> B[运行自动化检查]
    B --> C{检查结果}
    C -->|通过| D[发起评审]
    C -->|失败| E[修改代码]
    E --> B
    D --> F{评审结论}
    F -->|批准| G[合并到主分支]
    F -->|需修改| E
    G -.通知.-> H[项目成员]`,
  },
  'request': {
    name: '缓存读取 · 横向布局',
    source: `flowchart LR
    A[收到请求] --> B{缓存命中}
    B -->|是| C[返回数据]
    B -->|否| D[查询数据库]
    D --> E[更新缓存]
    E --> C
    D -.耗时.-> F[监控服务]`,
  },
};

export type ExampleId = keyof typeof EXAMPLES;
