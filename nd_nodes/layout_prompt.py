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
    DESCRIPTION = "Draw bounding boxes and build a JSON layout prompt."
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
            },
        }

    def build_prompt(self, width, height, layout, background=None, bboxes=None):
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

        prompt = _layout_prompt(caption, regions, width, height)
        preview = boxes.render_preview(regions, width, height, _background_preview(background, width, height))
        return {"ui": ui, "result": (preview, boxes.fractions_to_bbox_frame(regions, width, height), prompt)}


NODE_CLASS_MAPPINGS = {"NDLayoutPrompt": NDLayoutPrompt}
NODE_DISPLAY_NAME_MAPPINGS = {"NDLayoutPrompt": "ND Layout Prompt"}
