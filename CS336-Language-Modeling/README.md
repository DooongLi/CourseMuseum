# CS336 · 从零构建语言模型

双击 [index.html](index.html) 离线阅读。保留整个目录，学习进度保存在浏览器本地。使用 ⌘ K 或 Ctrl K 搜索，点击公式旁的推导链接查看例题。

[Stanford 2026 春季课表](https://cs336.stanford.edu/) · Percy Liang 与 Tatsunori Hashimoto · [官方讲义仓库](https://github.com/stanford-cs336/lectures)

- lectures 保存原始材料。第 1、2、6、7、10、12、13、14、17 讲的 PDF 为源码静态排版，包含行号及可解析的本地插图。在线演示、外链和执行环境请参阅官方说明。第 2 讲录制版另见 lectures/var/traces/lecture_02_recording.json。
- slides 与 pages 存放对照材料。source/coverage.md 记录页段。中文导读、补充推导、例题与实验均为学习辅助材料。官网未列出第 18、19 讲的课件。
- 阅读无需安装依赖。编辑 source 下的 notes.txt、appendix.txt、walkthroughs.txt 或 assets 后，在本目录使用安装了 KaTeX 的 Node.js 执行以下命令。也可设置 KATEX_PATH 指向本地 KaTeX 入口。

```sh
node scripts/build.cjs .
node scripts/check.cjs .
```

仅在原课件变化时需要重做页图。scripts/code.py 使用 macOS 字体和 ReportLab，scripts/prepare.py 使用 pypdfium2、Pillow。生成到独立目录，核对页码映射后再合入。

```sh
python3 scripts/code.py code-pdf
python3 scripts/prepare.py new-site $(ls lectures/lecture_??.pdf code-pdf/lecture_??.pdf | sort -t_ -k2n)
```
