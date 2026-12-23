# 录课处理

在独立的可写工作目录运行。先从课程官网进入视频列表，核对年份、主讲人、讲题和片头。特别检查发布顺序、跨年合辑、未发布讲和额外嘉宾。每讲使用独立 key。保留 source/videos.json，顺序按课件，每项包含 key、id、title、anchors 和 corrections。anchors 为按页递增的 [文件页码, 起始秒数]，首页默认 0。corrections 以合句后的起始秒字符串为键，值是人工校订的中文。

## 字幕

优先验证上传的英文轨。临时运行 yt-dlp 先列轨，再只下载字幕。下例按实际轨道改语言。srt/vtt 是格式优先级。简中自动轨单独尝试。若遇限流，停止密集重试。

```sh
uv run --with yt-dlp yt-dlp --skip-download --list-subs --js-runtimes node "$URL"
uv run --with yt-dlp yt-dlp --skip-download --write-subs --sub-langs en-US --sub-format srt/vtt --js-runtimes node -o '%(id)s.%(ext)s' "$URL"
python3 "$SKILL/scripts/import_subs.py" "$KEY" "$ID" "$FILE"
```

若无可用文件，或需要整批读取文字稿，创建 manifest.json，键为 key，值为含 id 和 title 的对象。安装 playwright-core 和 Chrome 后运行以下命令。可追加 key 仅重试缺失项。脚本用临时浏览器读取英文界面的公开文字稿，无需用户凭据。检查面板语言、讲名、首尾句、最大空档与视频时长。面板起点只有秒级精度，不虚构精确的结束时间。无文字稿时记录缺口。

```sh
node "$SKILL/scripts/panel.cjs" manifest.json
```

## 翻译与复核

确认 KEY.panel.json 中 id 与 cues 匹配后，使用经过核对的中文轨或翻译英文。可使用本地 CTranslate2、sentencepiece 和解压后的 Argos Translate 英中模型。脚本把相邻半句合并，保留首句时间。KEY.pairs.json 保存 id 和 groups，每项为 [秒, 英文, 中文]。同名缓存存在时脚本跳过，换视频或更换模型应切换工作目录。

```sh
python3 "$SKILL/scripts/translate.py" "$MODEL" "$KEY"
python3 "$SKILL/scripts/align.py" "$SITE"
```

校订至少分两轮。先按英文语境、术语表和课件查机器误译、空白、重复字、乱码、数字及专名，再连读上下句。留意 Transformer、token、tensor、score、agent 等词，检查公式正负号和省略主语。短句先看上下文再改。把确认过的译文写入 corrections，重跑 align.py，再检查源文全文无遗漏、无顺序颠倒。polish.py 只做首轮规则处理。

## 分页与回查

核对 source/pages.txt 的文件页号，从录音中的图表说明、例子和术语切换找到对应页，写入 anchors。优先修订长章节、代码页、首尾、章节切换和连续展开页。align.py 按锚点切分，再用词频、顺序和段长约束分配。跳过的页面和单句跨页时允许共用相邻讲解。检查大幅偏离的区段并增补锚点，切勿把估算表述成精确翻页事件。

按讲次读取原笔记与字幕。模板 notes.txt 可写一行“〔回放 787〕课堂补充内容”，数字为本讲秒数，渲染后链接到当前讲对应录像。一次只说明一个可核查的例子或边界。核对片段前后至少两句，修正原总结中过强的判断。不要把编者的推论冒充讲者原话。

连续模式的个人校正由浏览器按视频 ID 保存，不自动写回课程。需要共享某项更正时，将确认的页码和秒数写回 anchors 重建。对新模板可使用 scripts/check-paired.cjs 检查已编译课程。多次验证时用临时浏览器上下文，避免动用户的进度数据。
