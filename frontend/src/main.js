import { GetMonitors, SetBrightness } from '../wailsjs/go/main/App';

const monitorsContainer = document.getElementById('monitorsContainer');
const refreshBtn = document.getElementById('refreshBtn');
const syncAllToggle = document.getElementById('syncAllToggle');
const presetBtns = document.querySelectorAll('.preset-btn');

let monitorsData = [];
let debounceTimers = {};

// Slider fill gradient update karne ke liye
function updateSliderFill(slider, val) {
    slider.style.background = `linear-gradient(to right, #f59e0b ${val}%, #2a303c ${val}%)`;
}

// Debounced backend call taake slider smooth chale aur DDC/CI hang na ho
function sendBrightnessToGo(id, level) {
    clearTimeout(debounceTimers[id]);
    debounceTimers[id] = setTimeout(() => {
        SetBrightness(id, parseInt(level, 10));
    }, 35);
}

// UI cards render karna
function renderMonitors(monitors) {
    monitorsContainer.innerHTML = '';

    if (!monitors || monitors.length === 0) {
        monitorsContainer.innerHTML = `
            <div class="empty-state">
                No external monitors detected.<br/>
                <small style="opacity:0.7;">Make sure DDC/CI is enabled in your monitor's OSD menu.</small>
            </div>
        `;
        return;
    }

    monitors.forEach((mon) => {
        const card = document.createElement('div');
        card.className = 'monitor-card';

        const badge = mon.supported
            ? ''
            : `<span class="badge-unsupported">DDC/CI Off</span>`;

        card.innerHTML = `
            <div class="monitor-header">
                <span class="monitor-name">${mon.name} ${badge}</span>
                <span class="brightness-value" id="val-${mon.id}">${mon.brightness}%</span>
            </div>
            <div class="slider-wrapper">
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value="${mon.brightness}" 
                    data-id="${mon.id}"
                    ${!mon.supported ? 'disabled' : ''}
                />
            </div>
        `;

        const slider = card.querySelector('input[type="range"]');
        updateSliderFill(slider, mon.brightness);

        slider.addEventListener('input', (e) => {
            const newVal = parseInt(e.target.value, 10);

            if (syncAllToggle.checked) {
                // Saare supported monitors ek saath update karein
                document.querySelectorAll('input[type="range"]:not(:disabled)').forEach((s) => {
                    const mId = parseInt(s.dataset.id, 10);
                    s.value = newVal;
                    updateSliderFill(s, newVal);
                    document.getElementById(`val-${mId}`).textContent = `${newVal}%`;
                    sendBrightnessToGo(mId, newVal);
                });
            } else {
                updateSliderFill(slider, newVal);
                document.getElementById(`val-${mon.id}`).textContent = `${newVal}%`;
                sendBrightnessToGo(mon.id, newVal);
            }
        });

        monitorsContainer.appendChild(card);
    });
}

// Monitors load karna
async function loadMonitors() {
    refreshBtn.style.opacity = '0.5';
    try {
        monitorsData = await GetMonitors();
        renderMonitors(monitorsData);
    } catch (err) {
        monitorsContainer.innerHTML = `<div class="empty-state">Error loading displays</div>`;
    } finally {
        refreshBtn.style.opacity = '1';
    }
}

// Preset buttons (Night, 50%, 80%, Max)
presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const level = parseInt(btn.dataset.level, 10);
        document.querySelectorAll('input[type="range"]:not(:disabled)').forEach((s) => {
            const mId = parseInt(s.dataset.id, 10);
            s.value = level;
            updateSliderFill(s, level);
            document.getElementById(`val-${mId}`).textContent = `${level}%`;
            sendBrightnessToGo(mId, level);
        });
    });
});

refreshBtn.addEventListener('click', loadMonitors);

// App start par load karein
loadMonitors();
