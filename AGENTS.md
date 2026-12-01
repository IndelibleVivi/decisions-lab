# Decisions Lab · 仓库契约

这是决策模型的研究、契约比较与可复现实验项目。中文是正文主语言，标识符与接口字段保留原文。

## 真源与目录分工

| 路径 | 职责 |
| --- | --- |
| `README.md`, `README.en.md` | 读者入口、已支持能力、命令与限制 |
| `docs/research-programme.md`, `docs/current-state.md` | 研究目标、阶段门槛、当前覆盖与状态 |
| `docs/{api-capabilities,typed-values,research-infrastructure,studio,playbook}.md` | 各研究家族方法、CLI/collector 规范与 Studio 操作/隐私边界 |
| `catalog/`, `research/` | 结构化模型/路线/来源/玩法索引，以及按日期保留的调查快照（`NOT_RUN` 与历史事实不自动改写） |
| `decision_lab/` | 实验 CLI、evaluators、collection/ledger/comparison 与 loopback-only `studio_server.py` |
| `experiments/` | 原创合成题本、协议与各专题 `README.md` |
| `site/`, `tools/` | 阅读站源码与生成构建器；`_site/` 与 `docs/projects.md` 为生成物，不手改 |

## 核心边界与研究契约

- **不泄漏真值与隔离证据**：题本真值、gold、实际 world、未揭示观察与本地评分不得进入 provider 请求体。严格区分合成示例、离线导入、HTTP 模拟与真实 provider 运行，以及业务 `none`/`abstain` 与 API `unknown`/`refusal`/失败。
- **默认离线与授权边界**：默认无网络，测试与 CI 严禁使用真实凭据或调用模型；live 采集需要明确选择的模型、输入、凭据与调用预算。`studio_server.py` 仅绑定 loopback（使用 Host/Origin/session token）且无 provider transport。
- **隐私、字体与构建规则**：原始聊天、私人项目映射、runs、原始响应、账户计量、凭据与连续性留在 Git 外或忽略目录，不提交也不进入站点。`tools/build_site.py` 只按显式 allowlist 构建；为配合 Studio CSP，Markdown 表格对齐由构建器转为外部 CSS class（`check_site.py` 拒绝内联样式）。保留 `site/fonts/`（OFL-1.1）的版权与许可随构建分发。
- **许可边界**：条款以 `LICENSING.md` 为准；第三方材料保留原条款，不被项目默认许可覆盖。

## 验证与 CI

```bash
python3 tools/check.py
python3 tools/check.py --core-only
```
- 完整检查需 `requirements-site.txt` 与 Node.js 22+（纯逻辑测试不需要 npm 包）；provider CI 只调用此入口，不运行模型或部署。源码以 Python 3.11+ 标准库为主。
- 站点交互/布局改动需在真实浏览器中检查桌面与移动端渲染；模型判断仅是建议，实验不执行外部变更。

## 文档触发

- 修改 CLI、记录格式、失败语义或能力时，同步更新 `README.md` / `README.en.md`、对应 `docs/*.md` / `experiments/*/README.md` 与 `docs/current-state.md`，并检查相对链接、日期与事实投影一致性。
