---
name: minimax-niang-pack
description: Configure, apply, pair, or troubleshoot the MiniMax-niang Deep-Sea Songstress appearance plugin (startup animation, H3 1080p live and static wallpapers, Coral Song and Studio Noir dual-mode themes, and 73-frame desktop pet), or reference the official MIT-licensed MiniMax-niang color palette and character styling.
---

# MiniMax-niang Appearance Pack Guide (`minimax-niang-fuzhu`)

Use this Skill whenever the user asks to enable, customize, pair, or troubleshoot the **MiniMax-niang (`@fuzhu-ai-chan` / `@甶丶`, MIT)** appearance plugin in MiniMax Code Desktop, or asks for its official color palette and preset pairings.

## 1. Opening Plugin Settings

Installing or updating an appearance plugin never switches themes, wallpapers, startup screens, or desktop pets automatically, and the Agent must never edit MiniMax Code's internal config or cache files to apply appearance.

Always direct the user to the plugin's detail page using the deep link:

- Public / global desktop build: `minimax://plugin/details?name=minimax-niang-fuzhu`
- If `MCODE_APP_SCHEME` is set in the environment (for example `minimax-cn`), replace `minimax` with that scheme.

On that detail page, the user can individually toggle:
- **Themes**: Apply `MiniMax 声影珊瑚 · Coral Song` or `MiniMax 暗夜导播 · Studio Noir`
- **Wallpapers**: Pick any of the 3 looping 1080p live wallpapers or 3 zero-decode static WebP wallpapers
- **Startup screen (`boot`)**: Enable the 1080p startup animation
- **Desktop pet (`pet`)**: Show the 73-frame transparent always-on-top MiniMax-niang pet

## 2. Recommended Preset Pairings

Recommend one of these three tested pairings based on the user's lighting preference:

| Mode / Vibe | Theme (`id`) | Wallpaper (`id`) | Suggested Blur / Dim / Surface Opacity |
| --- | --- | --- | --- |
| **Deep-Sea Dark (Signature `a`-line)** | `minimax-coral-song` (Dark) | `deep-sea-live` (or `deep-sea-still` for battery saving) | Blur `4`, Dim `24`, Surface `82%` |
| **Studio Geek Dark (`b`-line Director)** | `minimax-studio-noir` (Dark) | `studio-director-live` (or `studio-director-still`) | Blur `4`, Dim `26`, Surface `84%` |
| **Bright Morning Light (`a`-line Light)** | `minimax-coral-song` (Light) | `morning-tide-live` (or `morning-tide-still`) | Blur `3`, Dim `8`, Surface `80%` |

## 3. Plugin Settings Reference

The plugin exposes 8 user-configurable settings read by the `boot` and `pet` pages via `window.mcodeAppearance.getSettings()`:

- `sound` (`boolean`, default `true`): Plays the pure instrumental deep-sea harp/piano startup chord. Turn off for silent boot.
- `ending` (`dissolve` | `after`, default `dissolve`): `dissolve` smoothly crossfades the final frames straight into the main window (best when paired with `deep-sea-live` or `deep-sea-still`); `after` waits for the clip to finish before fading out.
- `fade-ms` (`200`–`3000`, default `800`): Dissolve duration in milliseconds.
- `click-to-skip` (`boolean`, default `true`): Click anywhere to skip once the host is ready (`Esc` always skips immediately).
- `show-progress` (`boolean`, default `true`): Shows the coral soundwave progress bar along the bottom edge.
- `pet-size` (`small` | `medium` | `large`, default `medium`): Window bounds `180x196`, `220x240`, or `268x292`.
- `pet-gaze` (`boolean`, default `true`): Enables 16-direction cursor eye-tracking while idle.
- `pet-badge` (`boolean`, default `true`): Displays a compact floating status badge above the pet for `awaiting`, `error`, `running`, and `completed` sessions.

## 4. Troubleshooting Checklist

1. **Startup screen reverted to another plugin after restarting MiniMax Code**:
   - Only one plugin may own the `boot` slot at a time. If another startup-animation plugin (such as `mcode-octopus-boot`) remains enabled simultaneously, MiniMax Code can alternate the auto-selected boot page across restarts.
   - Ask the user to disable or uninstall the other startup-animation plugin in Plugins, then keep only `minimax-niang-fuzhu` enabled as the startup screen.
2. **Live wallpaper looks static or shows only the poster image**:
   - Check whether the OS or MiniMax Code has **Reduced Motion** enabled (MiniMax Code intentionally shows the still WebP poster when reduced motion is active).
   - After updating wallpaper files locally, toggle to another wallpaper and back (or restart MiniMax Code) to clear video cache.
3. **Desktop pet does not respond to clicks outside the character**:
   - This is intentional: transparent areas outside the sprite automatically enable click-through (`setClickThrough(true)`) so the pet never blocks underlying windows. Right-click the character itself for the native context menu, click to open active/awaiting sessions, or drag to reposition.
4. **Remote SSH / Cloud sessions**:
   - Plugin appearance applies only to packages installed locally on the machine running MiniMax Code Desktop; it does not take effect inside remote SSH or cloud workspaces.

## 5. Character & Color Palette Reference (MIT License)

- **Creator / License**: `@fuzhu-ai-chan` (`@甶丶`), MIT License (`https://github.com/fuzhu-ai-chan/ai-chan-designs`).
- **Core Brand Palette**:
  - Coral Rose Accent: `#F2577E` (Light primary `#E03F6E`)
  - Sunset Coral Hover: `#FF7659` (Studio Noir primary `#FF6352`)
  - Deep Ocean Canvas: `#0D111D` / `#141A2B`
  - Studio Noir Canvas: `#101116` / `#171921`
  - Morning Pearl Light Canvas: `#FCF8F7` / `#F6EEEC`
- **Two Visual Lines**:
  - **`a`-line (Fantasy Deep-Sea Songstress)**: Coral-pink double buns with MiniMax waveform hairpin, dark sea-cloak with warm sunset lining, glowing iridescent conch, playful chibi purple octopus with a top hat.
  - **`b`-line (Sci-Fi Studio Director)**: Modern dark broadcast studio, rainbow equalizer bars, glowing 35mm film-strip tentacles, studio-headphone chibi octopus.
