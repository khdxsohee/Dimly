package main

import (
	"context"
	"embed"
	"sync/atomic"

	"github.com/getlantern/systray"
	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

//go:embed all:frontend/dist
var assets embed.FS

// File must exist at this exact path.
//
//go:embed build/windows/icon.ico
var trayIcon []byte

var isQuitting atomic.Bool

func main() {
	app := NewApp()

	err := wails.Run(&options.App{
		Title:             "Dimly",
		Width:             360,
		Height:            330,
		DisableResize:     true,
		HideWindowOnClose: true,
		BackgroundColour:  &options.RGBA{R: 15, G: 17, B: 21, A: 255},

		AssetServer: &assetserver.Options{
			Assets: assets,
		},

		OnStartup: func(ctx context.Context) {
			app.startup(ctx)
			go setupTray(ctx)
		},

		OnBeforeClose: func(ctx context.Context) bool {
			if !isQuitting.Load() {
				runtime.WindowHide(ctx)
				return true // Hide instead of exiting.
			}
			return false // Allow exit after choosing Quit.
		},

		Windows: &windows.Options{
			Theme: windows.Dark,
			CustomTheme: &windows.ThemeSettings{
				DarkModeTitleBar:         windows.RGB(15, 17, 21),
				DarkModeTitleBarInactive: windows.RGB(15, 17, 21),
				DarkModeTitleText:        windows.RGB(243, 244, 246),
				DarkModeBorder:           windows.RGB(38, 43, 54),
			},
		},

		Bind: []interface{}{
			app,
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}

func setupTray(ctx context.Context) {
	systray.Run(func() {
		systray.SetIcon(trayIcon)
		systray.SetTitle("Dimly")
		systray.SetTooltip("Dimly - Monitor Brightness Controller")

		showItem := systray.AddMenuItem("Open Dimly", "Show brightness controls")
		systray.AddSeparator()
		quitItem := systray.AddMenuItem("Quit", "Exit Dimly")

		for {
			select {
			case <-showItem.ClickedCh:
				runtime.WindowShow(ctx)
				runtime.WindowUnminimise(ctx)

			case <-quitItem.ClickedCh:
				isQuitting.Store(true)
				systray.Quit()
				runtime.Quit(ctx)
				return
			}
		}
	}, func() {
		// Called when the tray exits.
	})
}
