# 鱼鱼的专属拼豆软件

把任意图片转成拼豆图纸,带 MARD 色号标注,分批次引导完成。

**核心功能**
- 图片 → 像素化 → MARD 色卡匹配,生成 N×N 拼豆图纸
- 大圆点呈现(像真实拼豆)
- 色号图例显示每个色号的数量、剩余、进度
- 批次模式:点一个色号 → 只有该色号的格子亮起 → 拼完一键标整批
- 支持手机 / 平板 / 电脑,响应式 UI
- PWA:可"添加到主屏幕",离线使用,像 App 一样全屏

## 快速开始

### 本地直接用(最简单)

```bash
# 用 Python 起一个静态服务器
cd pindou
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

或者用 Node:
```bash
npx serve -l 8080
```

> ⚠️ 必须用 HTTP 服务器打开,不能直接双击 `index.html` —— Service Worker 和 ES Modules 都要求 HTTP 协议。

### 手机使用

1. 把整个 `pindou/` 目录部署到任意静态托管(GitHub Pages / Vercel / Netlify / Cloudflare Pages 都行)
2. 手机 Safari / Chrome 打开部署后的 URL
3. Safari 选"分享" → "添加到主屏幕";Chrome 选"菜单" → "添加到主屏幕"
4. 之后从主屏点开就是全屏 App,可以离线用

### 直接用手机(无服务器)

如果你想在自己手机上直接跑:
1. 把 `pindou/` 目录传到 iCloud Drive / Google Drive / 网盘
2. iOS Safari 打开 index.html 所在的 URL
3. 添加到主屏幕

> iOS 限制:file:// 协议的 Service Worker 不能用,但基础功能(上传/生成/拼豆)仍可工作,只是不能"安装"成 PWA。

## 使用流程

1. **上传图片** - 点击选图
2. **设置参数** - 拼豆板尺寸(默认 40×40),颜色数量上限(默认 40)
3. **生成图纸** - 一键生成
4. **打开批次模式** - 顶部右上的"批次模式"开关,图纸上只剩当前色号的格子亮起
5. **整批完成** - 拼完一个色号,按"✓ 这一批拼完"一键标记,自动跳下一批
6. **逐格标记**(可选) - 也可以拖动亮起的格子单独标记
7. **导出** - 底部"导出 PNG",保存或分享图纸

## 文件结构

```
pindou/
├── index.html         # 主页面
├── manifest.json      # PWA 配置
├── sw.js              # Service Worker(离线缓存)
├── css/
│   └── style.css      # 样式(Apple + IG 风格)
├── js/
│   ├── app.js         # 主应用 + UI 事件
│   ├── palette.js     # MARD 色卡数据 + 颜色匹配
│   ├── quantize.js    # 像素化 + 颜色量化
│   ├── state.js       # 状态管理
│   └── renderer.js    # 图纸渲染(支持触摸拖动)
└── assets/
    └── icon.svg       # PWA 图标(IG 渐变)
```

## 技术说明

### 颜色匹配算法
- 缩放图片到 N×N 网格,取每格平均颜色
- 转 LAB 色彩空间(感知均匀)
- CIE76 Delta E 找最近色(在 130+ 色的 MARD 色卡中)
- 颜色数超限时,小色块合并到最近的"大色"

### 状态持久化
- 自动用 localStorage 保存当前图纸 + 完成进度
- 下次打开自动恢复

### 设计
- Apple 官网风格:浅米灰背景、大留白、SF 系统字体、圆角卡片
- Instagram 经典渐变作为强调色
- 拼豆格子用大圆点呈现,像真拼豆的样子

## 色卡说明

内置的 MARD 拼豆色卡覆盖约 130 色,包含 H(肤色) / R(红) / O(橙) / Y(黄) / G(绿) / B(蓝) / C(青) / P(紫粉) / N(棕) / L(灰) / W(白) / K(黑) / S(特殊) 13 个系列。

> 色值是实物色卡近似参考值,不同批次的 MARD 拼豆可能存在差异,请以你的实物色卡为准。

## License

MIT
