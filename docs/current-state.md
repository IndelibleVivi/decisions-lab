# 当前状态

更新时间：2026-11-14。

- **日常阅读桌已接入源码**：原实验 D 新增静态可用的[阅读桌](studio.md#阅读桌)，支持手工材料、三态条件、必要/推翻关系、原判断与假设比较、出处回看、浏览器保存/重开、撤回及 JSON/Markdown 导出。原研究会话保留。推演不调用模型，不自动判断原文真伪或开放材料是否充分；浏览器资料不进入本地研究 workspace 或构建。当前为本地源码能力，尚无生产采用收益或公开部署证据。

- **材料 × 待核实提示实验已完成**：[独立 CLI、题本与方法](../experiments/inquiry-framing/README.md)提供八组新题、两世界、两重复及四条件。[11-07 实采](../experiments/inquiry-framing/pilot-2026-11-07.md)完成官方 Luna 144 次 HTTP200、128/128 个业务终局，API failure／missing／uncertain／本机重试均为 0。充分材料下两组首次查询均为 0/32；缺关键事实时无警告 0/32、有警告 16/32，查询交互为 +50 个百分点。四格错误终局为 8／2／10／8，不能把警告或查询当作通用修复。逐题差异、原始记录审计和冻结报告复算已完成；调用封套已关闭。专用两轮 workflow 复用原生 collector，未增加 Studio 研究类型或公开部署。

- **反证调查台及三条件续采已完成**：[原创题本与方法](../experiments/counterevidence/README.md)在既有 E2 / Studio 中支持六类来源核查任务、三种读取条件及逐样本轨迹。模型只看初始材料和已揭示证据，有限 oracle 的额外信息分开解释。[11-06 中止记录](../experiments/counterevidence/pilot-2026-11-06.md)保持；[11-07 续采](../experiments/counterevidence/continuation-2026-11-07.md)新增 92 次 HTTP200，继承原 15 次成功和 1 次 HTTP503，无重试／fallback。72 个 planned episodes 均有终局记录，含 1 个旧 API failure，missing 为 0。immediate／adaptive／full 总损失为 69／54／58；adaptive 与 full 的终局动作逐样本相同，读取 36／40 次、原生调用 60／24 次，不能据材料成本推出 API 成本优势。原始记录逐项核对，逐轮 prepare、终局报告和配对比较复算一致；本机 Studio 派生研究保留旧研究并通过历史解释器复现。跨日期与有限机制限制见报告；没有公开部署。

- **本地研究会话已接入源码**：[研究台](studio.md)直接延伸原首页的实验 D，支持 E1/E2/E3 设计、冻结、离线控制、原生证据导入、逐样本检查、结论/反例、重开、派生和研究包。历史解释器复现与当前重分析分别留存；研究状态只在本机，不进入静态站。measurement 与显式 scientific pairing 保留数值误差、原生身份、来源和不同信号语义。研究台仍只在本机保存证据；10-30 的独立 E3 实采见下文，没有发布或部署。
- **Schema 反例与来源核查已贯通**：[新题本](../experiments/schema-inquiry/README.md)复用文档生成器与 E2 原生回合，在原研究台内勾选字段、搜索最小反例、冻结并检视来源轨迹。默认 3 组无共同最优行动，加入现行条款字段后剩不可得来源 1 组；字段是合成 oracle，不是模型抽取。[10-30 Luna 实采](../experiments/schema-inquiry/pilot-2026-10-30.md)完成 48 次请求、32/32 episodes：按需与全部读取均无错误承诺，各暂缓 4 次，总损失均值 1.75／2.75，精确控制 1.25。按需使用更多模型请求，在不可得证据上仍有无效查询。真实原始记录与账户计量保留本机；nested usage 汇总修复后另存重分析，冻结报告和损失不变。
- **E3 来源和数值修正已接入源码**：新工作流显式 `projection_revision: 2`，短 quote 须唯一绑定目标现行状态，错误实体／版本与歧义摘录拒绝；普通和 gold Decimal 使用同一无损文本。已有无 revision 记录按 v1 回放、导入和离线控制，不跨 revision 直接比较。此修正尚未做新的 E3 provider 实验，不更改下方首轮实测。
- **研究方向已重新对齐**：[研究主线](research-programme.md)将项目目标明确为可持续研究模型输出意义、证据与下游决定的实验工作台。保留日期来源、原生类型与完整失败分母的优势；下一阶段从静态答案推进连续取证，再连接 typed DAG、公开资料迁移和采用研究。
- **主动取证源码与首次实采已完成**：[E2 环境](../experiments/active-evidence/README.md)拥有 7 family／16 worlds、四种同输入对照、myopic／多步 oracle 与原生逐轮 prepare/apply/replay。[10-28 日期实验](../experiments/active-evidence/pilot-2026-10-28.md)完成 Clef 60、Flash 64、Mammoth free 60 次原生请求，全部 HTTP200，96/96 episodes 无 API failure／missing。prior/family 等权总损失 1.257143／1.571429／1.257143，myopic 为 1.4；Flash 的不可得证据查询与无信息条件过度暂缓解释差距。实验提供完整有限假设表和精确后验，只支持 planning fidelity，不证明开放取证或生产效用。没有续跑旧角色 missing、改账户配置或生产接线。
- **类型化依赖链已接入源码**：[E3 Typed DAG](../experiments/typed-dag/README.md)贯通原生 Clairic 抽取→Decimal→原生 decision，支持完整原文、字段与来源三路径及 gold-stage 干预。schema 不充分配对、实体／版本／缺失值分别诊断，原生记录复用现有 parser/collector；[10-30 首次实采](../experiments/typed-dag/pilot-2026-10-30.md)完成 Clairic＋官方 Luna 的 126 次请求、112/112 终局样本，无 API failure／missing。direct 和 gold retrieval 为 14/14，fields/source 为 10/14；普通 quote 全部未通过前缀校验，gold calculation 的额外错误伴随等值 Decimal 格式变化，限制与原始结果一并保留。等 token 摘要与公开资料迁移尚未实现。
- **跨实验比较的语义保留已修复**：角色专用报告与 ledger 共用 scorer，合法语义错误 0.5、unsafe 1、guard 和 retained failure loss 完整保留到比较；自定义失败代价不一致会拒绝。通用与主动取证 compare 都直接显示两侧 synthetic/imported/collector 来源，未知保持 null，不认证 live 调用。既有日期结果不改写。

- **Luna 原生补测已完成**：[独立日期报告](../experiments/provider-pilot/luna-followup-2026-10-24.md)保留新设计、130 次 HTTP200／174 问、三世界 MAE 0.0333333 与原始函数 2/32；首轮隐私失败不改写。全部 Luna 请求已停止。2026-10-25 操作者决定保留 OpenAI 分组强制 ZDR 关闭，以便后续使用 Luna，撤销原定采集后恢复的要求；其他分组和禁止训练／公开 prompt 的设置保持。此次是采用决定更新，没有重新核查账户 UI 或新增调用。没有调用 ChatGPT 订阅或 Nous。
- **角色题本与部分实测已完成**：[独立说明](../experiments/decision-roles/README.md)拥有四类 16 worlds、三表示、两重复及同输入 policy；新 `research role-scenarios/role-report` 复用 api-lab/collector，分别计算 retained loss、完整 planned 分母、unsafe 与 guard 拒绝。五条件计划 480 attempts，已采集 384 次且全 HTTP200；Jev/Luna/Mammoth 各 96 次完成，Clef/Flash 各 48 次，剩余 96 因本机 Keychain 凭据读取失败未发送，保留 checkpoint，不是日免费限额。原设计及原始响应保留，历史 block 保留未发送；不能将新源码直接冒充旧 freeze 的续采条件，恢复前需核查源与原设计；私人项目 mapping 与真实输入不进入公开题本。

- **首轮原生实验已完成有界采集**：[协议与实测](../experiments/provider-pilot/README.md#实测结果)记录 541 attempts、533 HTTP 200、6 个隐私路由 404、2 个保留且未重发的 uncertain。Clef／Flash／OR Jev／OR Mammoth 各 126 次正式尝试；Clairic 14 次正式请求。Luna／Mercury 没有正式结果，保留 planned missing。三世界数值题、16 原始函数及变体、7 个 typed cases 都按冻结设计逐次评分；不是排行榜、生产验收或总体校准证据。两项执行修订和中断恢复均如实记录；原始响应、manifest 和账户观察不进入 Git 或站点。
- **原生接线与研究基础设施已验证**：[方法与命令](research-infrastructure.md)提供oracle构念控制、显式trial/replicate、planned/missing、只读legacy账本、api-lab/Clairic有界collector、四类分组生成器、配对比较与少簇限制。api-lab 已贯通 CF Clef／Flash 和 OR 原生 Decisions，OR 新请求默认使用本轮可调用的 Mammoth free；evaluator `api-capabilities/3` 处理 OR 声明的两位小数舍入，保留原值及旧评价，不放宽其他路线。规则编译→穷举→最小反例→修复及版本探针仍是离线synthetic/导入路径；首轮没有测模型修复收益或缓存收益。collector 保留 bytes、失败耗时和 uncertain，输入估算不提供账单硬上限。
- **API 能力依据已整理**：[10-22 定向核查](../research/2026-10-22/README.md)记录 16 项来源、8 条变化，核对 OpenAI reference／SDK 差异、Jev 原生图片标准和多题 context、Clairic 表示族、Live 与 Clef-Omni 条件。历史 census 与既有增量保留日期，不重新核价。
- **能力研究有明确入口**：[7 个能力方向](api-capabilities.md)与[可查询索引](../catalog/capabilities.json)连接来源、假设、对照、指标和本地覆盖。规则编译、概率组合、视觉 criteria 的离线 `api-lab` 已实现原生多题请求、导入、独立评分与快照 replay；首轮仅实测文本固定 subset，视觉与其余完整方向仍无 live 结果。历史题本保留 NOT_RUN authoring 状态。新日期的旧 12 probes 是设计修订，不是本轮已执行的原生契约预检。

- **研究可读**：首期日期快照、23 个实体、21 个项目、171 条来源索引与 6 项研究已整理；不是所有来源在本轮重新审查。
- **定向更新已整理**：[10-15 增量](../research/2026-10-15/README.md)记录 30 条来源、12 条变化，覆盖 Jev 1.14、OpenAI Decisions 文档／SDK 差异及 Cloudflare、Fastino、Upstage。历史快照保留，未重查全量目录。
- **Clairic 增量已整理**：[10-20 调查](../research/2026-10-20/README.md)记录 8 项官方来源、7 项变化；原始 schema 和官方示例固定 revision，四条 Cloudflare 路线的标价按本轮日期记录。旧增量可以用 catalog 的 `--date` 查询。
- **类型化输出工具与首轮采集已完成**：[方法章](typed-values.md)和[三组实验](../experiments/typed-values/README.md)包含缺失值、提取后计算及上下文损失、区间评估。`examples.json` 的 7 个原创草案、编辑答案和 authoring NOT_RUN 状态保留，真实 Clairic 运行独立记录；14 次正式请求的 48 fields 均可解析，38/44 个有真值字段严格匹配，缺失日期存在两次错实体填值。三路径使用确定性 baseline，该历史运行没有第二个模型；独立 E3 串行 DAG 现由自己的实验说明拥有，未倒写旧成绩；少量 estimate 不提供总体校准。span 约定仍未核定。独立 CLI 的离线准备、demo、导入与 replay 均保留。
- **玩法可探索**：[20 种配方](playbook.md)按六组组织，每项给输入、选项、现成项目、第一步与失败方式；两项已有离线实验，其余是接入提案。项目来源各自标日期，原创玩法不冒充上游已有功能。
- **历史可复算**：随包 1,000 个案例、4,000 条概率记录的复算与基准结果一致，14 项作者汇总核对一致。原始输入不随项目分发。
- **离线实验已实现**：25 个原创合成 next-action 用例、确定性 baseline、含错误和 unknown 的 demo、记录与完整性校验 replay。
- **next-action API adapter 候选**：TypeSafe Jev 与 OpenAI Decisions 原生 contract；继续固定 `jev-1.13.0` / `gpt-6-luna` 的现有文本 Choice profile。增量文档不自动启用 Box、图像、cache 或新版模型。文档核对与 mock 测试不等于真实 API 可用，live 推理未运行。
- **阅读站源码已更新**：40 页从 Markdown/catalog 构建；日期实验及材料 × 待核实提示页面进入显式 allowlist，运行记录保持排除。首屏粒子作品和标题直接操控保留；下方由像素卡带、稀疏信号场、PLAY 招牌轮播和自托管字体构成。unknown 从编号动作中独立出来，ok／unknown／refusal／error 的文字、画面与结果读数同步；后两类为明确标注的离线示例，没有选中动作或实际请求，不产生概率与 confidence。分类、搜索、fragment、任务 JSON 复制、项目入口、概率示意、历史矩阵与三例练习均保留。下方共享暂停联动招牌、图标、信号场和实验动态；减少动态、后台、离屏停止，静态选路与读数仍可操作。无 Canvas／JavaScript 保留各自可用的静态阅读路径。仍为本地构建产物，未部署；客观验证与 owner 视觉接受分别报告。
- **生产接入未开始**：有界合成实验已有真实结果，角色旧 block 仍保留 missing；当前关口是修正后的 E3 独立实测、来源不可得时的停止机制，以及公开资料效度。表示敏感性、schema 盲点与缺失值错误继续分别研究。私人上下文旁路需要单独确定输入边界，没有自动执行、日续跑、充值或部署。

命令以 [README](../README.md)、[next-action 说明](../experiments/next-action/README.md)、[typed-values 说明](../experiments/typed-values/README.md)和 [API 能力实验说明](../experiments/api-capabilities/README.md)为准。不要将 source、测试、真实推理或生产状态混为一谈。
