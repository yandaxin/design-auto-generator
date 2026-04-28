# Design Auto Generator

本地可运行的「自动设计引擎」MVP Demo：

- 运营零自由度：只有文案输入
- 系统自动决策：字号 / 自动换行 / 关键词高亮 / 倾斜旋转（促销词、数字、CTA）
- 多尺寸预览：`square` / `story` / `landscape`
- 导出：下载 SVG（可直接用于作品集展示）

## 本地运行

```bash
cd design-auto-generator
npm install
npm run dev
```

打开 `http://localhost:5173`。

## 嵌入字体与背景图（本地即可）

把你的资源文件复制到下面两个位置（文件名要一致）：

- 字体：`design-auto-generator/public/fonts/造字工房元黑体.ttf`
- 背景（可选其一或多个）：
  - `design-auto-generator/public/bg/background-1.png`
  - `design-auto-generator/public/bg/background-2.png`
  - `design-auto-generator/public/bg/background-3.png`

macOS 示例命令（你的字体路径来自下载目录）：

```bash
cp "/Users/xiaoxiong/Downloads/造字工房元黑体.ttf" "public/fonts/造字工房元黑体.ttf"
cp "/path/to/你的背景图1.png" "public/bg/background-1.png"
cp "/path/to/你的背景图2.png" "public/bg/background-2.png"
cp "/path/to/你的背景图3.png" "public/bg/background-3.png"
```

然后重启 `npm run dev`，SVG 会自动使用该字体与背景图。

