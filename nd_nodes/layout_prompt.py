"""Draw a layout and export it as a preview, pixel boxes and structured JSON."""

import hashlib
import json
import math

from PIL import Image

import nodes
from comfy_extras import nodes_bounding_boxes as boxes


def _incoming_regions(bboxes, width, height):
    if isinstance(bboxes, str):
        bboxes = json.loads(bboxes) if bboxes.strip() else None
    pixels = boxes.boxes_from_input(bboxes, width, height)
    if not pixels:
        return None, []
    source = json.dumps(bboxes, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    key = hashlib.sha256(source.encode()).hexdigest()
    regions = boxes.boxes_to_regions(pixels, width, height)
    return key, regions


def _background_preview(background, width, height):
    image = boxes._bg_from_image(background)
    if image is None:
        return None
    scale = min(1.0, 1024 / max(width, height))
    size = (max(1, round(width * scale)), max(1, round(height * scale)))
    return image.resize(size, Image.Resampling.LANCZOS) if image.size != size else image


def _centered_edges(start, end, size):
    center = size // 2
    return (
        math.floor(round(start * size / 1000, 9)) - center,
        math.ceil(round(end * size / 1000, 9)) - center,
    )


OUTPUT_MODE_MOSS = "MOSS-Image"
OUTPUT_MODE_IDEOGRAM = "Ideogram 4.6"
OUTPUT_MODES = (OUTPUT_MODE_MOSS, OUTPUT_MODE_IDEOGRAM)

# A first "object" box that covers (almost) the whole canvas is the scene itself,
# so Ideogram gets it as `background` instead of as a placeable element.
_FULL_CANVAS_MARGIN = 10


def _percent(value):
    return f"{round(value / 10)}%"


def _verbal_location(bbox):
    """Describe a 0-1000 [y_min, x_min, y_max, x_max] box in words, viewed from the top-left."""
    y0, x0, y1, x1 = bbox
    cy, cx = (y0 + y1) / 2, (x0 + x1) / 2
    vertical = "top" if cy < 333 else "bottom" if cy > 667 else "center"
    horizontal = "left" if cx < 333 else "right" if cx > 667 else "center"
    if vertical == horizontal == "center":
        area = "center"
    elif horizontal == "center":
        area = f"{vertical}-center"
    elif vertical == "center":
        area = f"center-{horizontal}"
    else:
        area = f"{vertical}-{horizontal}"
    return (
        f"Located in the {area} area, from {_percent(y0)} to {_percent(y1)} of the frame height "
        f"from the top and from {_percent(x0)} to {_percent(x1)} of the frame width from the left."
    )


def _sentence(text):
    text = text.strip()
    return text + "." if text and text[-1] not in ".!?" else text


def _ideogram_palette(palette):
    """Uppercase #RRGGBB only (Ideogram rejects #RGB), at most 5 colors."""
    colors = []
    for color in palette or []:
        color = str(color).strip().upper()
        if len(color) == 4 and color[0] == "#":
            color = "#" + "".join(ch * 2 for ch in color[1:])
        if len(color) == 7 and color[0] == "#" and all(ch in "0123456789ABCDEF" for ch in color[1:]):
            colors.append(color)
    return colors[:5]


def _is_full_canvas(bbox):
    y0, x0, y1, x1 = bbox
    low, high = _FULL_CANVAS_MARGIN, 1000 - _FULL_CANVAS_MARGIN
    return y0 <= low and x0 <= low and y1 >= high and x1 >= high


def _ideogram_prompt(caption, regions):
    """Ideogram 4.6 text-to-image JSON caption.

    Key order and key set follow the official caption verifier: top-level
    high_level_description / compositional_deconstruction (style_description is
    optional and left out, since the layout has no style data), then background and
    elements with type, bbox [y_min, x_min, y_max, x_max] (integers 0-1000 from the
    top-left), text (text elements only), desc and color_palette.
    """
    elements = []
    background = ""
    for index, (region, element) in enumerate(zip(regions, boxes.build_elements(regions))):
        bbox = [int(value) for value in element["bbox"]]
        desc = _sentence(str(element.get("desc") or ""))
        palette = _ideogram_palette(element.get("color_palette"))
        if (index == 0 and region.get("type") not in ("text", "character")
                and _is_full_canvas(bbox)):
            background = desc
            if palette:
                background = f"{background} Color palette: {', '.join(palette)}.".strip()
            continue
        desc = f"{desc} {_verbal_location(bbox)}".strip()
        item = {"type": element["type"], "bbox": bbox}
        if element["type"] == "text":
            item["text"] = element["text"]
        item["desc"] = desc
        if palette:
            item["color_palette"] = palette
        elements.append(item)

    return json.dumps({
        "high_level_description": caption.strip(),
        "compositional_deconstruction": {
            "background": background,
            "elements": elements,
        },
    }, ensure_ascii=False, separators=(",", ":"))


def _layout_prompt(caption, regions, width, height):
    items = []
    for region, element in zip(regions, boxes.build_elements(regions)):
        label = region.get("type")
        if label not in ("text", "character"):
            label = "object"
        item = {"label": label, "caption": element["desc"]}
        if label == "text":
            item["text"] = element["text"]
        if element.get("color_palette"):
            item["palette"] = element["color_palette"]
        y0, x0, y1, x1 = element["bbox"]
        top, bottom = _centered_edges(y0, y1, height)
        left, right = _centered_edges(x0, x1, width)
        item["bbox"] = [top, left, bottom, right]
        items.append(item)

    return json.dumps({
        "summary": {"caption": caption.strip()},
        "items": items,
        "bbox_coord_space": "abs_centralized",
        "bbox_format": "yxyx",
    }, ensure_ascii=False, separators=(",", ":"))


class NDLayoutPrompt:
    CATEGORY = "Neural Dreamer/Prompt"
    DESCRIPTION = "Draw bounding boxes and build a JSON layout prompt (MOSS-Image or Ideogram 4.6 format)."
    FUNCTION = "build_prompt"
    OUTPUT_NODE = True
    RETURN_TYPES = ("IMAGE", "BOUNDING_BOX", "STRING")
    RETURN_NAMES = ("preview", "bboxes", "prompt")

    @classmethod
    def INPUT_TYPES(cls):
        dimension = {"default": 1024, "min": 64, "max": 16384, "step": 16}
        return {
            "required": {
                "width": ("INT", dict(dimension)),
                "height": ("INT", dict(dimension)),
                "layout": ("STRING", {"default": "{}", "socketless": True}),
            },
            "optional": {
                "background": ("IMAGE",),
                "bboxes": ("BOUNDING_BOX,ARRAY,STRING", {"forceInput": True}),
                "output_mode": (list(OUTPUT_MODES), {
                    "default": OUTPUT_MODE_MOSS,
                    "tooltip": "Format of the prompt output. MOSS-Image: pixel boxes from the canvas center. "
                               "Ideogram 4.6: JSON caption with 0-1000 boxes and a verbal location in each description.",
                }),
            },
        }

    def build_prompt(self, width, height, layout, background=None, bboxes=None, output_mode=OUTPUT_MODE_MOSS):
        if output_mode not in OUTPUT_MODES:
            raise ValueError(f"Unknown output mode {output_mode!r}. Use one of: {', '.join(OUTPUT_MODES)}.")
        if not 64 <= width <= 16384 or not 64 <= height <= 16384:
            raise ValueError("Canvas width and height must be between 64 and 16384.")
        state = json.loads(layout)
        regions = [region for region in state.get("boxes", []) if isinstance(region, dict)]
        caption = state.get("caption", "")
        key, incoming = _incoming_regions(bboxes, width, height)
        ui = {
            "nd_layout_dims": [width, height],
            "nd_layout_background": [],
            "nd_layout_revision": [state.get("revision", 0)],
        }
        if key and key != state.get("source_key"):
            regions = incoming
            ui["nd_layout_import"] = [{
                "key": key,
                "boxes": regions,
                "revision": state.get("revision", 0),
            }]
        if background is not None and len(background):
            saved = nodes.PreviewImage().save_images(background[:1], "nd.layout.background")
            ui["nd_layout_background"] = saved["ui"]["images"]

        if output_mode == OUTPUT_MODE_IDEOGRAM:
            prompt = _ideogram_prompt(caption, regions)
        else:
            prompt = _layout_prompt(caption, regions, width, height)
        preview = boxes.render_preview(regions, width, height, _background_preview(background, width, height))
        return {"ui": ui, "result": (preview, boxes.fractions_to_bbox_frame(regions, width, height), prompt)}


NODE_CLASS_MAPPINGS = {"NDLayoutPrompt": NDLayoutPrompt}
NODE_DISPLAY_NAME_MAPPINGS = {"NDLayoutPrompt": "ND Layout Prompt"}
