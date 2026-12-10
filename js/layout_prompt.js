// Neural Dreamer Nodes — layout prompt editor for both ComfyUI renderers.
import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
import { bindCanvasNavigation, chain, dirty, dropHiddenSockets, el, hideWidget, injectStyleOnce, isSelected } from "./nd_common.js";
import { commonLang, LANG_EVENT, loadLang, T } from "./nd_i18n.js";
import { LAYOUT_STYLE, layoutHeightGrip, layoutIcon, layoutPalette, layoutSelect, layoutText, paletteColors } from "./layout_prompt_ui.js";

const NODE = "NDLayoutPrompt";
const DIMENSIONS = ["width", "height"];
const CORNERS = ["nw", "ne", "sw", "se"];
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

const BOX_COLORS = ["#8f9bff", "#45cdb0", "#f3ba63", "#e58cbb", "#73b8f7"];
let activeEditor = null;

function readState(value) {
    try {
        const state = JSON.parse(value);
        return {
            ...state,
            boxes: Array.isArray(state.boxes) ? state.boxes.filter((box) => box && typeof box === "object" && !Array.isArray(box)) : [],
            caption: typeof state.caption === "string" ? state.caption : "",
            source_key: state.source_key ?? null,
            revision: Number.isSafeInteger(state.revision) ? state.revision : 0,
        };
    } catch {
        return { boxes: [], caption: "", source_key: null, revision: 0 };
    }
}

function newBox(rect) {
    return { ...rect, type: "obj", name: "", desc: "", text: "", palette: [] };
}

function rectBetween(a, b) {
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

function dragBox(gesture, p) {
    const { start, box, corner } = gesture;
    if (!box) return newBox(rectBetween(start, p));
    if (!corner) {
        return { ...box, x: clamp(box.x + p.x - start.x, 0, 1 - box.w), y: clamp(box.y + p.y - start.y, 0, 1 - box.h) };
    }
    const right = corner.endsWith("e");
    const bottom = corner.startsWith("s");
    const opposite = { x: right ? box.x : box.x + box.w, y: bottom ? box.y : box.y + box.h };
    const point = {
        x: right ? Math.max(p.x, opposite.x + 0.004) : Math.min(p.x, opposite.x - 0.004),
        y: bottom ? Math.max(p.y, opposite.y + 0.004) : Math.min(p.y, opposite.y - 0.004),
    };
    return { ...box, ...rectBetween(opposite, { x: clamp(point.x), y: clamp(point.y) }) };
}

function createEditor(controller, tr, {
    panel, showDimensions, showBackgroundToggle, backgroundVisible, openMenu, icon, createDropdown, createPrompt,
    onBackgroundChange, onExpand, ownsGraphFocus, fieldHeights, onFieldHeight,
}) {
    let selected = -1;
    let shownSelection = -1;
    let gesture = null;
    let inlineKey = null;
    let expanded = false;
    let inlineHeight = 132;
    let resetTimer;
    const heights = { scene: 52, box: 52 };
    const keyboard = new AbortController();
    const labels = [];
    const label = (key, set) => labels.push(() => set(tr(key)));
    const boxTitle = (box, index) => {
        const name = typeof box.name === "string" ? box.name.trim().replace(/\s+/g, " ") : "";
        return name ? (index + 1) + " · " + name : tr("Box {number}", { number: index + 1 });
    };
    const makeText = (rows, change, maxLength) => layoutText({ rows, change, tr, createPrompt, maxLength });

    const root = el("div", panel ? "nd-layout nd-layout-panel" : "nd-layout");
    root.dataset.ndScroll = "";
    const activate = () => { activeEditor = root; };
    root.addEventListener("pointerdown", activate, true);
    root.addEventListener("focusin", activate);
    const caption = makeText(2, (value) => controller.commit({ caption: value }, view));
    label("Describe the whole image", (text) => { caption.input.placeholder = text; });
    const stage = el("div", "nd-layout-stage");
    const canvas = el("canvas");
    canvas.tabIndex = 0;
    label("Bounding box canvas", (text) => canvas.setAttribute("aria-label", text));
    const ctx = canvas.getContext("2d");
    const hint = el("div", "nd-layout-canvas-hint");
    const hintText = el("span");
    hint.setAttribute("aria-hidden", "true");
    hint.append(icon("crosshair", 21), hintText);
    label("Drag to draw a box", (text) => { hintText.textContent = text; });
    stage.append(canvas, hint);
    const bar = el("div", "nd-layout-bar");
    const dims = el("span", "nd-layout-dims");
    const picker = layoutSelect({ icon, openMenu, createDropdown, onChange: selectBox, onReorder: moveLayer });
    picker.button.classList.add("nd-layout-boxes");
    label("Selected box", (text) => picker.button.setAttribute("aria-label", text));
    const meta = el("div", "nd-layout-meta");
    const name = el("input", "nd-layout-input");
    name.type = "text";
    name.maxLength = 64;
    name.addEventListener("input", () => edit("name", name.value));
    const desc = makeText(2, (value) => edit("desc", value));
    const type = layoutSelect({ icon, openMenu, createDropdown, onChange: (value) => edit("type", value) });
    const literal = makeText(2, (value) => edit("text", value));
    const palette = layoutPalette({ tr, icon, change: (colors) => edit("palette", colors) });
    const paletteField = el("div", "nd-layout-field");
    const paletteLabel = el("span", "nd-layout-field-label");
    label("Palette", (text) => { paletteLabel.textContent = text; });
    paletteField.append(paletteLabel, palette.root);
    function field(key, control, content = control) {
        const wrapper = el("div", "nd-layout-field");
        const title = el("span", "nd-layout-field-label");
        label(key, (text) => { title.textContent = text; control.setAttribute("aria-label", text); });
        wrapper.append(title, content);
        return wrapper;
    }
    const textField = field("Text in image", literal.input, literal.root);
    function button(iconName, title, action, textKey, className = "") {
        const control = el("button", ("nd-layout-btn " + className).trim());
        control.type = "button";
        control.append(icon(iconName, 16));
        if (textKey) {
            const name = el("span");
            label(textKey, (text) => { name.textContent = text; });
            control.append(name);
        }
        label(title, (text) => { control.title = text; control.setAttribute("aria-label", text); });
        control.addEventListener("click", action);
        return control;
    }

    function toggleButton(className, click) {
        const control = el("button", "nd-layout-btn nd-layout-btn-icon " + className);
        control.type = "button";
        control.addEventListener("click", click);
        return control;
    }
    const controls = el("div", "nd-layout-stage-controls");
    const background = toggleButton("nd-layout-background", () => {
        backgroundVisible = !backgroundVisible;
        onBackgroundChange?.(backgroundVisible);
        draw();
    });
    background.setAttribute("role", "switch");
    const expand = toggleButton("nd-layout-expand", () => setExpanded(!expanded));
    controls.append(background, expand);
    stage.append(controls);

    const inline = el("div", "nd-layout-inline");
    inline.hidden = true;
    const inlineTools = el("div", "nd-layout-inline-tools");
    const inlineCaption = button("pencil", "Edit caption on the canvas", () => switchInline("desc"), "Box caption");
    const inlineLiteral = button("text", "Edit text on the canvas", () => switchInline("text"), "Text in image");
    const inlineDone = button("check", "Close box editor", () => closeInline(true), null, "nd-layout-btn-icon");
    const inlineText = makeText(2, (value) => { if (inlineKey) edit(inlineKey, value); });
    const inlineGrip = layoutHeightGrip({ tr, get: () => inlineText.input.offsetHeight, set(height) {
        inlineHeight = clamp(Math.round(height), 64, 600);
        placeInline();
    } });
    inlineTools.append(inlineCaption, inlineLiteral, inlineDone);
    inline.append(inlineTools, inlineText.root, inlineGrip.grip);
    stage.append(inline);

    const add = button("plus", "Add a box to the center", () => {
        closeInline();
        const boxes = [...controller.state.boxes, newBox({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 })];
        selected = boxes.length - 1;
        controller.commit({ boxes }, view, true);
        canvas.focus({ preventScroll: true });
    }, "Add box", "nd-layout-btn-add");
    const back = button("up", "Move box earlier in the layout", () => reorder(-1), null, "nd-layout-btn-icon");
    const forward = button("down", "Move box later in the layout", () => reorder(1), null, "nd-layout-btn-icon");
    const remove = button("trash", "Delete selected box", deleteSelected, null, "nd-layout-btn-icon nd-layout-btn-delete");
    const lock = toggleButton("nd-layout-lock", () => {
        const box = controller.state.boxes[selected];
        if (box) edit("locked", !box.locked);
    });
    const actions = el("div", "nd-layout-actions");
    actions.append(lock, back, forward, remove);
    const metaTop = el("div", "nd-layout-meta-top");
    metaTop.append(field("Type", type.button), actions);
    const boxFields = el("div", "nd-layout-box-fields");
    boxFields.append(field("Box caption", desc.input, desc.root), textField);
    const resizeFields = (key) => layoutHeightGrip({
        tr, get: () => heights[key],
        set: (height) => setFieldHeights({ [key]: height }),
        finish: () => onFieldHeight?.(key, heights[key]),
    });
    const sceneGrip = resizeFields("scene");
    const boxGrip = resizeFields("box");
    meta.append(metaTop, field("Box name", name), boxFields, boxGrip.grip, paletteField);
    if (!panel) bar.append(dims);
    bar.append(picker.button, add);
    const scene = field("Scene caption", caption.input, caption.root);
    scene.classList.add("nd-layout-scene");
    scene.append(sceneGrip.grip);
    root.append(scene, bar);
    const sizeInputs = [];
    const size = el("div", "nd-layout-size");
    if (panel || showDimensions) {
        for (const [name, title] of [["width", "Width"], ["height", "Height"]]) {
            const input = el("input", "nd-layout-input");
            input.type = "number";
            input.min = "64";
            input.max = "16384";
            input.step = "16";
            input.addEventListener("change", () => {
                controller.setDimension(name, input.valueAsNumber);
                input.value = String(controller.dimensions()[DIMENSIONS.indexOf(name)].value);
            });
            sizeInputs.push(input);
            size.append(field(title, input));
        }
        size.hidden = !showDimensions;
        root.append(size);
    }
    const reset = el("div", "nd-layout-reset");
    const confirmReset = el("div", "nd-layout-reset nd-layout-reset-inner");
    confirmReset.hidden = true;
    const resetQuestion = el("span");
    label("Clear the entire layout?", (text) => { resetQuestion.textContent = text; });
    const startReset = button("trash", "Clear all", () => {
        startReset.hidden = true;
        confirmReset.hidden = false;
        resetTimer = setTimeout(cancelReset, 7000);
        cancel.focus({ preventScroll: true });
    }, "Clear all");
    const confirm = button("check", "Confirm clearing the layout", () => {
        cancelReset();
        controller.reset();
    }, "Clear", "nd-layout-reset-confirm");
    const cancel = button("x", "Cancel", cancelReset, "Cancel");
    confirmReset.append(resetQuestion, confirm, cancel);
    reset.append(startReset, confirmReset);
    root.append(stage, meta, reset);

    function cancelReset() {
        const focus = confirmReset.contains(document.activeElement);
        clearTimeout(resetTimer);
        confirmReset.hidden = true;
        startReset.hidden = false;
        if (focus) startReset.focus({ preventScroll: true });
    }

    function setFieldHeights(values) {
        for (const key of ["scene", "box"]) {
            if (Number.isFinite(values?.[key])) heights[key] = clamp(Math.round(values[key]), 36, 600);
        }
        caption.input.style.height = heights.scene + "px";
        desc.input.style.height = literal.input.style.height = heights.box + "px";
    }
    setFieldHeights(fieldHeights);

    function paintButton(button, iconName, title) {
        if (button.dataset.icon !== iconName) {
            button.dataset.icon = iconName;
            button.replaceChildren((iconName === "collapse" ? layoutIcon : icon)(iconName, 16));
        }
        button.title = title;
        button.setAttribute("aria-label", title);
    }

    function setExpanded(value) {
        expanded = value;
        cancelReset();
        root.classList.toggle("nd-layout-expanded", value);
        expand.setAttribute("aria-expanded", String(value));
        paintButton(expand, value ? "collapse" : "expand", value ? tr("Restore layout editor") : tr("Expand canvas"));
        picker.close();
        type.close();
        onExpand?.(value);
        resize();
    }

    function selectBox(index) {
        if (index !== selected) closeInline();
        selected = index;
        showSelection();
    }

    function closeInline(focus = false) {
        inlineKey = null;
        inline.hidden = true;
        stage.style.removeProperty("--nd-layout-inline-min");
        if (focus) canvas.focus({ preventScroll: true });
    }

    function switchInline(key) {
        inlineKey = key;
        showSelection();
        inlineText.input.focus({ preventScroll: true });
    }

    function updateInline(box) {
        if (!inlineKey) return;
        const isText = box.type === "text";
        if (!isText) inlineKey = "desc";
        inlineCaption.hidden = !isText;
        inlineLiteral.hidden = !isText;
        inlineCaption.setAttribute("aria-pressed", String(inlineKey === "desc"));
        inlineLiteral.setAttribute("aria-pressed", String(inlineKey === "text"));
        inlineText.input.setAttribute("aria-label", inlineKey === "desc" ? tr("Box caption on the canvas") : tr("Text in image on the canvas"));
        inlineText.update(String(box[inlineKey] ?? ""));
        inline.hidden = false;
    }

    function placeInline() {
        const box = controller.state.boxes[selected];
        if (inline.hidden || !box || !stage.clientWidth || !stage.clientHeight) return;
        const w = canvas.offsetWidth, h = canvas.offsetHeight;
        const width = Math.min(Math.max(340, box.w * w - 10), stage.clientWidth - 12);
        inline.style.width = width + "px";
        const overhead = inlineTools.offsetHeight + inlineGrip.grip.offsetHeight +
            inlineText.root.offsetHeight - inlineText.input.offsetHeight + 24;
        stage.style.setProperty("--nd-layout-inline-min", inlineHeight + overhead + 12 + "px");
        const available = stage.clientHeight - 12;
        inlineText.input.style.height = Math.max(36, Math.min(inlineHeight, available - overhead)) + "px";
        const height = Math.min(inline.offsetHeight, available);
        const left = clamp(canvas.offsetLeft + box.x * w + 5, 6, stage.clientWidth - width - 6);
        const top = clamp(canvas.offsetTop + box.y * h + 5, 6, stage.clientHeight - height - 6);
        inline.style.maxHeight = available + "px";
        inline.style.left = left + "px";
        inline.style.top = top + "px";
    }

    function deleteSelected() {
        if (!controller.state.boxes[selected]) return;
        closeInline();
        const boxes = controller.state.boxes.filter((_, index) => index !== selected);
        selected = Math.min(selected, boxes.length - 1);
        shownSelection = -1;
        controller.commit({ boxes }, view, true);
        canvas.focus({ preventScroll: true });
    }

    window.addEventListener("keydown", (event) => {
        const target = event.target;
        const inside = target instanceof Node && root.contains(target);
        if (target === document.body && activeEditor !== root) return;
        if (!inside && (!root.isConnected || !root.getClientRects().length || !ownsGraphFocus?.(target))) return;
        if (event.key === "Escape" && (inlineKey || expanded)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (inlineKey) closeInline(true);
            else setExpanded(false);
        } else if (event.key === "Escape" && !confirmReset.hidden) {
            event.preventDefault();
            event.stopImmediatePropagation();
            cancelReset();
        } else if (event.key === "Delete" && !event.defaultPrevented && !event.isComposing &&
            !event.ctrlKey && !event.metaKey && !event.altKey &&
            !(target instanceof Element && target.closest("textarea,input,select,[contenteditable='true']")) &&
            (selected >= 0 || (inside && event.repeat))) {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (!event.repeat) deleteSelected();
        }
    }, { capture: true, signal: keyboard.signal });

    function resize() {
        const sizes = controller.dimensions();
        const [width, height] = sizes.map(({ value }) => value);
        dims.textContent = width + " × " + height;
        for (const [index, input] of sizeInputs.entries()) {
            const { value, linked } = sizes[index];
            input.disabled = linked;
            if (linked || document.activeElement !== input) input.value = String(value);
        }
        if (!stage.clientWidth || !stage.clientHeight) return;
        const scale = Math.min(stage.clientWidth / width, stage.clientHeight / height);
        const w = width * scale;
        const h = height * scale;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const pixelWidth = Math.max(1, Math.round(w * dpr));
        const pixelHeight = Math.max(1, Math.round(h * dpr));
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
        draw();
    }

    function boxColor(box, index, accent) {
        return paletteColors(box)[0] || (index === 0 ? accent : BOX_COLORS[index % BOX_COLORS.length]);
    }

    function draw() {
        const { width: w, height: h } = canvas;
        const { image, state } = controller;
        const boxes = gesture?.draft
            ? [...state.boxes.slice(0, gesture.index), gesture.draft, ...state.boxes.slice(gesture.index + 1)]
            : state.boxes;
        const theme = getComputedStyle(root);
        const accent = theme.getPropertyValue("--ndlp-accent").trim() || BOX_COLORS[0];
        const supplied = !!(image?.complete && image.naturalWidth);
        const hasImage = supplied && backgroundVisible !== false;
        background.hidden = !(showBackgroundToggle && supplied);
        background.setAttribute("aria-checked", String(hasImage));
        paintButton(background, hasImage ? "eye" : "eyeOff", hasImage ? tr("Hide background") : tr("Show background"));
        hint.hidden = expanded || boxes.length > 0 || hasImage;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = theme.getPropertyValue("--ndlp-surface").trim() || "#262c38";
        ctx.fillRect(0, 0, w, h);
        if (hasImage) {
            ctx.globalAlpha = 0.72;
            ctx.drawImage(image, 0, 0, w, h);
            ctx.globalAlpha = 1;
        } else {
            ctx.fillStyle = accent;
            ctx.globalAlpha = 0.15;
            for (let x = 10; x < w; x += 16) {
                for (let y = 10; y < h; y += 16) ctx.fillRect(x, y, 1.4, 1.4);
            }
            ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
        ctx.globalAlpha = 1;
        ctx.font = "600 12px system-ui";
        boxes.forEach((box, i) => {
            const x = box.x * w, y = box.y * h, bw = box.w * w, bh = box.h * h;
            const color = boxColor(box, i, accent);
            ctx.fillStyle = color;
            ctx.globalAlpha = i === selected ? 0.22 : 0.12;
            ctx.fillRect(x, y, bw, bh);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = color;
            ctx.lineWidth = i === selected ? 2.5 : 1.35;
            if (box.locked) ctx.setLineDash([5, 3]);
            ctx.strokeRect(x, y, bw, bh);
            if (box.locked) ctx.setLineDash([]);
            const title = boxTitle(box, i);
            if (bw > 21 && bh > 21) {
                const badgeWidth = Math.min(bw - 10, ctx.measureText(title).width + 12);
                ctx.beginPath();
                ctx.roundRect(x + 5, y + 5, badgeWidth, 17, 4);
                ctx.fillStyle = "#101320e6";
                ctx.fill();
                ctx.fillStyle = "#f5f6ff";
                ctx.fillText(title, x + 10, y + 17, badgeWidth - 9);
            }
            if (i === selected && !box.locked) {
                for (const [cx, cy] of [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]]) {
                    ctx.fillStyle = "#101320";
                    ctx.fillRect(cx - 4, cy - 4, 8, 8);
                    ctx.fillStyle = color;
                    ctx.fillRect(cx - 2.5, cy - 2.5, 5, 5);
                }
            }
        });
        placeInline();
    }

    function showSelection() {
        const { state } = controller;
        const box = state.boxes[selected];
        if (!box) selected = -1;
        const accent = getComputedStyle(root).getPropertyValue("--ndlp-accent").trim() || BOX_COLORS[0];
        const choices = state.boxes.map((item, i) => ({ value: i, label: boxTitle(item, i), color: boxColor(item, i, accent), locked: !!item.locked }));
        picker.update(choices, selected, tr("Select a box"));
        meta.hidden = !box;
        remove.disabled = !box;
        back.disabled = selected < 1;
        forward.disabled = !box || selected === state.boxes.length - 1;
        palette.update(box, shownSelection !== selected);
        shownSelection = selected;
        if (box) {
            lock.setAttribute("aria-pressed", String(!!box.locked));
            paintButton(lock, box.locked ? "lock" : "unlock", box.locked ? tr("Unlock box") : tr("Lock box"));
            meta.style.setProperty("--nd-layout-selected", boxColor(box, selected, accent));
            inline.style.setProperty("--nd-layout-selected", boxColor(box, selected, accent));
            const value = String(box.name ?? "");
            if (name.value !== value) name.value = value;
            desc.update(String(box.desc ?? ""));
            type.update([
                { value: "obj", label: tr("Object") },
                { value: "character", label: tr("Character") },
                { value: "text", label: tr("Text") },
            ], box.type || "obj", tr("Object"));
            literal.update(String(box.text ?? ""));
            textField.hidden = box.type !== "text";
            updateInline(box);
        } else {
            type.close();
            closeInline();
        }
        draw();
    }

    function reorder(offset) {
        moveLayer(selected, selected + offset);
    }

    function moveLayer(from, to) {
        closeInline();
        const boxes = [...controller.state.boxes];
        if (!boxes[from] || !boxes[to] || from === to) return;
        const [box] = boxes.splice(from, 1);
        boxes.splice(to, 0, box);
        selected = to;
        controller.commit({ boxes }, view, true);
    }

    function edit(name, value) {
        const boxes = [...controller.state.boxes];
        if (!boxes[selected]) return;
        boxes[selected] = { ...boxes[selected], [name]: value };
        controller.commit({ boxes }, view);
    }

    function pointer(event) {
        const bounds = canvas.getBoundingClientRect();
        return {
            x: clamp((event.clientX - bounds.left) / bounds.width),
            y: clamp((event.clientY - bounds.top) / bounds.height),
            dx: 8 / bounds.width,
            dy: 8 / bounds.height,
        };
    }

    function cornerAt(p) {
        const box = controller.state.boxes[selected];
        if (!box || box.locked) return null;
        const spots = [[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]];
        const index = spots.findIndex(([x, y]) => Math.abs(p.x - x) < p.dx && Math.abs(p.y - y) < p.dy);
        return CORNERS[index] ?? null;
    }

    function boxAt(p) {
        return controller.state.boxes.findLastIndex((box) =>
            !box.locked && p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h);
    }

    canvas.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || gesture) return;
        closeInline();
        canvas.focus({ preventScroll: true });
        const { state } = controller;
        const p = pointer(event);
        const corner = cornerAt(p);
        const index = corner ? selected : boxAt(p);
        selected = index;
        draw();
        gesture = {
            state, index: index < 0 ? state.boxes.length : index,
            pointerId: event.pointerId, start: p, corner, box: state.boxes[index],
        };
        canvas.setPointerCapture(event.pointerId);
        event.preventDefault();
    });
    canvas.addEventListener("dblclick", (event) => {
        const index = boxAt(pointer(event));
        if (index < 0) return;
        event.preventDefault();
        event.stopPropagation();
        selected = index;
        switchInline("desc");
    });
    canvas.addEventListener("pointermove", (event) => {
        if (!gesture || event.pointerId !== gesture.pointerId) return;
        const p = pointer(event);
        if (!gesture.draft && Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) < 0.004) return;
        gesture.draft = dragBox(gesture, p);
        selected = gesture.index;
        draw();
    });
    function finishGesture(event, save) {
        if (!gesture || event.pointerId !== gesture.pointerId) return;
        const { draft, index, state, box } = gesture;
        gesture = null;
        if (save && state === controller.state && draft && (box || (draft.w >= 0.004 && draft.h >= 0.004))) {
            const boxes = [...state.boxes];
            boxes[index] = draft;
            controller.commit({ boxes }, view, !box);
        } else showSelection();
    }
    canvas.addEventListener("pointerup", (event) => finishGesture(event, true));
    canvas.addEventListener("pointercancel", (event) => finishGesture(event, false));
    canvas.addEventListener("lostpointercapture", (event) => finishGesture(event, false));

    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    const view = {
        root,
        draw,
        refresh(reset = false) {
            if (reset) {
                selected = -1;
                closeInline();
                cancelReset();
            }
            if (gesture && gesture.state !== controller.state) {
                const { pointerId } = gesture;
                gesture = null;
                if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
            }
            caption.update(controller.state.caption);
            showSelection();
            resize();
        },
        localize() {
            labels.forEach((apply) => apply());
            for (const grip of [sceneGrip, boxGrip, inlineGrip]) grip.localize();
            expand.setAttribute("aria-expanded", String(expanded));
            paintButton(expand, expanded ? "collapse" : "expand", expanded ? tr("Restore layout editor") : tr("Expand canvas"));
            caption.update(controller.state.caption);
            showSelection();
        },
        setShowDimensions(visible) {
            view.setPreferences({ showDimensions: visible });
        },
        setPreferences({
            showDimensions: visible = !size.hidden,
            showBackgroundToggle: showToggle = showBackgroundToggle,
            backgroundVisible: drawBackground = backgroundVisible,
            fieldHeights: savedHeights,
        }) {
            const hideDimensions = !visible;
            const dimensionsChanged = size.hidden !== hideDimensions;
            const backgroundChanged = showBackgroundToggle !== showToggle || backgroundVisible !== drawBackground;
            size.hidden = hideDimensions;
            showBackgroundToggle = showToggle;
            backgroundVisible = drawBackground;
            if (savedHeights) setFieldHeights(savedHeights);
            if (dimensionsChanged) resize();
            else if (backgroundChanged) draw();
        },
        resize,
        destroy() {
            observer.disconnect();
            clearTimeout(resetTimer);
            keyboard.abort();
            picker.close();
            type.close();
            palette.destroy();
            if (expanded) onExpand?.(false);
            if (activeEditor === root) activeEditor = null;
            root.remove();
        },
    };
    view.localize();
    view.refresh();
    return view;
}

function setup(node) {
    const stored = hideWidget(node, "layout");
    if (!stored) return null;
    injectStyleOnce("nd-layout-prompt-style", LAYOUT_STYLE);
    const views = new Set();
    const inputLink = (name) => node.inputs?.find((input) => input.name === name)?.link ?? null;
    const widgetOf = (name) => node.widgets?.find((widget) => widget.name === name);
    let links = DIMENSIONS.map(inputLink);
    let backgroundLink = inputLink("background");
    let remote = [];
    let backgroundUrl = null;
    let saveTimer;
    let resetRevision = -1;
    const dimensionsVisibility = new Map();

    function expandGraph(expanded) {
        if (expanded) {
            for (const name of DIMENSIONS) {
                const widget = widgetOf(name);
                if (!widget) continue;
                widget.options ??= {};
                dimensionsVisibility.set(widget, { hidden: widget.hidden, option: widget.options.hidden });
                widget.hidden = widget.options.hidden = true;
            }
        } else {
            for (const [widget, saved] of dimensionsVisibility) {
                widget.hidden = saved.hidden;
                if (saved.option === undefined) delete widget.options.hidden;
                else widget.options.hidden = saved.option;
            }
            dimensionsVisibility.clear();
        }
        dirty();
    }

    function markChanged() {
        dirty();
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
            if (tracker?.captureCanvasState) tracker.captureCanvasState();
            else tracker?.checkState?.();
        }, 300);
    }

    function updateBackground(file) {
        const url = file ? api.apiURL("/view?" + new URLSearchParams(file)) : null;
        if (url === backgroundUrl) return;
        backgroundUrl = url;
        const image = url ? new Image() : null;
        controller.image = image;
        if (image) {
            image.onload = () => {
                if (image === controller.image) views.forEach((view) => view.draw());
            };
            image.src = url;
        }
        views.forEach((view) => view.draw());
    }

    const controller = {
        state: readState(stored.value),
        image: null,
        dimensions: () => DIMENSIONS.map((name, index) => {
            const linked = inputLink(name) != null;
            const local = Number(widgetOf(name)?.value) || 1024;
            return { value: (linked ? remote[index] : null) ?? local, linked };
        }),
        setDimension(name, value) {
            const widget = widgetOf(name);
            if (!widget || inputLink(name) != null || !Number.isFinite(value)) return;
            const next = clamp(Math.round(value), 64, 16384);
            if (widget.value === next) return;
            widget.value = next;
            widget.callback?.(next, app.canvas, node);
            markChanged();
        },
        commit(patch, origin, structure = false) {
            this.state = { ...this.state, ...patch, revision: this.state.revision + 1 };
            stored.value = JSON.stringify(this.state);
            views.forEach((view) => view.refresh(structure && view !== origin));
            markChanged();
        },
        reset() {
            resetRevision = this.state.revision + 1;
            this.state = { ...readState("{}"), revision: this.state.revision };
            remote = [];
            if (node.properties) delete node.properties.nd_layout_dims;
            updateBackground(null);
            for (const name of DIMENSIONS) this.setDimension(name, 1024);
            this.commit({}, null, true);
        },
    };

    const resize = () => views.forEach((view) => view.resize());
    for (const name of DIMENSIONS) {
        const widget = widgetOf(name);
        if (!widget) continue;
        const callback = widget.callback;
        widget.callback = function (...args) {
            const result = callback?.apply(this, args);
            resize();
            return result;
        };
    }

    // Both the graph and the panel mount independent views of this node's saved layout.
    function mountEditor(host, { lang = commonLang, icon = layoutIcon, ...options } = {}) {
        const view = createEditor(controller, (key, vars) => T(lang(), key, vars), { ...options, icon });
        views.add(view);
        host.append(view.root);
        let loaded;
        function localize() {
            const current = lang();
            if (current === loaded) return;
            loaded = current;
            loadLang(current).then(() => {
                if (views.has(view) && lang() === current) view.localize();
            });
        }
        localize();
        return {
            resize: view.resize,
            setShowDimensions: view.setShowDimensions,
            setPreferences: view.setPreferences,
            localize,
            destroy() {
                views.delete(view);
                view.destroy();
            },
        };
    }
    node.ndApi = { kind: "layout-prompt", version: 1, mountEditor };

    const host = el("div");
    host.style.height = "100%";
    const graphView = mountEditor(host, {
        onExpand: expandGraph,
        fieldHeights: node.properties?.nd_layout_field_heights,
        onFieldHeight(key, value) {
            node.properties ??= {};
            node.properties.nd_layout_field_heights = { ...node.properties.nd_layout_field_heights, [key]: value };
            markChanged();
        },
        ownsGraphFocus: (target) => isSelected(node) && (target === app.canvas?.canvas || target === document.body),
    });
    bindCanvasNavigation(host, node);
    node.addDOMWidget("nd_layout_editor", "ND_LAYOUT_EDITOR", host, {
        serialize: false,
        hideOnZoom: false,
        getMinHeight: () => 330,
    });
    const localize = graphView.localize;
    window.addEventListener(LANG_EVENT, localize);

    return {
        restore() {
            dropHiddenSockets(node);
            links = DIMENSIONS.map(inputLink);
            backgroundLink = inputLink("background");
            controller.state = readState(stored.value);
            resetRevision = -1;
            remote = node.properties?.nd_layout_dims?.slice?.() || [];
            views.forEach((view) => view.refresh(true));
            graphView.setPreferences({ fieldHeights: { scene: 52, box: 52, ...node.properties?.nd_layout_field_heights } });
        },
        connectionsChanged() {
            const next = DIMENSIONS.map(inputLink);
            for (const [index, link] of next.entries()) {
                if (link !== links[index]) remote[index] = null;
            }
            links = next;
            const background = inputLink("background");
            if (background !== backgroundLink) updateBackground(null);
            backgroundLink = background;
            resize();
        },
        update(output) {
            const size = output?.nd_layout_dims;
            if (!Array.isArray(size) || size.length !== 2) return;
            if (resetRevision >= 0 && (output.nd_layout_revision?.[0] ?? -1) < resetRevision) return;
            remote = size.slice();
            node.properties ??= {};
            node.properties.nd_layout_dims = remote;
            const incoming = output.nd_layout_import?.[0];
            if (incoming && incoming.key !== controller.state.source_key) {
                // An execution that was queued before an edit may report a new
                // source. Acknowledge it without replacing the user's newer boxes.
                const replace = incoming.revision === controller.state.revision && Array.isArray(incoming.boxes);
                const patch = { source_key: incoming.key };
                if (replace) patch.boxes = incoming.boxes;
                controller.commit(patch, null, replace);
            }
            updateBackground(backgroundLink == null ? null : output.nd_layout_background?.[0]);
            resize();
            markChanged();
        },
        dispose() {
            clearTimeout(saveTimer);
            window.removeEventListener(LANG_EVENT, localize);
            views.forEach((view) => view.destroy());
            views.clear();
            delete node.ndApi;
        },
    };
}

const layouts = new WeakMap();

app.registerExtension({
    name: "NeuralDreamer.Nodes.LayoutPrompt",
    async beforeRegisterNodeDef(nodeType, nodeData) {
        if (nodeData.name !== NODE) return;
        const proto = nodeType.prototype;
        chain(proto, "onNodeCreated", function () {
            layouts.set(this, setup(this));
            this.setSize([Math.max(this.size[0], 410), Math.max(this.size[1], 590)]);
        });
        chain(proto, "onConfigure", function () {
            layouts.get(this)?.restore();
        });
        chain(proto, "onConnectionsChange", function () {
            layouts.get(this)?.connectionsChanged();
        });
        chain(proto, "onExecuted", function (output) {
            layouts.get(this)?.update(output);
        });
        chain(proto, "onRemoved", function () {
            layouts.get(this)?.dispose();
            layouts.delete(this);
        });
    },
});
