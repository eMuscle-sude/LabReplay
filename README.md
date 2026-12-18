# 实验回放 · LabReplay 3.0

在本机导入实验方案、现场记录和仪器曲线，按测量段和电极复盘。点击曲线点、饱和带或证据编号即可回查原始行。网页和 MCP 共同读写本地工作区。

## 10 分钟复现

准备 Python 3.11，在项目根目录运行。网页和规则引擎仅用标准库，无需硬件、密钥或前端构建。

```sh
python -B -X utf8 -m labreplay demo-init
python -B -X utf8 -m labreplay serve --port 8765
```

打开 [本机工作台](http://127.0.0.1:8765/)。如端口占用，改用 `--port 8766` 并访问终端打印的地址。按 Ctrl+C 停止服务。

1. 在「批次复盘」点击各段数据，核对 CSV 行号、开测时刻和原始日志。红色带表示严格下限，阴影仅表示整段范围，定性观察单独显示。空值不补零，缺失处断线。
2. 在「实时采集」新建探索批次或使用演示副本。选择操作类型，填写原话，在附加参数中填入不同的录入值与卡面值。查看系统拦截，裁决后打开原始草稿与确认记录。更正需指定原事件编号。
3. 在「跨批对照」切换批次。检测器档位、单位或扫描窗口不一致或不明确时，只比较趋势。路演模式提供四步导航。
4. 在「盲测与导入」拖入三文件、单张科研 CSV 或单份旧版 JSON。支持 UTF-8、UTF-8 BOM 与 GB18030。核对通用 CSV 横轴和主数值列。匿名模式隐藏目录名，文件正文仍需事先脱敏。撤回演练不改原件，也不会发布为最新报告。

演示材料在 [数据说明](科研实验记录与批次复盘_演示数据/README_数据说明.md) 中有来源与处理说明，浓度经过缩放，不能用于配液。重复初始化沿用已有批次，`demo-init --force` 生成带新编号的独立副本。可用 `--source-dir` 指定包含三个批次目录的 inputs 路径。

## AStudio 和报告

在另一个终端运行以下命令。MCP 适配器以本机已验证的 1.26.0 为参考。

```sh
python -m pip install -r requirements.txt
python -B -X utf8 -m labreplay generate-mcp-config
python -B -X utf8 -m labreplay package-skill
python -B -X utf8 -m labreplay analyze batch_01_intervention --export
```

在 AStudio 导入本机生成的 `workspace/labreplay-mcp.json` 和 `workspace/lab-replay-skill.zip`。配置含本机路径，换电脑后重新生成。选择 Spark-X2.6，执行项目初始化，确认能发现 7 个工具。可试问「复盘当前批次，分段核对方案，列出证据缺口并导出可回查的报告」。工作台每 1.5 秒检查更新。

- 通过 `import_batch` 新建或导入，通过 `log_event` 和 `confirm_event` 记录与裁决，查询进度只调用 `get_batch_state`。独立的松果服务可按授权提供照片和同图 OCR，仓库不含设备服务和凭据。
- `analyze_batch` 生成分析快照，`compare_batches` 判断可比性，`export_report` 核对引用、快照和常见违规表述。核验基于规则，研究者仍需复核语义、因果与文献。可选 MAP 二审仅提供接口，默认不发送图片。
- 网页点击「导出 H5」下载当前报告。没有模型报告时，网页与 CLI 可生成明确标注的规则报告。每次导出在 `workspace/batches/<批次>/reports/<运行编号>/` 生成 `report.html`、`report.md` 和 `result.json`。浏览器可离线打开 HTML。
- `LABREPLAY_WORKSPACE` 可指定独立工作区，MCP 和网页应使用同一位置。保留源副本、照片、审计记录与历史分析。报告可能内嵌现场原图及原文，分享前先做隐私审查。服务只绑定本机回环地址。

## 验证

安装 MCP 后执行项目测试。测试使用临时工作区、真实 stdio 会话和本机随机端口，视觉二审使用模拟应答，不调用硬件或外部模型。

```sh
python -B -X utf8 -m unittest discover -s tests -p "test_*.py" -v
```

核心包位于 `labreplay/`，前端位于 `labreplay/static/`，工作流见 [Skill](skills/lab-replay/SKILL.md)。旧版 JSON 是时序回归夹具，独立硬件测试和内部参赛材料不随本仓库分发。
