# MedPaper-Daily · 医学文献日报

检索近期医学文献，从摘要中挑选代表句，生成带有 PubMed 原文入口的阅读清单。

Literature digest with local extractive summarization.

**v0.2**　按 PMID 合并题录，支持待精读和已读筛选，并提供 RIS 导出。 [查看更新记录](CHANGELOG.md)

Deduplicate records by PMID, track reading status locally and export RIS citations.

![界面预览](preview.png)

## 开始使用

1. 下载本目录，保留文件相对位置，双击 index.html。
2. 使用内置样例或按 example.csv 表头导入 UTF-8 CSV。调整筛选后点击「应用」。
3. 导出结果并检查。请勿提交敏感信息或原始研究文件。

## v0.2 操作示例

1. 将一篇文献标为「待精读」，切换阅读状态筛选。刷新后若浏览器允许本地存储，该标记会保留。重新点击同一标记可以清除。
2. 选择「导出 RIS 题录」保存当前筛选结果。RIS 含标题、期刊、发表年份、PMID 和链接，正式引用前请在来源核对作者、卷期和 DOI。
3. 选择「保存 Markdown 日报」生成带阅读状态的笔记。联网检索含摘要的记录后，笔记也包含自动摘句。

**处理规则**　同一 PMID 优先保留第一条含摘要的记录，否则保留首条。阅读标记仅在本浏览器保存 PMID 与状态，不会同步到其他设备。仅对当前加载的题录应用筛选。网页端自动摘句和可选 Python 本地模型功能相互独立。

## 数据与方法

Europe PMC · CAR-T 题录快照 · 2026-12-23。

通过 [Europe PMC](https://europepmc.org/RestfulWebService) 搜索 MED 题录，日期窗口按 UTC 的首次发表日期过滤。内置样例从 CAR-T 检索结果中保留不晚于快照日期的题录，不打包论文摘要。在线最多 30 条，使用词频向量余弦相似度选取两句英文原文，可能遗漏限定条件。可用本地模型生成中文阅读提示，详见下文。

浏览器联网可能受跨域或网络限制，可使用随附快照或按模板导入。仅在点击联网检索时向公开接口发送查询条件，不上传 CSV。

## 可选的本地 AI 日报

安装 Python 3.10+ 后运行 `python daily.py --term CAR-T --days 7`，生成按日期命名的 Markdown 题录。可通过系统任务计划程序每日运行。默认不会配置后台任务。

如已在本机 Ollama 部署模型，追加 `--model 本地模型名`，程序会把 Europe PMC 返回的公开摘要发至 127.0.0.1 的 Ollama 生成中文阅读提示。仅使用本地模型，不使用云端模型。模型内容需对照原文复核，未配置时仅输出题录。


## 验证

安装 Node.js 20 或更新版本后运行 `node test.cjs`。无需安装 npm 依赖。

## Quick start

Open index.html in a modern browser. Try the bundled example or import a UTF-8 CSV with the same columns. Use the export button to save results. No install is needed for the offline demo. Research and education only. Do not use identifiable records or make clinical decisions from these outputs.
