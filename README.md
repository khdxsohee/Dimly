<div align="center">

# ☀️ Dimly

**A lightweight brightness controller for external monitors on Windows.**

Control your monitor’s actual backlight brightness using DDC/CI-no screen overlay or administrator privileges required.

Built with **Go** and **Wails**.

![Go](https://img.shields.io/badge/Go-1.22-00ADD8?logo=go&logoColor=white)
![Wails](https://img.shields.io/badge/Wails-v2.17.3-DF0000?logo=wails&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Windows-blue?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

---

## ✨ Features

- **Hardware brightness control:** Adjusts your monitor’s actual backlight through DDC/CI-not a screen overlay.
- **Multi-monitor support:** Detects connected external monitors and provides an individual brightness slider for each.
- **Sync All mode:** Adjusts all detected monitors together.
- **Quick presets:** Switch between Night (20%), 50%, 80%, and Max (100%).
- **Lightweight and portable:** Runs as a standalone Windows executable; no installation required.
- **No administrator privileges required:** Runs in standard Windows user mode.

## 📥 Download

1. Visit the [Releases](https://github.com/khdxsohee/Dimly/releases) page.
2. Download the latest `Dimly.exe`.
3. Run it-no installation needed. 

> **Tip:** Make sure DDC/CI is enabled in your monitor’s on-screen display (OSD) settings.

## 🛠️ Build from source

### Requirements

- Windows
- Go 1.22 or later
- Node.js
- Wails CLI

Install the Wails CLI:

```bash
go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.3
```

### Run locally

```bash
git clone https://github.com/khdxsohee/Dimly.git
cd Dimly
wails dev
```

### Build

```bash
wails build -clean
```

The Windows executable will be generated in the project’s `build/bin` directory.

## 🗺️ Roadmap

- [ ] Dark title bar and frameless flyout mode
- [ ] System tray support
- [ ] Global keyboard shortcuts (Alt + Up / Down)
- [ ] Contrast and color-temperature presets

## 📄 License

Dimly is available under the [MIT License](LICENSE).
