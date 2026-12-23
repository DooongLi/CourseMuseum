# 新课程模板

在临时目录准备 Node、KaTeX、Python、pypdfium2 和 Pillow。PowerPoint 可用 LibreOffice 转 PDF。按课表显式列出文件顺序。以下命令中 SKILL 是本技能绝对路径，SITE 是新站路径。

```sh
python3 "$SKILL/scripts/prepare.py" "$SITE" lecture1.pdf lecture2.pdf
cp -R "$SKILL/assets" "$SKILL/scripts" "$SITE/"
```

prepare.py 会生成 slides、pages、source/decks.json 和 source/pages.txt。核对裁切、特殊字体、公式、页序和重复页。记录 source/coverage.md，逐讲列出知识点覆盖的文件页段、来源、署名与缺页。网页标题与本地进度由 source/meta.json 的 id、code、title、credit 字符串控制，id 含课程和学期。

source/notes.txt 使用一行一个元素。井号起讲，@ 加 PDF 页码起小节，竖线分隔元数据。B 编号引用背景。展示公式以等号空格开头，按顺序编号 F01 等，下一行用感叹号给出解释。行内公式用美元符号。每讲末行放一道自测和答案。示例片段如下。

```text
#采样|Sampling|用抛硬币理解样本均值。|01　基础
@2 两次独立采样|B01|Mean
记录两次抛掷中正面出现的次数。
= \bar x=(x_1+x_2)/2
! 两次观测的均值|正面记 1，反面记 0。
? 两次都是正面时均值是多少？|1。
```

source/appendix.txt 按 @B01 标题、@F01 标题分块，分别写背景和推导。source/walkthroughs.txt 的每个 @F01 标题后至少两行，写可复算的例题。公式编号与正文次序一致。模板依赖 KaTeX，可用 KATEX_PATH 指定其绝对入口。

```sh
node "$SITE/scripts/build.cjs" "$SITE"
node "$SITE/scripts/check.cjs" "$SITE"
```

已有课程复用其构建脚本，查明是否自动复制 paired.js、paired.css 和 bilingual.js。脚本先于 app.js 加载。更新 source 与 assets，重建根目录。遇到自定义实验、附录和布局，保留定制实现，仅接入 pairedReader.mount、sync、close 及回放链接。入口在 file 协议下不应依赖 fetch 或 CDN。
