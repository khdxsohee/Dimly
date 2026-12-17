(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))i(t);new MutationObserver(t=>{for(const r of t)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function o(t){const r={};return t.integrity&&(r.integrity=t.integrity),t.referrerPolicy&&(r.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?r.credentials="include":t.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(t){if(t.ep)return;t.ep=!0;const r=o(t);fetch(t.href,r)}})();function g(){return window.go.main.App.GetMonitors()}function h(n,e){return window.go.main.App.SetBrightness(n,e)}const a=document.getElementById("monitorsContainer"),c=document.getElementById("refreshBtn"),v=document.getElementById("syncAllToggle"),b=document.querySelectorAll(".preset-btn");let f=[],m={};function l(n,e){n.style.background=`linear-gradient(to right, #f59e0b ${e}%, #2a303c ${e}%)`}function u(n,e){clearTimeout(m[n]),m[n]=setTimeout(()=>{h(n,parseInt(e,10))},35)}function E(n){if(a.innerHTML="",!n||n.length===0){a.innerHTML=`
            <div class="empty-state">
                No external monitors detected.<br/>
                <small style="opacity:0.7;">Make sure DDC/CI is enabled in your monitor's OSD menu.</small>
            </div>
        `;return}n.forEach(e=>{const o=document.createElement("div");o.className="monitor-card";const i=e.supported?"":'<span class="badge-unsupported">DDC/CI Off</span>';o.innerHTML=`
            <div class="monitor-header">
                <span class="monitor-name">${e.name} ${i}</span>
                <span class="brightness-value" id="val-${e.id}">${e.brightness}%</span>
            </div>
            <div class="slider-wrapper">
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value="${e.brightness}" 
                    data-id="${e.id}"
                    ${e.supported?"":"disabled"}
                />
            </div>
        `;const t=o.querySelector('input[type="range"]');l(t,e.brightness),t.addEventListener("input",r=>{const s=parseInt(r.target.value,10);v.checked?document.querySelectorAll('input[type="range"]:not(:disabled)').forEach(d=>{const p=parseInt(d.dataset.id,10);d.value=s,l(d,s),document.getElementById(`val-${p}`).textContent=`${s}%`,u(p,s)}):(l(t,s),document.getElementById(`val-${e.id}`).textContent=`${s}%`,u(e.id,s))}),a.appendChild(o)})}async function y(){c.style.opacity="0.5";try{f=await g(),E(f)}catch{a.innerHTML='<div class="empty-state">Error loading displays</div>'}finally{c.style.opacity="1"}}b.forEach(n=>{n.addEventListener("click",()=>{const e=parseInt(n.dataset.level,10);document.querySelectorAll('input[type="range"]:not(:disabled)').forEach(o=>{const i=parseInt(o.dataset.id,10);o.value=e,l(o,e),document.getElementById(`val-${i}`).textContent=`${e}%`,u(i,e)})})});c.addEventListener("click",y);y();
