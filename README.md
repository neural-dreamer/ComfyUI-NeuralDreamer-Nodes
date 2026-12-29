# Neural Dreamer Nodes

Custom nodes for [ComfyUI](https://github.com/comfyanonymous/ComfyUI) by Neural Dreamer.

[![Version](https://img.shields.io/badge/version-1.6.2-2f7de1)](https://github.com/neural-dreamer/ComfyUI-NeuralDreamer-Nodes/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f7de1)](LICENSE)

**English** · [Русский](README_RU.md) · [Changelog](CHANGELOG.md)

## Nodes

| Node | Category | Purpose |
|---|---|---|
| [ND Variant Preview Selector](#nd-variant-preview-selector) | `Neural Dreamer/Variant` | Pick a variant from an image batch; an optional button sends it to your own upscaler |
| [ND Live Preview Bridge](#nd-live-preview-bridge) | `Neural Dreamer/Variant` | Sends a live preview of the image being generated to the Variant Preview Selector |
| [ND Variant Slider Selector](#nd-variant-slider-selector) | `Neural Dreamer/Variant` | The same control without a preview: integer slider, toggle, Upscale button |
| [ND Show Any As Text](#nd-show-any-as-text) | `Neural Dreamer/Utils` | Shows any value as text, with note tabs |
| [ND Slider](#nd-slider) | `Neural Dreamer/Utils` | A slider with a configurable range; outputs INT or FLOAT |
| [ND Character Builder](#nd-character-builder) | `Neural Dreamer/Prompt` | Character Prompt Builder |
| [ND Outfit Builder](#nd-outfit-builder) | `Neural Dreamer/Prompt` | Outfit description by slot, with styles; feeds the Character Builder |
| [ND Pose Builder](#nd-pose-builder) | `Neural Dreamer/Prompt` | Pose description: ready-made poses (Simple) or every part of the body (Advanced) |
| [ND Composition Settings](#nd-composition-settings) | `Neural Dreamer/Prompt` | Camera, lens and placement; one shot or a collage of up to 8 panels |
| [ND Layout Prompt](#nd-layout-prompt) | `Neural Dreamer/Prompt` | Draw bounding boxes and generate a JSON layout prompt. |
| [ND LoRA Stack](#nd-lora-stack) | `Neural Dreamer/Loaders` | A stack of LoRAs with previews (pictures and video), a gallery, an NSFW filter and ± buttons for the strength |
| [ND LoRA Stack H3 Temporal](#nd-lora-stack-h3-temporal) | `Neural Dreamer/Loaders` | The same stack for MiniMax H3: every LoRA works only in the seconds you choose, in the video and in its sound |
| [ND H3 Hybrid Sampler](#nd-h3-hybrid-sampler) | `Neural Dreamer/Sampling` | Hybrid sampling for MiniMax H3. Euler updates video and LCM updates audio during the same generation. |
| [ND Load Images](#nd-load-images) | `Neural Dreamer/Images` | 1–20 image blocks with upload, mask, crop/rotate/flip, Keep Proportion and a slider |
| [ND Resolution](#nd-resolution) | `Neural Dreamer/Images` | Image size from an aspect ratio and one number |
| [ND Batch Images](#nd-batch-images) | `Neural Dreamer/Images` | Joins images into one batch, fitting them to the size of the first |
| [ND Pack Parameters](#nd-pack-parameters--nd-unpack-parameters) | `Neural Dreamer/Parameters` | Packs any values into one wire |
| [ND Unpack Parameters](#nd-pack-parameters--nd-unpack-parameters) | `Neural Dreamer/Parameters` | Opens a parameters wire into separate outputs |
| [ND Multi Switch](#nd-multi-switch) | `Neural Dreamer/Logic` | Switches whole groups of values at once: true / false pairs, one output per pair |
| [ND Any Switch](#nd-any-switch) | `Neural Dreamer/Logic` | Passes on one of many inputs of any type, picked by an index; only that one runs |
| [ND ON / OFF](#nd-on--off) | `Neural Dreamer/Logic` | Passes a value through or drops it, as if the wire did not exist |
| [ND Bypass Upstream](#nd-bypass-upstream--nd-bypass-nodes--nd-bypass-groups) | `Neural Dreamer/Logic` | Bypasses the nodes that feed only this node, up to an optional border |
| [ND Bypass Nodes](#nd-bypass-upstream--nd-bypass-nodes--nd-bypass-groups) | `Neural Dreamer/Logic` | Bypasses single nodes wired to its pins, each with its own switch |
| [ND Bypass Groups](#nd-bypass-upstream--nd-bypass-nodes--nd-bypass-groups) | `Neural Dreamer/Logic` | Bypasses groups of nodes by their names |

## Installation

Clone the repository into `ComfyUI/custom_nodes` and restart ComfyUI:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/neural-dreamer/ComfyUI-NeuralDreamer-Nodes.git
```

No additional Python dependencies are required.

## Connecting the nodes

Nodes that take or give several values have at most one input and one output, both of type `ND_PARAMS` (a parameters wire) and drawn without a name. Values go in and out through **ND Pack Parameters** and **ND Unpack Parameters**. ND Show Any As Text and ND Slider work with a single plain value and connect directly.

- Connect a Pack to a node's input and the Pack shows exactly the inputs that node expects (for example `images` and `image` for the Variant Preview Selector).
- Connect an Unpack to a node's output and the Unpack shows that node's outputs, named and typed.
- When a parameters wire is dragged out into empty space, Pack (from an input) or Unpack (from an output) is the first suggestion in the node search.
- A field can itself be a parameters wire; open it with another Unpack.

## ND Variant Preview Selector

<img src="docs/images/variant-preview-selector.png" alt="ND Variant Preview Selector" width="640">

Shows an image batch as thumbnails with a main preview. Select a variant with a click or the arrow keys.

**This node is not an upscaler** and does not upscale anything itself. The **Upscale** button is optional (it can be turned off in the settings) and has another purpose: it sends the selected variant to an upscaler you build in the workflow after the selector, with any upscale nodes, including third-party ones. The generation is reused from cache, and the upscaled result can be shown back in the node.

**Input fields** (through Pack Parameters)

| Field | Type | Description |
|---|---|---|
| `images` | IMAGE | Batch of variants |
| `image` | IMAGE, optional | Upscaled result, shown back in the node. Not evaluated on a normal Run |

**Output fields** (through Unpack Parameters)

| Field | Type | Description |
|---|---|---|
| `multi_variant` | BOOLEAN | State of the Multi-Variant toggle |
| `selected_index` | INT | Index of the selected image, starting at 0 |
| `upscale` | BOOLEAN | `true` only for a run started by the Upscale button |

**Interface**

- Thumbnail strip and main preview with a position badge (`2/4`). Variants are numbered from 1 in the interface; `selected_index` is the 0-based index, so variant 1 outputs `0`.
- Main preview on top, under it the size of the shown image (`1024 × 1536 px`; while comparing, both sizes), then the thumbnails and the **Upscale** button. The button is available while a variant from the batch is shown. Its label can be renamed in the settings (*Upscale button label*); this changes only the text on the button.
- **Multi-Variant** toggle at the bottom left. Its label can be renamed in the settings (*Toggle label*); this changes only the text in the node, the output is still `multi_variant`.
- **Compare** appears on the upscaled result and switches a before/after slider between the image sent to upscale and the result.
- The gear button opens the settings: labels, file names, saving, the Upscale button, Free VRAM and the live preview.
- **Live preview** (off by default, in the settings): while the variants or the Upscale pass are generated, the main preview shows the sampler frames, with a `LIVE 12/30` badge (sampler steps). The eye button at the bottom left of the preview hides or shows them in this node. It always shows the image being generated right now (with several samplers, the one running; with a batch, its first image); the thumbnails keep the last results until the new ones arrive. With an [ND Live Preview Bridge](#nd-live-preview-bridge) in front of the samplers the frames come from the bridge and ComfyUI's own sampler preview is turned off for that run, also while the eye hides the live preview. Without a bridge the node shows ComfyUI's own previews: they must be on (Settings → Comfy → Execution → Live preview method).
- The mouse wheel over the node zooms the canvas, and dragging with the middle button pans it. If the thumbnails do not fit, scroll the strip with Shift+wheel or a horizontal trackpad swipe.
- **Preview with Metadata** (settings, off by default): puts the prompt and workflow into the preview images, as in the saved files. A preview dragged out of the node or opened in a new tab then carries them. Images can be dragged out of the node, for example into an ND Load Images block.
- **Interface for other panels**: the node exposes its state (variants, selection, toggle label, Upscale button and its label, live frames) so that other interfaces, such as the Variant Preview widget of ND UI Builder, can show it and drive it. Nothing changes in the node itself.

**Saving**

| Setting | Description |
|---|---|
| Toggle label | Text next to the toggle, `Multi-Variant` by default. Only for the node interface |
| Upscale button label | Text on the Upscale button, `Upscale` by default. Only for the node interface |
| File name | Common start of the file names, `ND_Image` by default. Subfolders such as `shots/hero` are supported |
| Variant name | Added after the file name for the variants: `ND_Image_variant`. Empty saves them under the file name alone |
| Upscaled name | Added after the file name for the upscaled result: `ND_Image_upscaled` |
| Upscale button | Shows the Upscale button (on by default). When it is off, every incoming batch is saved |
| Free VRAM on image receive | Unloads the models from VRAM each time the node receives images: after the variants of a Run and after the upscaled result (on by default). The execution cache is kept |
| Save variants | Saves the incoming batch to the `output` folder on every normal Run. Always on while the Upscale button is off |
| Live preview | Shows the sampler's frames in the node while it runs (off by default). Only for the node interface |

Files are numbered like those of the stock Save Image node: `ND_Image_variant_00001_.png`. The upscaled image is always saved. Workflows saved with the old default name `ND_variant` switch to `ND_Image` when loaded. Workflow metadata is embedded as with the stock Save Image node. While the browser tab stays open, the node keeps its images when you switch to another workflow tab and back, along with the selected variant and the upscaled result; a run that finished in the meantime is picked up too. After a page reload or a ComfyUI restart the node is empty until the next Run, and a reloaded workflow starts at variant 1.

## ND Live Preview Bridge

<img src="docs/images/live-preview-bridge.png" alt="ND Live Preview Bridge" width="760">

Goes on the `MODEL` wire in front of the samplers (after the model loader and its patches, e.g. LoRAs or ModelSampling). While they run, it sends a small preview of the image being generated (the first one of a batch) to [ND Variant Preview Selector](#nd-variant-preview-selector) with *Live preview* on. The model passes through unchanged.

| Input / output | Description |
|---|---|
| `model` → `model` | The model, with a hook that reads each sampler step |
| `preview_data` | Link to one selector: plug it into the Pack that feeds the selector (the Pack shows a `preview_data` pin for it). A selector fed by images made with the bridge gets the frames without it too |
| method | `latent2rgb` (fast, rough colours) or `taesd` (sharper; needs the TAESD decoder in `models/vae_approx` and a little GPU time) |
| size | Longer side of the frames, 384 px by default |

- Frames are sent only while a selector fed by the bridge has *Live preview* on and shown; turning it on or off never re-runs the sampling.
- It works whatever ComfyUI's Live preview method is, and through subgraphs.

## ND Variant Slider Selector

<img src="docs/images/variant-slider-selector.png" alt="ND Variant Slider Selector" width="560">

Integer slider with a Multi-Variant toggle and an Upscale button. Like the Preview Selector, it does not upscale anything itself: the button only starts the upscale branch you build in the workflow. It has no input. The slider range (min, max, step) is set with the gear button or in the node properties.

| Output field | Type | Description |
|---|---|---|
| `multi_variant` | BOOLEAN | State of the Multi-Variant toggle |
| `value` | INT | Slider value |
| `upscale` | BOOLEAN | `true` only for a run started by the Upscale button |

## ND Show Any As Text

<img src="docs/images/show-any-as-text.png" alt="ND Show Any As Text" width="480">

Accepts any type on the `value` input and shows it as text.

| Value | Shown as |
|---|---|
| String | As is |
| Number, boolean | The value |
| List, dict (latent, conditioning, ...) | Formatted JSON |
| Tensor, array (image, mask, ...) | Shape, dtype and min/max/mean; values only for very small tensors |

A list input (several items) is shown item by item. Output is limited to 100,000 characters.

**Tabs**

- **Preview** is the first tab and is open by default. It has a lighter background and muted text (note tabs have a darker background and brighter text), is read-only, and its text can be selected and copied.
- **+** adds a note tab (`Note 1`, `Note 2`, ...). Double-click a tab title to rename it.
- The × button deletes a note tab. A tab with text asks for a second click.
- Notes and the last preview text are saved in the workflow and stay after reloading the workflow or ComfyUI. The preview changes only when new input data arrives.
- Canvas navigation over the node works as with the Variant Selector. The wheel scrolls a text area only when its text does not fit; otherwise, and with Ctrl, it zooms the canvas.
- Drag a note tab with the pointer to change the order of the tabs (Preview always stays first).
- With many tabs the strip scrolls: arrow buttons (hold to keep going), the wheel or Shift+wheel. The **Copy** button above the Preview text copies it.

## ND Slider

<img src="docs/images/slider.png" alt="ND Slider" width="560">

A one-row slider across the whole node, always centred vertically. The gear on the left opens the settings; the output pin is on the right, level with the slider. No inputs.

| Setting | Description |
|---|---|
| Type | `Integer` or `Float`. Sets the output type: INT or FLOAT |
| Min, Max | Range of the slider |
| Step | Slider step. For integers it is rounded and at least 1 |

- The current value is shown to the right of the slider; click it to type a value. The node is one row high, like the stock widgets.
- When the type changes, wires to inputs that do not accept the new type are removed.
- The value and settings are saved in the workflow.

## ND Character Builder

<img src="docs/images/character-builder.png" alt="ND Character Builder" width="480">

Character Prompt Builder. On the left is a column of section buttons with icons drawn from reference figures: General (woman and man), Whole body, Hair, Face, Neck, Shoulders & Back, Chest, Arms, Hands & Nails, Waist, Hips & Butt, Legs, Feet, Genitals. A button opens the section's parameters on the right; hover it to see what is set there. Hairstyles, bangs and nail shapes are chosen from pictures. Input: an optional `ND_PARAMS` wire with the field `seed`; connect a Pack Parameters and put a seed into it (for example from a seed node). The node has no seed widget of its own; without the wire the seed is 0, so random values stay the same from run to run.

| Part | Parameters |
|---|---|
| General | Sex, age (18–90), race (human or fantasy: elf, dark elf, half-elf, dwarf, gnome, halfling, goblin, orc, half-orc, tiefling, demon, succubus, incubus, angel, vampire, oni, fairy, cat-, fox-, wolf- and bunny-folk, dragon-kin), appearance, skin tone (including green, grey, blue, red and purple, each in a regular and a dark shade, for fantasy races), skin texture |
| Face | Face shape, eye size, shape and color, eyebrows, nose, lips, mouth, jaw, chin, cheekbones |
| Hair | Color, length, texture, hairstyle, bangs |
| Body | Height, figure, body fat, neck, shoulder width, arm and leg length |
| Muscle | Overall muscle, with separate values for arms, back and shoulders, abs, glutes and legs |
| Waist & Hips | Waist, belly, hip width |
| Chest | Ribcage; for women breast size, shape and firmness; for men pecs and chest hair; areola size and color, nipple size and shape |
| Butt & Legs | Butt size, shape and firmness, thigh size and shape, thigh gap, calves |
| Hands & Nails | Hand size, finger length and thickness, nail type, length, shape, color and finish |
| Feet | Foot size and width, arch, toe length, pedicure color and finish |
| Genitals | Anatomy settings (adult characters only, hidden by default) |

- The Genitals section is hidden by default. Tick *Genitals* on the toolbar to show it; while it is off, none of its values are used (workflows that already have values there open with it on). It is meant for fictional adult characters (18+) only and must not be used to depict real people; a short notice says so when it is switched on.
- A dot on a section button shows that it has values: gold for set values, violet for random ones.
- Hover a value or an underlined parameter name for a description of what it means.
- Parameters for one sex (breasts for women, pecs and chest hair for men) are hidden while the other sex is chosen and left out of the text; their values are kept for when the sex changes back.
- Some choices switch other parameters off: a flat chest drops the breast shape and firmness, a French manicure or bare or clear nails drop the nail color. The panel shows such parameters as not used.
- *Same as hands* (in Feet) copies the nail color and finish to the pedicure.
- Each parameter is *not set* (left out of the text), set to a value, or random. Click a chosen value again to clear it; × clears it too.
- **Random** (dice button): the value is picked with the `seed` from the input wire on every run. Each parameter gets its own draw, so fixing one parameter does not change the others. While random is on, click the values to choose which ones it may pick; for age, set the range. *All random* sets the whole zone to random.
- **All random** (toolbar): every parameter of every section becomes random at once. Clicking values still narrows what random may pick. The values you set by hand are kept and come back when it is turned off; *Fix random* turns the last picked character into fixed values and switches it off.
- **Race** takes up to three values at once to mix races: click Elf and Fox-folk and the character is described as "of mixed elf and fox-folk blood", with the features of both (pointed ears, fox ears, a tail) and the tags of both. A fourth click is refused (the row shakes); click a chosen race again to remove it. Random picks one race.
- Random picks Human about as often as all fantasy races together, and the fantasy skin colors only for races that suit them (green skin for orcs and goblins, red for tieflings and demons, and so on).
- **Avoid conflicts**: random picks skip values that clash with the others, for example a pixie cut with waist-length hair, wrinkled skin at 25, or chubby with a six-pack. Values you set yourself are never changed.
- **Fix random** turns the last picks into fixed values, so a character you like can be edited by hand.
- **Presets**: type a name and press *Save* to keep every setting of the node (all parameters, random choices and their pools, formats and Avoid conflicts). Click a preset to load it; it replaces the current settings. × deletes a preset (click again to confirm). Saving under an existing name overwrites it. Presets are stored in the ComfyUI user folder (`user/<user>/neural_dreamer/character_presets.json`), so every workflow sees them.
- **Format**: *Natural* (sentences, for Flux 2 and Krea 2) and *Tags* (comma-separated tags: Danbooru tags such as `1girl`, `long hair`, `wide hips` wherever Danbooru has one, plain tags such as `heart-shaped face`, `slavic appearance`, `27 years old` for the rest). Both can be on; at least one always is.
- Age is limited to 18–90 in the browser and again on the server.
- Output: one `ND_PARAMS` wire. Unpack Parameters opens it into `Full Description` (the whole character) and one text per part: `General`, `Face`, `Hair`, `Body`, `Muscle`, `Waist & Hips`, `Chest`, `Butt & Legs`, `Hands & Nails`, `Feet`, `Genitals`, and `Negative` (tags of the anatomy the character does not have; empty until the Genitals section is set). A part with nothing set gives an empty string.
- **Create / Edit**: the switch at the top sets what the text is. *Create* describes a character for a text-to-image model. *Edit* writes instructions for an image-editing model: every parameter you set becomes one sentence (*Add*, *Replace* or *Remove* per part), followed by a "keep the rest unchanged" sentence that can be switched off in the settings. *All random* is not used in Edit.
- **Outfit input**: connect an ND Outfit Builder through Pack Parameters (field `outfit`). Its text is added to the description and the parts of the body that the clothes cover are left out of the text (for example a tattoo under trousers).
- **Extra prompt** (at the bottom) adds free text as a new paragraph. Race attributes (for example horns) can be switched off one by one.
- **Language**: see [Builder features](#builder-features).
- Besides the texts, the output carries `Character Builder Out`, the resolved character, which the ND Pose Builder reads.
- The wording lives in `js/character_builder.json` and can be edited; the server reloads it when the file changes (reload the page to update the panel).
- Everything is saved in the workflow, including the open section and the last random picks shown in the panel.

## ND Outfit Builder

Outfit description. On the left is a column of slots: Style, Head, Top, Outerwear, One-piece, Bottom, Underwear, Legwear, Footwear, Gloves, Accessories. Each slot has its own parameters (type, color, pattern, material, fit, length, state). Input: an optional `ND_PARAMS` wire with the field `seed`.

- **Style**: up to three styles at once (casual, business, cyberpunk, steampunk, medieval, fantasy, and others). Styles narrow what *random* picks and appear in the text ("a cyberpunk and steampunk outfit: ..."). Wearer (female, male, neutral) filters the items and sets the pronouns. An optional palette limits the colors random may pick.
- A one-piece garment switches Top and Bottom off. Every item type also accepts a typed value (*Custom*).
- **State** (wet, unbuttoned, open, torn, off one shoulder, and others) changes the text and which parts of the body the clothes cover.
- **Explicit** (settings, off by default): shows the adult items and states. The node is meant for fictional adult (18+) characters only.
- Each parameter is *not set*, set to a value or random, with the same random, presets, *Fix random* and *Avoid conflicts* as in the Character Builder. Presets are stored in `user/<user>/neural_dreamer/outfit_presets.json`.
- Create and Edit work as in the Character Builder; in Edit each slot has *Add*, *Replace* and *Remove*. The Edit text can be full instructions or one simple sentence (settings).
- Output (through Unpack Parameters): `Outfit` (the text) and `outfit`, the bundle for the Character Builder. Connect it with Pack Parameters (`outfit`) to the Character Builder.

## ND Pose Builder

Pose description for one character. Input: an optional `ND_PARAMS` wire with `seed` and `character` (the `Character Builder Out` of an ND Character Builder; without it the node has its own *Subject* parameter).

- **Simple** (default): categories on the left (Photoshoot, Natural, Sitting, Lying, Heroic & Action, Dance & Fitness, Sensual, and the adult ones), a grid of ready-made poses for each, and a few quick settings under it (gaze, expression, legs, and so on). Choosing a pose sets the parameters behind it; changing one of them marks the pose as *modified*.
- **Advanced**: every part of the body separately (posture, torso, head and face, arms and hands, legs) and extra sections for props and details (the adult ones are behind Explicit). Arms are described as "one hand ... the other hand".
- Poses and options that need anatomy the connected character does not have are hidden (Simple) or dimmed (Advanced), and random never picks them.
- **Explicit** (settings, off by default) shows the adult categories and sections. For fictional adult (18+) characters only.
- Random, presets (`pose_presets.json`), *Fix random*, Create / Edit and the prompt format work as in the other builders.
- Output (through Unpack Parameters): `Pose Description`, `Full Description` (character, outfit and pose in one text) and `Pose Builder Out`, which the ND Composition Settings reads. The camera is not part of the pose: use ND Composition Settings after it.

## ND Composition Settings

The camera of the picture, in one of two modes.

- **Single shot**: camera height, the view around the subject (front, three-quarter, side, back), tilt, distance, framing and focus, special viewpoints (first person, selfie, mirror, and others), lens (focal length, depth of field, focus, camera type, effects, exposure) and where the subject sits in the frame (position, size, composition rule). Create and Edit both work.
- **Collage**: up to 8 panels on one canvas, for a character sheet or a collage. Each panel has its own camera, framing, lens and placement, and its own place and size on the canvas, which you drag and resize on a grid. Layout templates (a row of three views, turnaround, 2×2, and others) create the panels for you. The text describes the sheet, every panel and its position in words.
- The view around the subject follows the pose: if the Pose Builder says the character faces away from the camera, only the views from behind remain.
- **Camera from the pose**: the Pose Builder's ready-made poses carry a suggested framing and angle; unset camera parameters take it from there, anything you set by hand wins.
- **Inputs** (through Pack Parameters): `seed`, `pose` (the `Pose Builder Out` of a Pose Builder) and `resolution`. More Pose Builders can be connected (`pose_2` ... `pose_8`); a new empty pin appears as soon as the last one is used, and each panel picks the pose it shows.
- **Update resolution** takes the width and height from the connected ND Resolution (or from a node with `width` and `height` widgets); otherwise the size is set in the node.
- Output (through Unpack Parameters): `Camera Description`, `Full Description` (character, outfit, pose and camera) and `Composition Settings Out` (panel rectangles and the resolution, for later use).
- Models follow left and right, tilt and panel positions with different reliability; the tooltips say so.

## Builder features

The four prompt builders (Character, Outfit, Pose, Composition Settings) share these.

- **Language**: the interface can be English, Russian or Chinese (gear, *Language*). *All nodes* sets it for every builder, *This node* overrides it for one. The language for all nodes is also set in the ComfyUI settings (*Neural Dreamer > Language*); *Auto* follows the language of ComfyUI. The messages of the Bypass and LoRA nodes use it too. Hover texts are translated too and keep an `EN:` line with the English name. The text of the prompt itself is always English.
- **Themes, UI scale, Presets** are shared; presets of each node are kept in separate files in the ComfyUI user folder.
- The nodes are meant for fictional adult (18+) characters only.

## ND Load Images

<img src="docs/images/load-images.png" alt="ND Load Images" width="760">

A modular image loader. The number of blocks (1–20) is set in the node settings (gear at the top right); there are no add/remove buttons on the node itself. Blocks are laid out in a grid that adapts to the node size.

**Block**

- **Upload Image** opens the file dialog; an image can also be dropped onto the block. A new block starts with `example.png` from the input folder.
- **Mask** opens the ComfyUI mask editor for the block's image. A block without a mask outputs an empty mask. The × on the button removes the mask.
- **Keep Proportion**: `crop`, `pad white`, `pad black`, `pad edge` (repeats the edge pixels), `pad edge color` (fills each side with the average color of the image edge next to it), `stretch` (default `crop`).
- **Edit** opens an editor to crop, rotate and flip the image. Edits are non-destructive and can be changed later.
- The round-arrow button in the top right corner of the image resets the block to `example.png` and removes the mask, rotation, flip and crop.
- **Slider**: name, min, max and step are set in the block settings (default `Strength`, 0.0–1.0, step 0.1).
- The circle at the top left enables or disables the block; a disabled block is shown faded.
- Drag the grip at the top right to change the order of the blocks. A block with *Lock Order Position* shows a lock instead and keeps its place.

**Block settings** (gear in the block header): *Block name*, a title for the block (empty means `Image N`; it is only a label for the interface, stored in the workflow, and a block keeps its name when blocks are reordered; the matching Unpack output shows it as `<name> Parameters`); show or hide the Mask button, the Keep Proportion selector and the slider; whether Keep Proportion changes the image or is only passed to the output; the scaling method for that resize (`nearest-exact`, `bilinear`, `area`, `bicubic`, `lanczos`; default `lanczos`); slider name, range and step; *Lock Order Position*: the block cannot be dragged, and when other blocks are reordered they move around it. A disabled option is also removed from the block's outputs (the mask output is always present).

**Node settings**: number of blocks; *Hide block settings* hides the block gears so a finished setup is not changed by accident.

**Processing order** for each block: mask (drawn on the original image) → rotate → flip → crop → Keep Proportion to the target size with the block's scaling method, if the block applies it. The target size is `width` and `height` from the input; without them it is the size of the first enabled block's image after its edits, so the other blocks are fitted to it. With no enabled block nothing is resized. Pad modes pad the mask with 0 (`pad edge` repeats its edge).

| Side | Fields | Description |
|---|---|---|
| Input (optional) | `width`, `height` (INT) | Target size for every block. Connect a Pack Parameters; it creates both inputs. Without it the first enabled image sets the size |
| Output | `Image N Parameters` | One field per block. Unpack a block's field into `image`, `mask`, `keep_proportion`, the slider value and `enabled` |

All settings, files, masks and edits are stored in the workflow.

Values are cached per output: changing a slider or one block re-runs only the nodes that use that value, not everything after ND Load Images. In each block an eye button shows the final image as the node will output it (after the edit and Keep Proportion to the current target size). Images can be dropped onto a block from ND Variant Preview Selector or from a URL.

## ND Resolution

Sets an image size from an aspect ratio and one number. The ratio is a preset (1:1, 4:3, 3:2, 16:9, 21:9 and the vertical ones) or typed (for example `5:4`). The number is megapixels (1 = 1024 × 1024 pixels), the long side or the short side, whichever method is chosen in the settings (gear). The same place sets the multiple both sides are rounded to (8, 16, 32 or 64). The size is shown in the node as you change it.

Output: one `ND_PARAMS` wire. Unpack Parameters opens it into `width` and `height` (INT); connect it to an empty latent, ND Load Images or ND Composition Settings.

## ND Batch Images

Joins images into one batch. The first image sets the size; every image added after it is fitted to that size with the same modes as Keep Proportion in ND Load Images (`crop`, `pad white`, `pad black`, `pad edge`, `pad edge color`, `stretch`). Two inputs are shown at first and a new empty one appears as soon as the last is connected (up to 32). An input can be a batch itself; its images are added one after another in the order of the pins, and empty pins are skipped. Output: `images` (IMAGE).

## ND LoRA Stack

Applies several LoRAs one after another. Each LoRA has a switch, a strength for the model and one for the CLIP (or the CLIP follows the model), and the order can be changed by dragging.

- **Inputs**: `model`, optional `clip`. **Outputs**: `model`, `clip`, `trigger_words` (the trigger words of the enabled LoRAs). Without `clip` only the model is changed.
- **+ LoRA** opens a gallery with search (name, trigger word or base model), a folder filter, a base model filter, favourites and recently used LoRAs. Every tile has an *info* button (trigger words you can tick and copy, usage tips, notes) and a link to the LoRA page when the metadata has one.
- A standalone `.safetensors` file in a configured ComfyUI LoRA folder can be selected by filename, including its relative path. Metadata and previews are optional. Click **Reload** in the gallery after adding files to a synced or mounted folder.
- **Show more** displays the next group of matches. Search covers the entire catalog. If a folder, base model or favourites filter hides every match, **Search without filters** keeps your query and searches all LoRAs.
- **Strength**: a slider (default range -1.5 to 1.5), a field where any number can be typed (a typed number is never limited) and arrow buttons. The arrows change the value by 0.05, with Shift by 0.25; hold to repeat.
- **Previews**: a picture or a video next to the LoRA file, muted, the first frame is shown until the pointer is over the tile (the video plays only on hover).
- **NSFW filter**: previews of adult LoRAs are blurred. The eye button in the gallery and under the list turns the blur off for the whole page. A LoRA is marked automatically from the metadata (level R and above), and you can mark any LoRA yourself with the shield button on its tile: *Mark as NSFW*, *Mark as safe* or *Back to automatic*. Your mark is kept next to the LoRA in `name.nd.json`; files of other tools are never changed.

What is read next to a LoRA file `name.safetensors` (the first that exists wins):

| Data | Files |
|---|---|
| Preview | the file named by `preview_url` in `name.metadata.json` (if it lies in the same folder), `name.preview.mp4` / `.webm`, `name.mp4` / `.webm`, `name.preview.png` / `.jpg` / `.jpeg` / `.webp`, `name.png` ..., the cover inside a safetensors header |
| Title, base model, trigger words, notes | `name.metadata.json` (LoRA Manager), `name.civitai.info` / `name.info` (Civitai), `name.txt`, the safetensors header |
| NSFW | `preview_nsfw_level`, `nsfwLevel` of the first image or `model.nsfw` in that metadata; your mark in `name.nd.json` |

Files are read only from ComfyUI's own LoRA folders. Workflows saved with an older `ND LoRA Stack` open as they are.

## ND LoRA Stack H3 Temporal

The stack of [ND LoRA Stack](#nd-lora-stack) for **MiniMax H3**, where every LoRA works only in the seconds you choose: in the video and, if you wish, in its sound. Outside those seconds the LoRA does not change the video. Needs a ComfyUI with MiniMax H3 support.

- **Inputs**: `model` (MiniMax H3), `length` (the frame count of the video at 24 fps; it only sets the time scale of the node, so use the same number as in your latent), optional `clip`. **Outputs**: `model`, `clip`, `trigger_words`.
- The list, the gallery, the strength, the previews and the NSFW filter work as in ND LoRA Stack. The two nodes keep each other's data: a workflow saved with one opens in the other.
- **Clock button** on a row opens the time settings inside the node. The timeline shows the ranges: drag a bar or its edges, double-click an empty place to add a range, hold Shift to snap to the frames of the model. Every range has *Start* and *End* in seconds (an empty end means the end of the video), *Fade in* and *Fade out* (seconds, 0 is a hard edge) and *Weight* (a multiplier of the strength). A LoRA can have several ranges. *Outside* is the share of the strength outside of the ranges (0 by default).
- **Switches**: *Timed* (off: the LoRA works on the whole video, as in the plain stack), *Audio* (the same curve is applied to the sound of the video; off: the LoRA does not touch the sound), *Shared layers* (see below). The video is always affected.
- **Info button** opens a window with the file, the trigger words (you can edit them) and what the LoRA changes in the model: the number of layers, the rank, how many layers can work in time and how many always work on the whole video. A notice appears when the LoRA does not look like a MiniMax H3 LoRA.

**How it works.** A plain LoRA is merged into the weights of the model, so it acts on the whole video alike. A LoRA with time settings is not merged: it is computed next to each layer (the bypass mode of ComfyUI) and its weight is set for every moment of the video and of the sound separately. One sampling step is still one step, but such a LoRA makes the step somewhat slower than a merged one. LoRAs without time settings are merged exactly as in ND LoRA Stack.

**What cannot be placed in time.** The text, the reference rows and the layers that depend on the sampling step have no time of their own. With *Shared layers* on they keep the full strength (the LoRA understands its trigger words, but may leak a little outside the ranges); with it off they work without the LoRA (stricter, but weaker). Parts of a LoRA that are not low-rank weights are applied to the whole video, and layers that cannot be handled in time are skipped with a warning in the console. On a model that is not MiniMax H3 every LoRA works on the whole video, with a warning in the console.

## ND Layout Prompt

**ND Layout Prompt** combines a bounding-box editor and a JSON layout prompt builder. The canvas works in the classic interface and with Nodes 2.0.

- **Inputs** are `background` (optional IMAGE), `bboxes` (optional BOUNDING_BOX, ARRAY or JSON STRING), and `width` / `height` (INT widgets with input sockets).
- **`output_mode`** (optional combo, default **MOSS-Image**) picks the format of the `prompt` output. **MOSS-Image** is the JSON described below and stays exactly as before, so existing workflows are unchanged. **Ideogram 4.6** outputs a text-to-image JSON caption in the official Ideogram 4.6 format: `high_level_description` (the scene caption) and `compositional_deconstruction` with `background` and `elements`. Each element has `type` (`obj` or `text`; Character boxes become `obj`), an integer `bbox` `[y_min, x_min, y_max, x_max]` on a 0–1000 grid from the top-left, `text` for text boxes, `desc` and `color_palette`. Each `desc` ends with a verbal location such as "Located in the bottom-right area, from 55% to 80% of the frame height from the top and from 60% to 78% of the frame width from the left." A first Object box that covers the whole canvas becomes `background` (with its palette appended as text) instead of an element. `style_description` is left out because the layout has no style data.
- **Outputs** are `preview` (IMAGE), `bboxes` (BOUNDING_BOX in pixels) and `prompt` (STRING). The JSON prompt contains the scene caption and ordered items with types, captions, optional exact text and palettes. Its boxes use pixel edges in `[top, left, bottom, right]` order relative to the canvas center. Use the output that matches your workflow, or adapt the JSON to the format expected by a downstream node.
- Write a scene caption and drag on the canvas to draw a box. Drag the box or a corner to move or resize it. Set each box to **Object**, **Character** or **Text** and add a caption. Text boxes can also carry the exact text to render. Use the arrows to order boxes from background to foreground.
- Give a box a short name for the selector and the canvas. Double-click a box to edit its caption in place. A text box also has an in-place **Text in image** field. Press **Delete** with a box selected and the editor active to remove it.
- Use **Expand canvas** to hide the fields and palette and fill the node with the layout. In-place editing works in this view too. Press **Esc** or use the restore button to return to the full editor.
- Lock a box to let pointer gestures pass through it. You can still select it from the list. Drag rows in the box list to reorder layers from back to front. The list stays open after a drop so you can check the new order.
- The handles below the scene caption and box fields resize the text areas. The two fields of a text box share one handle. **Clear all** resets the layout after confirmation. If you leave the confirmation open, it closes after seven seconds.
- Add up to five colors per box. Press **+** to add a white swatch, click the swatch to open the color picker, or use the eyedropper beside **+** to sample a color from the screen in a supported browser. Right-click a swatch to remove it.
- For a background guide or imported boxes, connect `background` or `bboxes` and execute the node. A new set of incoming boxes replaces the current boxes. After import you can edit them locally.
- For linked dimensions, run the workflow or select this node and use **Execute the selected output nodes**. The canvas adopts the resolved dimensions. Boxes keep their relative positions and sizes.
- In ND UI Builder 1.4.0, add **Inputs → Layout Prompt** and bind it to this node. The graph and panel share the same layout saved in the workflow. [ND UI Builder](https://github.com/neural-dreamer/ComfyUI-ND-UI-Builder)

Requires a ComfyUI build with **Create Bounding Boxes**.

## ND H3 Hybrid Sampler

Hybrid sampling for MiniMax H3. Euler updates video and LCM updates audio during the same generation.

After installing or updating the pack, restart ComfyUI and select `nd_h3_euler_lcm` in **KSamplerSelect**, **KSampler** or **KSampler Advanced**. With **SamplerCustomAdvanced**, keep your existing **KSamplerSelect** connection and pick the sampler there. In **ND MiniMax H3 Director**, use **Generation Settings → Base | Sampler**. To compare samplers in Director, set **Base | Sub-Steps** to `0`.

- The sampler uses one joint H3 prediction per step. Audio and video are updated separately and both are fed back into the next step. Audio can influence later video predictions.
- Requires a MiniMax H3 model, a joint video/audio latent and a ComfyUI build with native H3 AV flow sampling (`ModelSamplingAV`). [ComfyUI H3 audio sampling update](https://github.com/Comfy-Org/ComfyUI/pull/15243)
- **ND H3 Hybrid Sampler (Euler Video / LCM Audio)** is also available as a node with a `SAMPLER` output for workflows that use it. If you installed the standalone `ComfyUI-ND-H3-HybridSampler` pack, remove its folder from `custom_nodes` when updating to 1.5.0 and restart ComfyUI. Existing workflows using the node or the sampler name can open with this pack.

## ND Multi Switch

Switches whole groups of values at once. The inputs come in pairs, `true N` and `false N`, with one output per pair. The `condition` toggle picks the side the outputs are taken from: `out N` is `true N` when it is on and `false N` when it is off.

- A new pair appears as soon as the last one is connected (up to 32). Thin lines separate the pairs.
- Every pair has its own data type, set by the first wire connected to it on either side: to a `true` or `false` input, or to the output. The three pins of the pair then share that type and are named after the pin at the other end of the wire (`image (true)`, `image (false)`, `image (out)`). A pair with no wires left is free again (`true +`, `false +`, `out`). An empty pair between used ones stays, so the output numbers never move. A name typed with Rename Slot is kept.
- Only the selected side is evaluated: nodes that feed the other side are not run for the switch.
- If the selected side of a pair has nothing connected while the other side has, that output blocks the nodes after it: they are skipped, without an error.

## ND Any Switch

Passes on one of its inputs. The integer `index` picks which one (1 is the first pin); the pin it points at is highlighted.

- Starts with two pins: the first, and a free one marked `+`. A new `+` pin appears as soon as the last one is connected (up to 64). Every pin accepts any type, independently of the others; a connected pin is named `N: <source name>`.
- The single output has a free type and can be connected to any pin.
- Only the picked input is evaluated, the others are ignored as if their wires led nowhere. With several model loaders connected, only the picked one runs.
- If the picked pin is empty, the output is empty too, without an error.

## ND ON / OFF

Passes one value through. With the `condition` toggle on (true) the value goes to the output; with it off (false) nothing comes out, as if the wire after the node did not exist: an optional input fed by it counts as not connected, not as missing data. The input is not evaluated while it is off.

- One input and one output. The first wire connected, to the input or to the output, gives both pins its type and name.

**How the two Logic switches empty a wire.** When the `index` or `condition` is set in the node (or comes from a Primitive Int / Primitive Boolean node), the browser removes the switch from the prompt it sends: the nodes after it are wired straight to the picked source, or lose that wire altogether. When it comes from any other computed value, the node stays in the prompt and outputs `None` for "nothing". A required input after an empty output is reported by ComfyUI as missing, as for any unconnected wire. Export (API) gives the same resolved prompt.

## ND Bypass Upstream / ND Bypass Nodes / ND Bypass Groups

Three nodes that put other nodes into Bypass (or Mute) with a switch. Bypass is a function of the browser: a node in Bypass is left out of the prompt that goes to the server. So these nodes are virtual: they never reach the server. They set the mode of the nodes they manage right before a run, and also when you click a switch, when a workflow is loaded and twice a second.

- **Switch**: a BOOLEAN toggle (`active`, or `on_N` for every pin of ND Bypass Nodes). It can be wired: connect a widget of another node (a Boolean primitive, a widget of an interface builder) and its value is read when the run is queued. Values kept in the widgets of a node pack are read through that pack's reader; ValuePresets / Unbundle / Bundle of comfyui-obvpm are supported, so a switch of a Value Presets node can drive a Bypass. A value that another node computes on the server is not known before the run; then the toggle on the node is used, and a warning with the node ID appears in the browser console.
- **`mode`**: *bypass* (the data passes through the nodes as in the Bypass of ComfyUI) or *mute* (the nodes give nothing).
- A node you set to Bypass or Mute by hand is never changed. A node that two of these nodes manage stays off while at least one of them is off; Mute is stronger than Bypass. Deleting one of these nodes gives its nodes back, and so does setting it to Bypass or Mute itself.
- Every node has a status line (for example `Bypassing 3 nodes`). While it is selected, the nodes it manages get a dashed outline, and a switched-off node has a bar at its top edge.
- The switch changes the modes of the nodes in your workflow, so you can see which nodes are off.

### ND Bypass Upstream

Bypasses the logic wired before it. **Inputs**: `input` (the end of the chain that is switched off), `active`, `mode`, optional `start`. **Output**: `output`, the same type as `input`.

- The nodes that feed only this node are bypassed together. A node that something else also uses stays on, and so does everything that feeds it. Reroutes are passed through.
- A node wired to `start` and everything above it stay on. While the node is bypassed, `output` gives the value of `start` instead of `input`. This needs a recent ComfyUI frontend; an older one passes the data through the bypassed nodes as ComfyUI's Bypass does.
- Without `start` the whole chain that feeds only this node is bypassed. In a simple line of nodes that includes the sampler, so the node shows a warning for a long chain: connect `start` to limit it.

### ND Bypass Nodes

Bypasses single nodes. Wire any output of a node to a pin: the node gets its own switch `on_N` (named after the node), and a new pin appears after it. A node is bypassed (or muted) while its switch is off. Free pins at the end disappear when their wires are removed.

### ND Bypass Groups

Bypasses the nodes inside groups. Write the names of the groups in `groups`, one per line. `*` stands for any text (`Upscale*` takes `Upscale Face` and `Upscale Body`), capital letters do not matter, and lines that start with `#` are ignored. Names that match no group are listed in red on the node. The groups of the workflow (or subgraph) the node is in are searched.

**Control a group from outside a subgraph**

1. Place **ND Bypass Groups** in the same subgraph as the group. Enter the group name in `groups`.
2. Connect an external BOOLEAN toggle to `active` through a subgraph input. With **comfyui-obvpm**, you can also pass the **Value Presets** bundle into the subgraph and connect the matching **Unbundle** output to `active`.
3. Turn the toggle off to bypass or mute the group. Turn it on to restore the nodes. You can queue the first run without opening the subgraph.

If a node stays off, check whether it was bypassed or muted manually or whether another controller is keeping it off.

## ND Pack Parameters / ND Unpack Parameters

<img src="docs/images/pack-unpack.png" alt="Pack and Unpack Parameters" width="640">

A parameters wire (`ND_PARAMS`) carries several named values at once, and wires can be nested.

- **ND Pack Parameters**: when its output goes into a node of this pack, it shows the inputs that node expects, with their names and types. Otherwise it accepts any values: a new input appears when the last one is connected, each field is named after the connected output, and renaming an input renames its field. Optional inputs are drawn as hollow circles: every input after the first, including `+ value`, or the fields the connected node marks optional.
- **ND Unpack Parameters**: connect a parameters wire and the outputs are created automatically, named and typed after the fields. A field that is itself a parameters wire (for example `Image 1 Parameters`) is opened with another Unpack.
- Both follow wires through reroutes and subgraph boundaries.

## How Upscale works

The selectors do not upscale. The Upscale button only queues a run with `upscale = true`; what happens with the selected image is up to the upscale branch you connect (any upscale nodes, including third-party ones).

- **Run** queues the workflow with `upscale = false`. The wire into the `image` field of the selector's Pack is removed from the prompt, so the upscale branch is not evaluated.
- **Upscale** queues the workflow with `upscale = true` and the index selected at the moment of the click. Seeds set to randomize or increment on nodes upstream of the selector keep their values from the last Run, so the generation is taken from cache. The result wired to `image` is saved and shown in the node.
- With *Free VRAM on image receive* on (the default), the models are unloaded from VRAM after the variants of a Run arrive and after the upscaled result is saved; the execution cache is kept.
- The selector's output reaches other nodes through an internal helper node (ND Variant Values) that holds the values shown in the selector when the run is queued. Nothing downstream depends on the selector itself, so its output and input can be routed through the same subgraph or a Pack/Unpack round trip without a circular connection error.
- Gate the upscale branch with the `upscale` field (for example through a switch node).

## Adding nodes

Each node lives in its own module in `nd_nodes/`. Register a new module by adding its name to `MODULES` in `nd_nodes/__init__.py`. Frontend code goes into `js/`.

New nodes that pass several values follow the same convention: one `ND_PARAMS` input named `params` and one `ND_PARAMS` output named `params`, both drawn without a label. To let Pack and Unpack build pins for a node, register its fields in the browser through the shared registry in `js/nd_common.js` (`ND_REG.consumers` for the input, `ND_REG.providers` for the output). Keep class keys longer than `NDUnpack`: the node search ranks nodes of the same type by their shortest name, and the short keys `NDPack` / `NDUnpack` are what keep Pack and Unpack on top. Internal helper nodes set `DEV_ONLY = True` so they stay out of the search.

```text
ComfyUI-NeuralDreamer-Nodes/
├── __init__.py
├── nd_nodes/
│   ├── __init__.py
│   ├── variant_selector.py
│   ├── live_preview.py
│   ├── multi_switch.py
│   ├── switches.py          # Any Switch, ON / OFF
│   ├── show_any_text.py
│   ├── load_images.py
│   ├── slider.py
│   ├── character_builder.py
│   ├── outfit_builder.py
│   ├── pose_builder.py
│   ├── composition_settings.py
│   ├── resolution.py
│   ├── batch_images.py
│   ├── lora_stack.py, lora_catalog.py  # ND LoRA Stack and the catalog of LoRAs (previews, NSFW marks)
│   ├── lora_stack_h3_temporal.py, lora_temporal_core.py  # ND LoRA Stack H3 Temporal and its time maths
│   ├── h3_hybrid_sampler.py  # H3 Euler video / LCM audio sampler and its selector node
│   ├── bypass_nodes.py     # the three Bypass nodes (virtual, they work in the browser)
│   └── params.py
├── js/
│   ├── nd_common.js        # shared UI helpers (canvas zoom/pan over node UIs)
│   ├── variant_selector.js
│   ├── show_any_text.js
│   ├── load_images.js
│   ├── slider.js
│   ├── multi_switch.js
│   ├── switches.js
│   ├── nd_wires.js         # helpers for pins that follow the type and name of their wires
│   ├── character_builder.js
│   ├── character_builder.json  # parts, options and wording of the Character Builder
│   ├── outfit_builder.js, pose_builder.js, composition_settings.js  # the other builders (+ .json data and *_icons.js)
│   ├── nd_i18n.js, i18n/   # interface languages (ru.json, zh.json)
│   ├── resolution.js, batch_images.js
│   ├── lora_stack.js, lora_gallery.js  # ND LoRA Stack: the list in the node and the gallery
│   ├── lora_stack_h3_temporal.js, lora_temporal.js  # ND LoRA Stack H3 Temporal: the time settings and the info window
│   ├── bypass_nodes.js, nd_bypass_core.js  # the Bypass nodes and their rules
│   ├── character_icons.js  # Character Builder icons (generated by tools/make_character_icons.py)
│   └── params.js
├── tools/  # dev scripts, not loaded by ComfyUI
└── docs/
    └── images/
```

## Links

[YouTube](https://www.youtube.com/@neural_dreamer) ·
[VK Video](https://vkvideo.ru/@neural_dreamer) ·
[Boosty](https://boosty.to/neural_dreamer) ·
[Patreon](https://www.patreon.com/cw/neural_dreamer) ·
[Civitai](https://civitai.red/user/Neural_Dreamer) ·
[Hugging Face](https://huggingface.co/NeuralDreamer)

Bug reports and suggestions: [Issues](https://github.com/neural-dreamer/ComfyUI-NeuralDreamer-Nodes/issues).

## License

[MIT](LICENSE) © Neural Dreamer
