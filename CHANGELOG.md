# Changelog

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
