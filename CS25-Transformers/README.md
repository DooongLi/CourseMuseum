# CS 25 · Transformers United V6
[Stanford 2026 春季课表](https://web.stanford.edu/class/cs25/) · 打开 index.html 离线阅读。
slides 目录按课表顺序保存 PDF。第 3、7 讲没有原版幻灯片，使用自编导读和整讲字幕。各讲署名见正文。所有算例、自测和推导均为补充学习材料。
修改 source 和 assets 后在本目录用安装 KaTeX 的 Node 运行 `node scripts/build.cjs .` 和 `node scripts/check.cjs .`。

## 课件来源

- [第 1 讲](https://drive.google.com/file/d/153Gu4BIfpnn6jj6WmXlsyD7kv702zcrB/view)
- [第 2 讲](https://drive.google.com/file/d/1bF5Yfzf-FG5iNIAgsXn2DwVD3l3ymvZW/view)
- [第 4 讲](https://drive.google.com/file/d/1dxdC76Rk_o6UEd5AqhHjp0rapsxYOR6j/view)
- [第 5 讲](https://drive.google.com/file/d/1NXeTjVrvZdESyUbyh2ayrEVxhNatuFiN/view)
- [第 6 讲](https://drive.google.com/file/d/1-YIOa5Yal4RCjAsV-0tnW_NNDGbY1GTo/view)
- [第 8 讲](https://drive.google.com/file/d/10Doblrt3Le_FpbVQoMP0DbuCIO3rtWPW/view)
- [第 9 讲](https://drive.google.com/file/d/1mwRSslwZUCph1Au-9tY3ZJPrjXTnbAxm/view)

## 视频讲解与校正

“单页”在课件下显示中英字幕。“连续”中点“字幕对照”，左侧滚动课件，右侧阅读整讲。滚动字幕会暂停跟随，点“跟随本页”可重新定位。翻到需要调整的页面，在右边选“设为本页开头”，校正按视频保存在当前浏览器。第 1 页从开头开始。点击时间跳到原视频，也可下载中英文本。

英文来自 Stanford 2026 年对应课程的 YouTube 文字稿。中文经机器翻译、规则校订和重点句人工复核。页码结合原稿、视频时间和关键词估算，跳页或板书时请结合前后文阅读。正文中的“课堂回放”链接对应补充内容的原始讲解。

source/videos.json 保存视频、页码锚点和人工改译。bilingual.js 包含可直接离线使用的英文、中文与时间。修改文稿后执行常规构建不会覆盖字幕。处理新录音与重做分页请参阅仓库 .agents/skills/course-slides-site。
