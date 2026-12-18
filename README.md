# MiniMax-niang Deep-Sea Songstress Appearance Pack (`minimax-niang-fuzhu`)

[中文说明 (README.zh-CN.md)](README.zh-CN.md)

An open-source (**MIT**) full appearance bundle for **MiniMax Code Desktop**, featuring original fan-character art of **MiniMax-niang** by `@fuzhu-ai-chan` (`@甶丶`).

## What's Included

- **1080p Startup Animation (`boot`)**: 6-second 1080p 24fps opening sequence with pure instrumental harp/piano startup audio, coral waveform progress bar, click/`Esc` skip, `reducedMotion` support, and seamless dissolve directly into the matching Deep-Sea main wallpaper.
- **3 Seamless 1080p Looping Live Wallpapers (Rendered with MiniMax H3) + 3 Matching 1080p Static WebP Wallpapers**:
  - **Deep-Sea Songstress (`a`-line, Dark)**: Pulsing acoustic waveform, rising ocean bubbles, gentle blinks and breathing.
  - **Studio Director (`b`-line, Dark)**: Animated rainbow studio equalizer bars, flowing 35mm film-strip tentacles, and a headphone-wearing chibi octopus.
  - **Morning Tide (`a`-line, Light Mode)**: Bright sunlit sea caustics and floating rainbow bubbles, tuned specifically for light mode.
- **2 Dual-Mode (Light + Dark) Themes**:
  - `MiniMax 声影珊瑚 · Coral Song` (soft elevation, deep ocean dark + warm pearl light)
  - `MiniMax 暗夜导播 · Studio Noir` (flat high-contrast studio noir dark + clean neutral light)
- **Native Desktop Pet (`pet`)**: Transparent, frameless, always-on-top window powered by a custom 73-frame spritesheet with 11 animation groups (`idle`, `running`, `awaiting`, `completed`, `error`, `drag`, etc.), 16-direction cursor eye-tracking, drag-to-move, click-through transparent areas, session status badge, and native context menu.
- **Setup & Preset Guide Skill (`skills/minimax-niang-pack/SKILL.md`)**: Ask the MiniMax Code Agent for theme/wallpaper pairings, settings help, or troubleshooting anytime.

## Requirements & Compatibility

- Requires **MiniMax Code Desktop** with **Plugin Appearance V1** support (verified on MiniMax Code Desktop v3.1.27, Windows 11).
- Appearance features run locally on Desktop only (they do not take effect in remote SSH or Cloud sessions).

## Installation

### Option 1: Import from Git Repository (Recommended)
1. In MiniMax Code Desktop, open **Plugins → Create → Import from Git repository**.
2. Paste `https://github.com/fuzhu-ai-chan/minimax-niang-mcode-plugin`, click **Preview**, and then **Import**.
3. Open `minimax://plugin/details?name=minimax-niang-fuzhu` to enable the startup screen, wallpaper, theme, and desktop pet.

### Option 2: Manual Installation (ZIP)
1. Download the manual-install ZIP from Releases (or clone this repository).
2. Copy the `minimax-niang-fuzhu` folder (containing `.minimax-plugin/plugin.json` directly inside it) into your MiniMax Code plugins directory:
   - Default path: `~/.minimax/plugins/minimax-niang-fuzhu/`
   - Windows default: `%USERPROFILE%\.minimax\plugins\minimax-niang-fuzhu\`
3. Restart MiniMax Code and open `minimax://plugin/details?name=minimax-niang-fuzhu`.

## Tips & Troubleshooting

- **Only keep one startup-animation plugin enabled**: If you also have another startup-screen plugin installed (such as `Octopus Girl Startup Animation` / `mcode-octopus-boot`), disable it in Plugins so MiniMax Code does not alternate between the two startup screens on restart.
- **Zero-decode battery mode**: Every live wallpaper includes a matching 1080p static WebP version (`deep-sea-still`, `studio-director-still`, `morning-tide-still`).

## Privacy & Security

- 100% static local assets (HTML/CSS/JS/WebP/PNG/MP4) plus one Markdown Skill.
- Zero network requests, zero external CDNs, zero telemetry, zero Node.js/shell execution, and zero credentials.
- Both `boot` and `pet` pages run inside MiniMax Code's sandbox and communicate strictly through `window.mcodeAppearance`. The desktop pet reads only top-level local session titles and statuses—never message contents.

## Author & License

- Character design & assets: **fuzhu-ai-chan (`@甶丶`)**
- Open-source AI-chan character archive: <https://github.com/fuzhu-ai-chan/ai-chan-designs>
- License: **MIT** (see [LICENSE](LICENSE))
