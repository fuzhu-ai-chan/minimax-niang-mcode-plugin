# MiniMax 娘 · 深海声影全家桶 (`minimax-niang-fuzhu`)

[English README](README.md)

一套专为 **MiniMax Code 桌面端** 打造的 MIT 开源二次元满血外观插件，角色形象由 `@甶丶`（`fuzhu-ai-chan`）原创绘制。

## 包含内容

- **1080P 原生纯器乐开机动画（`boot`）**：6 秒 1080P 24fps 开场，暗场闭眼待机 → 深海天光与声波点亮 → 睁眼微笑并平滑溶解进入同款主界面壁纸；附带纯器乐竖琴/钢琴启动和弦、底部珊瑚声波进度条、点击/`Esc` 跳过与系统「减少动态效果」适配。
- **3 套 1080P 无缝循环动态壁纸（MiniMax H3 渲染）+ 3 张同款高清静态 WebP 壁纸**：
  - **深海声影 · 奇幻 `a` 线（暗色主打）**：左侧声波频谱全程律动、深海气泡与音符升腾、柔和眨眼呼吸。
  - **暗夜导播 · 科幻 `b` 线（暗色极客）**：背后彩虹频谱柱全程跳动、环形 35mm 胶卷持续流动、耳机小章鱼律动。
  - **晨光海韵 · 浅色专属（浅色护眼）**：清晨海面碎光水波与彩虹气泡，专为浅色模式调校。
- **2 套日夜双模式主题**：
  - `MiniMax 声影珊瑚 · Coral Song`（柔和圆角，深海暗色＋暖珍珠浅色）
  - `MiniMax 暗夜导播 · Studio Noir`（高对比演播室暗色＋干净中性浅色）
- **原生透明置顶桌宠（`pet`）**：内置 73 格奇幻歌姬图集（11 组动作实时响应会话 `running / awaiting / completed / error / idle` 状态 + 16 向鼠标眼神追踪 + 拖拽移动 + 透明区自动鼠标穿透 + 点击直达会话 + 原生右键菜单）。
- **内置配置与排障 Skill（`skills/minimax-niang-pack/SKILL.md`）**：在对话里直接问 Agent 即可获取主题壁纸搭配建议、参数说明与常见问题排障。

## 兼容说明

- 需要支持 **Plugin Appearance V1** 的 **MiniMax Code 桌面端**（已在 Windows 11 · MiniMax Code v3.1.27 实机验证）。
- 外观能力仅在本机桌面端生效，不作用于远程 SSH 或云端会话。

## 安装方法

### 方式一：客户端一键从 Git 仓库导入（推荐）
1. 在 MiniMax Code 桌面端打开 **插件市场 → 创建 → 从 Git 仓库导入**。
2. 粘贴 `https://github.com/fuzhu-ai-chan/minimax-niang-mcode-plugin`，点击 **预览** 后点 **导入**。
3. 打开 `minimax://plugin/details?name=minimax-niang-fuzhu`，在插件详情页按需启用开机动画、动态壁纸、主题与桌宠。

### 方式二：手动下载 ZIP 解压安装
1. 下载手动安装版 ZIP 包。
2. 将 `minimax-niang-fuzhu` 文件夹（确保其内部直接包含 `.minimax-plugin/plugin.json`）放入本地插件目录：
   - Windows 默认：`%USERPROFILE%\.minimax\plugins\minimax-niang-fuzhu\`
   - macOS / Linux 默认：`~/.minimax/plugins/minimax-niang-fuzhu/`
3. 重启 MiniMax Code，打开 `minimax://plugin/details?name=minimax-niang-fuzhu` 启用即可。

## 使用提示

- **请只保留一个开机动画插件处于启用状态**：如果你之前启用了官方的 `Octopus Girl Startup Animation`（`mcode-octopus-boot`），请在插件列表里将它关闭或卸载，避免每次重启客户端时两个开机动画交替抢占启动页。
- **省电零解码选项**：三套动态壁纸均配有同画面高清静态 WebP 版本，笔记本省电场景可随时切换。

## 安全与隐私

- 全部为本地静态资源（HTML/CSS/JS/WebP/PNG/MP4）与一份 Markdown Skill。
- 零联网请求、零外链 CDN、零埋点、零 Node.js / Shell 命令执行、零密钥凭据。
- 开机页与桌宠严格运行在 MiniMax Code 沙箱内，仅通过 `window.mcodeAppearance` 通信；桌宠只读取本地顶层会话标题与状态，绝不读取聊天正文。

## 作者与协议

- 原创角色设计与素材：**`@甶丶`（`fuzhu-ai-chan`）**
- AI 娘开源角色库：<https://github.com/fuzhu-ai-chan/ai-chan-designs>
- 开源协议：**MIT**（详见 [LICENSE](LICENSE)）
