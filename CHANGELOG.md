# Changelog

## v1.6.2 — 2026-12-29

### English

- **ND Bypass Groups** now finds nodes inside a subgraph before you open it. A group controlled by an external switch, including an obvpm Value Presets toggle, could previously stay active on the first run even when the switch was off.
- **ND Bypass Groups**, **ND Bypass Nodes** and **ND Bypass Upstream** now restore nodes with UUIDs when you turn the switch back on or remove the controller. Manually applied Bypass and Mute modes are preserved.

### Русский

- **ND Bypass Groups** теперь находит ноды в группе ещё до первого открытия сабграфа. Раньше при первом запуске группа могла остаться активной, даже если внешний переключатель, в том числе в Value Presets из obvpm, был выключен.
- **ND Bypass Groups**, **ND Bypass Nodes** и **ND Bypass Upstream** теперь возвращают ноды с UUID в обычный режим при включении переключателя или удалении контроллера. Заданные вручную режимы Bypass и Mute сохраняются.

## v1.6.1 — 2026-12-10

### English

- **ND Layout Prompt**: added the `output_mode` selector. **MOSS-Image** (default) keeps the existing JSON byte for byte. **Ideogram 4.6** outputs an official Ideogram 4.6 JSON caption with 0–1000 top-left boxes and a verbal location in each element description.

### Русский

- **ND Layout Prompt**: добавлен выбор `output_mode`. **MOSS-Image** (по умолчанию) отдаёт прежний JSON без изменений. **Ideogram 4.6** отдаёт официальный JSON caption Ideogram 4.6 с боксами 0–1000 от левого верхнего угла и словесным расположением в описании каждого элемента.

## v1.6.0 — 2026-12-10

### English

- Added **ND Layout Prompt**. Draw boxes in the classic interface or in Nodes 2.0 and get a preview, pixel boxes and a structured JSON layout prompt. The canvas follows the computed width and height on full or selected-node runs. It can display a background image and import boxes from a connected input.
- Replaced the box and type selectors with custom menus. Each box has up to five color swatches with a picker, an eyedropper and right-click removal.
- Boxes support short names and in-place caption and text editing. Press **Delete** to remove a selected box. Use **Expand canvas** to focus on the layout.
- Lock boxes and drag their rows to reorder layers. The selector stays open after a drop. Manual text heights are saved, and the two text box fields share a resize handle. The centered **Clear all** control resets the layout after a confirmation that expires on its own.
- Added a versioned editor API for the **Layout Prompt** widget in ND UI Builder 1.4.0. Edits from the graph and panel are saved in the same workflow layout.

### Русский

- Добавлена **ND Layout Prompt**. Рисуйте боксы в классическом интерфейсе или в Nodes 2.0 и получайте превью, боксы в пикселях и структурированный JSON-промпт раскладки. Канвас принимает вычисленные размеры при обычном и выборочном запуске, отображает подключённое фоновое изображение и импортирует боксы со входа.
- Для выбора боксов и типов добавлены оформленные меню. В каждом боксе можно задать до пяти цветов через селектор или пипетку и удалить любой цвет правым кликом.
- У боксов появились имена и редактирование описаний и надписей прямо на канвасе. Клавиша **Delete** удаляет выбранный бокс. Кнопка **Развернуть канвас** скрывает поля и палитру.
- Боксы можно блокировать и перетаскивать в списке, который остаётся открытым после перетаскивания. Высоты текстовых полей сохраняются. У двух полей текстового бокса общая ручка изменения высоты. Кнопка **Очистить всё** расположена по центру внизу и запрашивает подтверждение, которое закрывается автоматически при бездействии.
- Добавлен версионированный API редактора для виджета **Промпт раскладки** в ND UI Builder 1.4.0. Правки из графа и панели сохраняются в общей раскладке воркфлоу.

## v1.5.0 — 2026-12-09

### English

- Added **ND H3 Hybrid Sampler** for MiniMax H3. It uses Euler for video and LCM for audio in a single sampling run, with one joint model prediction per step.
- Select `nd_h3_euler_lcm` in the standard sampler lists. Workflows using the standalone sampler node can use the same node ID from this pack.

### Русский

- Добавлен **ND H3 Hybrid Sampler** для MiniMax H3. За один проход видео обновляется по Euler, звук по LCM. На каждом шаге используется одно совместное предсказание модели.
- `nd_h3_euler_lcm` доступен в стандартных списках сэмплеров. Воркфлоу с отдельной нодой продолжают работать с тем же ID ноды из этого пака.

## v1.4.4 — 2026-12-08

### English

- Fixed reading wired obvpm switches while subgraph widgets are being restored. Bypass uses the named Value Presets state and the selected Unbundle output. Unresolved switches use the local toggle and report the fallback in the browser console.

- Fixed missing entries in **ND LoRA Stack** and **ND LoRA Stack H3 Temporal**. Files with an unspecified base model can be found by name. The base-model filter stays visible when it can affect the results. *Search without filters* keeps the query if active filters hide all matches.
- Added *Show more* to browse beyond 600 results. Relative-path searches accept both slash styles.
- Isolated metadata errors to individual entries. A manual gallery reload rescans the configured LoRA folders. If a catalog request fails, the gallery shows an error and keeps the last successful list.

### Русский

- Исправлено чтение переключателей obvpm при восстановлении виджетов сабграфа. Bypass читает значение из поля values ноды Value Presets для подключённого выхода Unbundle. Если значение недоступно, используется локальный тумблер, а предупреждение с номером ноды выводится в консоль браузера.

- Исправлено исчезновение файлов в **ND LoRA Stack** и **ND LoRA Stack H3 Temporal**. LoRA без указанной базовой модели можно найти по имени. Фильтр базовой модели виден, пока он может повлиять на выдачу. Если активные фильтры скрыли все совпадения, кнопка *Искать без фильтров* сохраняет запрос.
- Кнопка *Показать ещё* позволяет просмотреть результаты после 600-й карточки. В относительном пути при поиске можно использовать прямую или обратную косую черту.
- Ошибка чтения метаданных затрагивает только карточку соответствующей LoRA. Кнопка обновления заново сканирует настроенные папки LoRA. При ошибке запроса галерея показывает сообщение и сохраняет последний успешно полученный список.

[Earlier releases / Предыдущие версии](https://github.com/neural-dreamer/ComfyUI-NeuralDreamer-Nodes/releases)
