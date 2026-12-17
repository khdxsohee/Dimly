package main

import (
	"fmt"
	"syscall"
	"unsafe"
)

var (
	user32                          = syscall.NewLazyDLL("user32.dll")
	dxva2                           = syscall.NewLazyDLL("dxva2.dll")
	procEnumDisplayMonitors         = user32.NewProc("EnumDisplayMonitors")
	procGetNumberOfPhysicalMonitors = dxva2.NewProc("GetNumberOfPhysicalMonitorsFromHMONITOR")
	procGetPhysicalMonitors         = dxva2.NewProc("GetPhysicalMonitorsFromHMONITOR")
	procDestroyPhysicalMonitors     = dxva2.NewProc("DestroyPhysicalMonitors")
	procGetMonitorBrightness        = dxva2.NewProc("GetMonitorBrightness")
	procSetMonitorBrightness        = dxva2.NewProc("SetMonitorBrightness")
)

type physicalMonitor struct {
	hPhysicalMonitor syscall.Handle
	szDescription    [128]uint16
}

type MonitorInfo struct {
	ID         int    `json:"id"`
	Name       string `json:"name"`
	Brightness int    `json:"brightness"`
	Supported  bool   `json:"supported"`
}

func getPhysicalHandles() ([]physicalMonitor, error) {
	var allMonitors []physicalMonitor

	cb := syscall.NewCallback(func(hMonitor syscall.Handle, hdcMonitor syscall.Handle, lprcMonitor uintptr, dwData uintptr) uintptr {
		var count uint32
		r, _, _ := procGetNumberOfPhysicalMonitors.Call(uintptr(hMonitor), uintptr(unsafe.Pointer(&count)))
		if r == 0 || count == 0 {
			return 1
		}

		monitors := make([]physicalMonitor, count)
		r, _, _ = procGetPhysicalMonitors.Call(uintptr(hMonitor), uintptr(count), uintptr(unsafe.Pointer(&monitors[0])))
		if r != 0 {
			allMonitors = append(allMonitors, monitors...)
		}
		return 1
	})

	procEnumDisplayMonitors.Call(0, 0, cb, 0)
	return allMonitors, nil
}

// GetMonitors saare connected external monitors ki list aur current brightness nikalta hai
func (a *App) GetMonitors() []MonitorInfo {
	handles, _ := getPhysicalHandles()
	defer func() {
		if len(handles) > 0 {
			procDestroyPhysicalMonitors.Call(uintptr(len(handles)), uintptr(unsafe.Pointer(&handles[0])))
		}
	}()

	var list []MonitorInfo
	for i, m := range handles {
		name := syscall.UTF16ToString(m.szDescription[:])
		if name == "" {
			name = fmt.Sprintf("Display %d", i+1)
		}

		var minB, curB, maxB uint32
		r, _, _ := procGetMonitorBrightness.Call(
			uintptr(m.hPhysicalMonitor),
			uintptr(unsafe.Pointer(&minB)),
			uintptr(unsafe.Pointer(&curB)),
			uintptr(unsafe.Pointer(&maxB)),
		)

		supported := r != 0
		brightness := 50
		if supported && maxB > minB {
			brightness = int(((curB - minB) * 100) / (maxB - minB))
		}

		list = append(list, MonitorInfo{
			ID:         i,
			Name:       name,
			Brightness: brightness,
			Supported:  supported,
		})
	}
	return list
}

// SetBrightness specific monitor ki brightness (0-100) update karta hai
func (a *App) SetBrightness(monitorID int, level int) string {
	if level < 0 {
		level = 0
	}
	if level > 100 {
		level = 100
	}

	handles, _ := getPhysicalHandles()
	defer func() {
		if len(handles) > 0 {
			procDestroyPhysicalMonitors.Call(uintptr(len(handles)), uintptr(unsafe.Pointer(&handles[0])))
		}
	}()

	if monitorID < 0 || monitorID >= len(handles) {
		return "Monitor not found"
	}

	h := handles[monitorID].hPhysicalMonitor
	var minB, curB, maxB uint32
	r, _, _ := procGetMonitorBrightness.Call(
		uintptr(h),
		uintptr(unsafe.Pointer(&minB)),
		uintptr(unsafe.Pointer(&curB)),
		uintptr(unsafe.Pointer(&maxB)),
	)
	if r == 0 {
		return "DDC/CI not supported on this monitor"
	}

	target := minB + ((uint32(level) * (maxB - minB)) / 100)
	r, _, _ = procSetMonitorBrightness.Call(uintptr(h), uintptr(target))
	if r == 0 {
		return "Failed to set brightness"
	}
	return "OK"
}
