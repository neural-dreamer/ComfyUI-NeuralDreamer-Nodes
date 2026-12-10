import { el } from "./nd_common.js";

export const LAYOUT_STYLE = `
.nd-layout {
    --ndlp-ink: var(--ndk-value, var(--fg-color, #edf0f7));
    --ndlp-muted: var(--ndk-muted, #a0a9bb);
    --ndlp-surface: var(--ndk-s1, var(--comfy-menu-bg, #1b1f29));
    --ndlp-field: var(--ndk-field-bg, var(--comfy-input-bg, #262c38));
    --ndlp-line: var(--ndk-field-border, var(--border-color, #454d60));
    --ndlp-accent: var(--ndk-accent, #939dff);
    --ndlp-tint: var(--ndk-accent-soft, #939dff26);
    --ndlp-radius: var(--ndk-rm, 8px);
    --ndlp-large: var(--ndk-rl, 12px);
    --ndlp-control: var(--ndk-ctl, 32px);
    display: flex; flex-direction: column; gap: 8px;
    width: 100%; height: 100%; min-height: 0; padding: 7px; box-sizing: border-box;
    color: var(--ndlp-ink); font: 12px system-ui, sans-serif; overflow: hidden auto; overscroll-behavior: contain;
}
.nd-layout-panel {
    gap: 10px; padding: 10px;
    font: var(--ndk-fs, 13px) var(--ndk-font, system-ui, sans-serif);
}
.nd-layout [hidden] { display: none !important; }
.nd-layout button, .nd-layout input, .nd-layout textarea { min-width: 0; box-sizing: border-box; font: inherit; color: inherit; }
.nd-layout :is(button, input, textarea):focus-visible {
    outline: 2px solid var(--ndlp-accent); outline-offset: -2px;
}
.nd-layout-field { display: flex; flex-direction: column; min-width: 0; gap: 4px; }
.nd-layout-field-label {
    color: var(--ndk-label, var(--ndlp-muted)); font-size: .87em; font-weight: 560; line-height: 1.25;
}
.nd-layout-input {
    width: 100%; min-height: var(--ndlp-control); padding: 6px 9px;
    background: var(--ndlp-field); border: 1px solid var(--ndlp-line); border-radius: var(--ndlp-radius);
    box-shadow: var(--ndk-field-shadow, none);
}
.nd-layout-input::placeholder { color: var(--ndlp-muted); }
.nd-layout-input:disabled { opacity: .55; }
.nd-layout-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; }
.nd-layout-bar .nd-layout-boxes { flex: 1 1 105px; width: auto; }
.nd-layout-dims {
    flex: none;
    padding: 4px 6px; background: var(--ndlp-tint); border-radius: var(--ndlp-radius);
    color: var(--ndlp-ink); font-size: .84em; font-variant-numeric: tabular-nums; white-space: nowrap;
}
.nd-layout-btn, .nd-layout-choice {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    height: var(--ndlp-control); padding: 0 9px; border: 1px solid var(--ndlp-line);
    border-radius: var(--ndlp-radius); background: var(--ndlp-field);
    box-shadow: var(--ndk-field-shadow, none); cursor: pointer; white-space: nowrap;
    transition: background-color .14s, border-color .14s, color .14s;
}
.nd-layout-btn > svg, .nd-layout-choice > svg { flex: none; }
.nd-layout-btn:not(:disabled):hover, .nd-layout-choice:not(:disabled):hover,
.nd-layout-choice[aria-expanded="true"] { border-color: var(--ndlp-accent); background-color: var(--ndlp-tint); }
.nd-layout :is(.nd-layout-btn, .nd-layout-choice):disabled { opacity: .42; cursor: default; }
.nd-layout .nd-layout-btn-add {
    flex: 0 0 auto; max-width: 100%; min-width: min(100%, 8.75em); padding-inline: 12px; white-space: normal;
    background: linear-gradient(135deg, color-mix(in srgb, var(--ndlp-accent) 36%, var(--ndlp-surface)),
        color-mix(in srgb, var(--ndlp-accent) 22%, var(--ndlp-surface)));
    font-weight: 650 !important;
    border-color: color-mix(in srgb, var(--ndlp-accent) 65%, var(--ndlp-line)); box-shadow: var(--ndk-glow, none);
}
.nd-layout-btn-add:hover { filter: brightness(1.1); }
.nd-layout-btn-icon { width: var(--ndlp-control); padding: 0; }
.nd-layout-btn-delete:not(:disabled):hover { color: var(--ndk-danger, #ff8190); }
.nd-layout-choice { width: 100%; min-width: 0; justify-content: flex-start; }
.nd-layout-panel .nd-layout-dropdown { min-width: 0; flex-shrink: 0; }
.nd-layout-panel .nd-layout-dropdown.nd-layout-boxes { flex-shrink: 1; }
.nd-layout-panel .nd-layout-dropdown[aria-disabled="true"] { opacity: .55; cursor: default; }
.nd-layout-choice-label {
    flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; text-align: left;
}
.nd-layout-choice[aria-expanded="true"] .nd-layout-chevron { transform: rotate(180deg); }
.nd-layout-chevron { flex: none; color: var(--ndlp-muted); transition: transform .15s; }
.nd-layout-menu-dot {
    display: inline-block; width: 9px; height: 9px; flex: none; border-radius: 50%;
    background: var(--nd-layout-color); box-shadow: 0 0 0 1px #ffffff24;
}
.nd-layout-node-menu {
    position: fixed; z-index: 11000; margin: 0; padding: 4px; overflow: auto;
    overscroll-behavior: contain; box-sizing: border-box;
    color: var(--fg-color, #edf0f7); background: var(--comfy-menu-bg, #20242e);
    border: 1px solid var(--border-color, #454d60); border-radius: 10px;
    box-shadow: 0 12px 30px #0007; font: 13px system-ui, sans-serif;
}
.nd-layout-node-option {
    display: flex; align-items: center; gap: 8px; width: 100%; min-height: 32px; padding: 0 8px;
    border: 0; border-radius: 6px; background: transparent; text-align: left;
    color: inherit; font: inherit; cursor: pointer;
}
.nd-layout-node-option:is(:hover, :focus-visible) { background: #939dff26; outline: none; }
.nd-layout-node-option[aria-selected="true"] { color: #a7afff; font-weight: 650; }
.nd-layout-stage {
    position: relative; flex: 1 0 142px; min-height: var(--nd-layout-inline-min, 118px); min-width: 0;
    display: grid; place-items: center; overflow: hidden; border: 1px solid var(--ndlp-line);
    border-radius: var(--ndlp-large);
    background: var(--ndlp-surface);
}
.nd-layout-panel .nd-layout-stage { flex-basis: 164px; }
.nd-layout-stage canvas {
    display: block; touch-action: none; cursor: crosshair;
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--ndlp-accent) 24%, transparent), 0 7px 18px #0004;
}
.nd-layout-stage-controls {
    position: absolute; z-index: 2; inset: 7px 7px auto auto;
    display: flex; align-items: center; gap: 5px;
}
.nd-layout-stage-controls .nd-layout-btn { background: var(--ndlp-surface); }
.nd-layout-stage-controls .nd-layout-btn[aria-checked="true"] { color: var(--ndlp-accent); }
.nd-layout .nd-layout-stage-controls .nd-layout-expand[aria-expanded="true"] {
    color: #fff; background: #202638; border-color: var(--ndlp-accent); box-shadow: 0 2px 8px #0008;
}
.nd-layout.nd-layout-expanded { padding: 0; overflow: hidden; }
.nd-layout.nd-layout-expanded > :not(.nd-layout-stage) { display: none; }
.nd-layout.nd-layout-expanded .nd-layout-stage { flex: 1 1 0; min-height: 0; }
.ndk-w[data-type="layoutprompt"]:has(.nd-layout-expanded) .ndk-label { display: none; }
.ndk-w[data-type="layoutprompt"]:has(.nd-layout-expanded) > .ndk-wi { padding: 0; gap: 0; }
.nd-layout-canvas-hint {
    position: absolute; inset: 0; display: grid; place-content: center; justify-items: center;
    gap: 7px; color: var(--ndlp-muted); pointer-events: none; padding: 6px; text-align: center;
}
.nd-layout-canvas-hint > svg { color: var(--ndlp-accent); }
.nd-layout-size { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.nd-layout-meta {
    position: relative; display: flex; flex-direction: column; gap: 7px; min-width: 0; padding: 8px;
    background: var(--ndlp-surface); border: 1px solid var(--ndlp-line);
    border-radius: var(--ndlp-large);
}
.nd-layout-meta::before {
    content: ""; position: absolute; inset: 8px auto 8px 0; width: 2px; border-radius: 2px; pointer-events: none;
    background: linear-gradient(180deg, transparent, var(--nd-layout-selected, var(--ndlp-accent)), transparent);
    filter: drop-shadow(0 0 3px var(--nd-layout-selected, var(--ndlp-accent))); opacity: .76;
}
.nd-layout-panel .nd-layout-meta {
    padding: 10px; gap: 8px;
}
.nd-layout-meta-top { display: flex; align-items: end; gap: 8px; }
.nd-layout-meta-top > .nd-layout-field { flex: 1 1 auto; }
.nd-layout-box-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 176px), 1fr)); gap: 8px; }
.nd-layout .nd-layout-prompt {
    display: flex; flex: none; flex-direction: column; align-items: stretch;
    width: 100%; min-width: 0; height: auto; box-sizing: border-box; overflow: hidden;
    background: var(--ndlp-field); border: 1px solid var(--ndlp-line); border-radius: var(--ndk-ra, var(--ndlp-radius));
}
.nd-layout .nd-layout-prompt textarea {
    display: block; flex: none; width: 100%; min-height: 2em; max-width: 100%;
    padding: 8px 10px 4px; line-height: 1.5; border: 0; outline: 0; background: transparent; resize: vertical;
}
.nd-layout .nd-layout-prompt textarea:focus-visible { outline: 0; }
.nd-layout .nd-layout-prompt:focus-within { border-color: var(--ndlp-accent); }
.nd-layout .nd-layout-prompt-foot {
    display: flex; align-items: center; justify-content: space-between;
    min-height: 20px; padding: 0 5px 3px 10px; font-size: 11px; color: var(--ndlp-muted);
}
.nd-layout .nd-layout-prompt-foot button {
    background: transparent; border: 0; border-radius: 4px; color: inherit; padding: 2px 5px; cursor: pointer;
}
.nd-layout .nd-layout-prompt-foot button:is(:hover, :focus-visible) { background: var(--ndlp-tint); color: var(--ndlp-ink); }
.nd-layout-box-fields textarea, .nd-layout-inline textarea, .nd-layout-scene textarea { resize: none !important; }
.nd-layout-grip {
    display: grid; place-items: center; align-self: center; width: 72px; height: 16px;
    padding: 0; margin: 0 auto; border: 0; background: transparent; cursor: ns-resize; touch-action: none;
}
.nd-layout-grip::before { content: ""; width: 40px; height: 4px; border-radius: 99px; background: var(--ndlp-accent); opacity: .5; }
.nd-layout-grip:is(:hover,:focus-visible)::before { opacity: 1; }
.nd-layout-reset { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; min-height: var(--ndlp-control); }
.nd-layout-reset-inner { width: 100%; }
.nd-layout-reset > span { color: var(--ndlp-muted); text-align: center; }
.nd-layout .nd-layout-reset-confirm { background: #ac3449; border-color: #dd6071; color: #fff; }
.nd-layout .nd-layout-reset-confirm:hover { background: #c84259; }
.nd-layout-btn[aria-pressed="true"] { color: var(--ndlp-accent); border-color: var(--ndlp-accent); }
.nd-layout-layer { cursor: grab; touch-action: pan-x; }
.nd-layout-layer .nd-layout-layer-grip { margin-inline-start: auto; opacity: .6; flex: none; }
.nd-layout-layer.nd-layout-drop-before { box-shadow: inset 0 2px var(--ndk-accent, #939dff); }
.nd-layout-layer.nd-layout-drop-after { box-shadow: inset 0 -2px var(--ndk-accent, #939dff); }
.nd-layout-inline {
    position: absolute; z-index: 3; display: flex; flex-direction: column; gap: 5px; overflow: auto;
    box-sizing: border-box; padding: 6px; border: 1px solid var(--nd-layout-selected, var(--ndlp-accent));
    border-radius: var(--ndlp-radius); background: var(--ndlp-surface); box-shadow: 0 4px 14px #0005;
}
.nd-layout-inline-tools { display: flex; align-items: center; gap: 4px; }
.nd-layout-inline-tools .nd-layout-btn { height: 25px; }
.nd-layout-inline-tools .nd-layout-btn-icon { margin-inline-start: auto; flex: none; width: 26px; }
.nd-layout-inline-tools [aria-pressed="true"] { color: var(--ndlp-accent); border-color: var(--ndlp-accent); }
.nd-layout-actions { display: flex; gap: 4px; flex: none; }
.nd-layout-palette { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.nd-layout-swatches { display: contents; }
.nd-layout-palette .nd-layout-btn {
    width: 25px; height: 25px; padding: 0; border-radius: 50%; box-shadow: none;
}
.nd-layout-color {
    width: 25px; height: 25px; position: relative; box-sizing: border-box;
    background: var(--nd-layout-color); border: 2px solid var(--ndlp-surface); border-radius: 50%;
    box-shadow: 0 0 0 1px var(--ndlp-line); cursor: pointer;
}
.nd-layout-color.active, .nd-layout-color:focus-within, .nd-layout-color:hover { box-shadow: 0 0 0 2px var(--ndlp-accent); }
.nd-layout-color input { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; opacity: 0; cursor: pointer; }
.nd-layout-palette .nd-layout-color-add { border-style: dashed; color: var(--ndlp-accent); }
.nd-layout-palette .nd-layout-dropper { margin-inline-start: 2px; }
`;

const ICON_PATHS = {
    plus: "M12 5v14M5 12h14",
    chevD: "m6 9 6 6 6-6",
    up: "M12 19V5m-6 6 6-6 6 6",
    down: "M12 5v14m-6-6 6 6 6-6",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
    crosshair: "M12 2v6m0 8v6M2 12h6m8 0h6M19 12a7 7 0 1 0-14 0 7 7 0 0 0 14 0",
    dropper: "m13 7 4-4a2.8 2.8 0 0 1 4 4l-4 4m-4-4 4 4m-4-4-2 2m6 2-2 2m-4-4-7 7v4h4l7-7m-4-4 4 4",
    expand: "M4 9V4h5m11 5V4h-5M4 15v5h5m11-5v5h-5",
    collapse: "M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",
    eye: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0",
    eyeOff: "m3 3 18 18M10 6.2a10 10 0 0 1 2-.2c6 0 10 6 10 6a18 18 0 0 1-4.3 4.2M6.3 7.8A18 18 0 0 0 2 12s4 6 10 6a10 10 0 0 0 2-.2",
    check: "m5 12 5 5L19 8",
    pencil: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
    text: "M5 6V4h14v2M12 4v16M9 20h6",
    lock: "M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3",
    unlock: "M6 10h12v10H6zM8 10V7a4 4 0 0 1 7-2",
    grip: "M9 5h.01m6 0h.01M9 12h.01m6 0h.01M9 19h.01m6 0h.01",
    x: "m6 6 12 12M18 6 6 18",
};

export function layoutIcon(name, size = 16) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    for (const [name, value] of Object.entries({
        viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor",
        "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true",
    })) svg.setAttribute(name, value);
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", ICON_PATHS[name]);
    svg.append(path);
    return svg;
}

function colorDot(color) {
    const dot = el("span", "nd-layout-menu-dot");
    dot.style.setProperty("--nd-layout-color", color);
    return dot;
}

function openNodeMenu(anchor, { items, current, onPick, onClose, onReorder }) {
    const menu = el("div", "nd-layout-node-menu");
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", anchor.getAttribute("aria-label"));
    menu.dataset.ndScroll = "";
    const supportsPopover = typeof menu.showPopover === "function";
    if (supportsPopover) menu.setAttribute("popover", "manual");
    const events = new AbortController();
    const { signal } = events;
    const close = () => {
        if (signal.aborted) return;
        events.abort();
        menu.remove();
        onClose();
    };
    let rows;
    function render(entries, selection) {
        rows = entries.map(({ value, label, color, locked }) => {
            const row = el("button", "nd-layout-node-option");
            row.type = "button";
            row.setAttribute("role", "option");
            row.setAttribute("aria-selected", String(selection === value));
            if (color) row.append(colorDot(color));
            row.append(el("span", "nd-layout-choice-label", label));
            if (locked) row.append(layoutIcon("lock", 13));
            if (onReorder) {
                decorateLayerRow(row, value);
                row.addEventListener("pointerdown", (event) => {
                    dragLayer(event, menu, value, close, onPick, onReorder, signal);
                });
            }
            row.addEventListener("click", (event) => {
                if (!onReorder || !event.detail) { onPick(value); close(); }
            });
            return row;
        });
        menu.replaceChildren(...rows);
    }
    function focusSelection() {
        const row = rows.find((option) => option.getAttribute("aria-selected") === "true") || rows[0];
        row?.focus({ preventScroll: true });
        row?.scrollIntoView({ block: "nearest" });
    }
    render(items, current);
    menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            close();
            anchor.focus({ preventScroll: true });
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const index = rows.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
            rows[(index + rows.length) % rows.length].focus();
        }
        event.stopPropagation();
    });
    window.addEventListener("pointerdown", (event) => {
        if (!menu.contains(event.target) && !anchor.contains(event.target)) close();
    }, { capture: true, signal });
    window.addEventListener("scroll", (event) => { if (!menu.contains(event.target)) close(); }, { capture: true, signal });
    window.addEventListener("resize", close, { signal });
    window.addEventListener("blur", close, { signal });
    const a = anchor.getBoundingClientRect();
    const width = Math.min(window.innerWidth - 16, Math.max(a.width, 180));
    const below = window.innerHeight - a.bottom - 12;
    const up = below < 184 && a.top > below;
    menu.style.width = width + "px";
    menu.style.left = Math.max(8, Math.min(a.left, window.innerWidth - width - 8)) + "px";
    menu.style.top = up ? "auto" : a.bottom + 5 + "px";
    menu.style.bottom = up ? window.innerHeight - a.top + 5 + "px" : "auto";
    menu.style.maxHeight = Math.min(296, Math.max(58, up ? a.top - 12 : below)) + "px";
    document.body.append(menu);
    if (supportsPopover) menu.showPopover();
    focusSelection();
    return { close, update(entries, selection) {
        render(entries, selection);
        focusSelection();
    } };
}

export function decorateLayerRow(row, index) {
    row.dataset.layoutLayer = index;
    row.classList.add("nd-layout-layer");
    const grip = el("span", "nd-layout-layer-grip");
    grip.append(layoutIcon("grip", 13));
    row.append(grip);
}

export function dragLayer(event, list, from, close, pick, move, closeSignal) {
    if (event.button !== 0) return;
    event.preventDefault();
    const drag = new AbortController();
    const { signal } = drag;
    const pointerId = event.pointerId;
    const start = event.clientY;
    let moved = false, y = start, x = event.clientX, frame, target;
    const clear = () => target?.classList.remove("nd-layout-drop-before", "nd-layout-drop-after");
    function paint() {
        clear();
        target = document.elementFromPoint(x, y)?.closest("[data-layout-layer]");
        if (!list.contains(target)) target = null;
        if (target && Number(target.dataset.layoutLayer) !== from) {
            target.classList.add(Number(target.dataset.layoutLayer) < from ? "nd-layout-drop-before" : "nd-layout-drop-after");
        }
    }
    function scroll() {
        const rect = list.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right) {
            if (y < rect.top + 24 && y > rect.top - 24) list.scrollTop -= 7;
            if (y > rect.bottom - 24 && y < rect.bottom + 24) list.scrollTop += 7;
        }
        paint();
        frame = requestAnimationFrame(scroll);
    }
    function stop() {
        clear();
        cancelAnimationFrame(frame);
        drag.abort();
        closeSignal?.removeEventListener("abort", stop);
    }
    closeSignal?.addEventListener("abort", stop, { once: true });
    window.addEventListener("pointermove", (e) => {
        if (e.pointerId !== pointerId) return;
        x = e.clientX;
        y = e.clientY;
        if (!moved && Math.abs(y - start) >= 5) {
            moved = true;
            scroll();
        }
    }, { signal, capture: true });
    window.addEventListener("pointerup", (e) => {
        if (e.pointerId !== pointerId) return;
        e.preventDefault();
        if (moved) {
            x = e.clientX;
            y = e.clientY;
            paint();
        }
        const to = target && Number(target.dataset.layoutLayer);
        stop();
        if (!moved) {
            pick(from);
            close();
        } else if (to !== null && to !== from) move(from, to);
    }, { signal, capture: true });
    window.addEventListener("pointercancel", stop, { signal });
    window.addEventListener("blur", stop, { signal });
}

export function layoutSelect({ icon, openMenu = openNodeMenu, createDropdown, onChange, onReorder }) {
    const standard = createDropdown?.();
    const button = standard?.field || el("button", "nd-layout-choice");
    if (!standard) button.type = "button";
    else button.classList.add("nd-layout-dropdown");
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    const dot = colorDot("");
    const title = standard?.label || el("span", "nd-layout-choice-label");
    if (standard) button.prepend(dot);
    else {
        const chevron = el("span", "nd-layout-chevron");
        chevron.append(icon("chevD", 15));
        button.append(dot, title, chevron);
    }
    let options = [], current, menu, reordering = false;
    const close = () => menu?.close();
    function show() {
        if (menu) return close();
        if (!options.length) return;
        button.setAttribute("aria-expanded", "true");
        menu = openMenu(button, {
            items: options, current,
            onReorder: onReorder && ((from, to) => {
                reordering = true;
                try { onReorder(from, to); }
                finally { reordering = false; }
            }),
            decorateLayerRow, dragLayer, layoutIcon,
            onPick(value) { onChange(value); button.focus({ preventScroll: true }); },
            onClose() { menu = null; button.setAttribute("aria-expanded", "false"); },
        });
    }
    button.addEventListener("click", show);
    button.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp" || (standard && ["Enter", " "].includes(event.key))) {
            event.preventDefault();
            show();
        }
        event.stopPropagation();
    });
    if (standard) button.addEventListener("wheel", (event) => {
        if (!event.shiftKey || !options.length) return;
        event.preventDefault();
        event.stopPropagation();
        const index = options.findIndex((option) => option.value === current);
        const next = Math.max(0, Math.min(options.length - 1, index + (event.deltaY > 0 ? 1 : -1)));
        onChange(options[next].value);
    }, { passive: false });
    return {
        button, close,
        update(items, value, placeholder) {
            // Keep an open menu attached to the current boxes and captions.
            if (menu && (value !== current || JSON.stringify(items) !== JSON.stringify(options))) {
                if (reordering && menu.update) menu.update(items, value);
                else close();
            }
            options = items;
            current = value;
            const item = items.find((option) => option.value === value);
            title.textContent = item?.label ?? placeholder;
            title.title = item?.label ?? "";
            dot.hidden = !item?.color;
            if (item?.color) dot.style.setProperty("--nd-layout-color", item.color);
            if (standard) button.setAttribute("aria-disabled", String(!items.length));
            else button.disabled = !items.length;
        },
    };
}

export function layoutHeightGrip({ tr, get, set, finish = () => {} }) {
    const grip = el("button", "nd-layout-grip");
    grip.type = "button";
    grip.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        grip.setPointerCapture(event.pointerId);
        const y = event.clientY;
        const base = get();
        const scale = grip.getBoundingClientRect().height / grip.offsetHeight || 1;
        const drag = new AbortController();
        grip.addEventListener("pointermove", (move) => {
            if (move.pointerId === event.pointerId) set(base + (move.clientY - y) / scale);
        }, { signal: drag.signal });
        grip.addEventListener("lostpointercapture", () => {
            drag.abort();
            finish();
        }, { once: true });
    });
    grip.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        event.stopPropagation();
        set(get() + (event.key === "ArrowUp" ? -12 : 12));
        finish();
    });
    return { grip, localize() {
        const title = tr("Resize text fields");
        grip.title = title;
        grip.setAttribute("aria-label", title);
    } };
}

function nodePromptField() {
    const root = el("div");
    const input = el("textarea");
    const footer = el("div");
    const count = el("span");
    const clear = el("button");
    clear.type = "button";
    footer.append(count, clear);
    root.append(input, footer);
    return { root, input, footer, count, clear };
}

export function layoutText({ tr, createPrompt, rows, change, maxLength }) {
    const { root, input, footer, count, clear } = createPrompt?.() ?? nodePromptField();
    root.classList.add("nd-layout-prompt");
    footer.classList.add("nd-layout-prompt-foot");
    input.rows = rows;
    input.spellcheck = true;
    input.dataset.ndScroll = "";
    if (maxLength) input.maxLength = maxLength;
    function stats() {
        count.textContent = tr("{n} characters", { n: input.value.length });
        clear.textContent = tr("Clear");
        clear.disabled = !input.value;
    }
    function write() {
        stats();
        change(input.value);
    }
    input.addEventListener("input", write);
    input.addEventListener("keydown", (event) => event.stopPropagation());
    clear.addEventListener("click", () => {
        input.value = "";
        write();
        input.focus({ preventScroll: true });
    });
    return {
        root, input,
        update(value) {
            if (input.value !== value) input.value = value;
            stats();
        },
    };
}

const PALETTE_LIMIT = 5;
function asHex(value) {
    const hex = typeof value === "string" ? value.trim().replace(/^#/, "") : "";
    return /^[0-9a-f]{6}$/i.test(hex) ? "#" + hex.toLowerCase() : null;
}
export function paletteColors(box) {
    const colors = box?.palette;
    // Older imports can store their colors under named keys.
    const values = Array.isArray(colors) ? colors : colors && typeof colors === "object" ? Object.values(colors) : [];
    return values.map(asHex).filter(Boolean).slice(0, PALETTE_LIMIT);
}

export function layoutPalette({ tr, icon, change }) {
    const root = el("div", "nd-layout-palette");
    root.setAttribute("role", "group");
    const swatches = el("div", "nd-layout-swatches");
    const add = el("button", "nd-layout-btn nd-layout-color-add");
    const sample = el("button", "nd-layout-btn nd-layout-dropper");
    add.type = sample.type = "button";
    add.append(icon("plus", 15));
    sample.append(layoutIcon("dropper", 15));
    root.append(swatches, add, sample);
    const cells = [];
    let box, colors = [], active = 0, sampling;

    function markActive() {
        cells.forEach(({ swatch }, index) => swatch.classList.toggle("active", index === active));
    }
    function setColor(index, value) {
        const color = asHex(value);
        if (!color || !colors[index] || colors[index] === color) return;
        const next = [...colors];
        next[index] = color;
        change(next);
    }
    function removeColor(index) {
        if (active > index) active--;
        const next = colors.filter((_, i) => i !== index);
        change(next);
        (cells[active]?.input || add).focus({ preventScroll: true });
    }
    function createCell(index) {
        const swatch = el("span", "nd-layout-color");
        const input = el("input");
        input.type = "color";
        swatch.append(input);
        swatches.append(swatch);
        input.addEventListener("focus", () => { active = index; markActive(); });
        input.addEventListener("input", () => setColor(index, input.value));
        input.addEventListener("change", () => setColor(index, input.value));
        input.addEventListener("keydown", (event) => {
            if (event.key !== "Delete" && event.key !== "Backspace") return;
            event.preventDefault();
            event.stopPropagation();
            removeColor(index);
        });
        swatch.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            event.stopPropagation();
            removeColor(index);
        });
        return { swatch, input };
    }
    add.addEventListener("click", () => {
        if (colors.length >= PALETTE_LIMIT || !box) return;
        active = colors.length;
        change([...colors, "#ffffff"]);
    });
    sample.addEventListener("click", async () => {
        if (sampling || !colors.length) return;
        const target = box;
        const index = active;
        const pending = new AbortController();
        sampling = pending;
        try {
            const { sRGBHex } = await new window.EyeDropper().open({ signal: pending.signal });
            if (target === box && !pending.signal.aborted) setColor(index, sRGBHex);
        } catch {
            // Escape and the browser's picker cancellation leave the palette intact.
        } finally {
            sampling = null;
        }
    });
    function update(next, reset = false) {
        if (reset) active = 0;
        box = next;
        colors = paletteColors(box);
        active = Math.min(active, Math.max(0, colors.length - 1));
        while (cells.length > colors.length) cells.pop().swatch.remove();
        while (cells.length < colors.length) cells.push(createCell(cells.length));
        cells.forEach(({ swatch, input }, index) => {
            const color = colors[index];
            const label = tr("Edit color {number}", { number: index + 1 });
            if (input.value !== color) input.value = color;
            input.setAttribute("aria-label", label);
            input.title = color.toUpperCase() + " · " + tr("Right-click to remove this color");
            swatch.style.setProperty("--nd-layout-color", color);
        });
        markActive();
        root.setAttribute("aria-label", tr("Palette"));
        add.setAttribute("aria-label", tr("Add color"));
        add.title = colors.length >= PALETTE_LIMIT ? tr("Up to five colors") : tr("Add color");
        add.disabled = !box || colors.length >= PALETTE_LIMIT;
        sample.setAttribute("aria-label", tr("Pick a colour from the screen"));
        sample.title = tr("Pick a colour from the screen");
        sample.hidden = typeof window.EyeDropper !== "function";
        sample.disabled = !colors.length;
    }
    return { root, update, destroy() { sampling?.abort(); } };
}
