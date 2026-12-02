# data-hx-* Attributes

All components use `data-hx-*` attributes for CSS selectors and internal state. Every attribute is produced by the shared data attribute
computers in `src/utils/props.ts`, driven either by a dedicated prop or by a `data-*` prop passed straight through:

## HxOmittedDataAttributes

Managed **internally** by components. Excluded from public props — setting them externally is ineffective because the component always
writes its own value. Some are type markers (always present), others carry state (present only when active).

### Component Type Markers

Each component writes its own type marker on the root DOM element as `<div data-hx-xxx="">`.

| Attribute              | Component                              | Usage                             |
|------------------------|----------------------------------------|-----------------------------------|
| `data-hx-label`        | `HxLabel`                              | `<span data-hx-label="">`         |
| `data-hx-badge`        | `HxBadge`                              | `<span data-hx-badge="">`         |
| `data-hx-svg-icon`     | `computeSvgIconDefaults` (icons/utils) | `<svg data-hx-svg-icon="">`       |
| `data-hx-input`        | `HxInput`                              | `<input data-hx-input="">`        |
| `data-hx-format-input` | `HxFormatInput`                        | `<input data-hx-format-input="">` |
| `data-hx-textarea`     | `HxTextarea`                           | `<textarea data-hx-textarea="">`  |
| `data-hx-checkbox`     | `HxCheckbox`                           | `<div data-hx-checkbox="">`       |
| `data-hx-m-checkbox`   | `HxMCheckbox`                          | `<div data-hx-m-checkbox="">`     |
| `data-hx-radio`        | `HxRadio`                              | `<div data-hx-radio="">`          |
| `data-hx-m-radio`      | `HxMRadio`                             | `<div data-hx-m-radio="">`        |
| `data-hx-m-select`     | `HxMSelect`                            | `<div data-hx-m-select="">`       |
| `data-hx-select`       | `HxSelect`                             | `<div data-hx-select="">`         |
| `data-hx-dtp`          | `HxDateTimePicker`                     | `<div data-hx-dtp="">`            |
| `data-hx-button`       | `HxButton`                             | `<button data-hx-button="">`      |
| `data-hx-actions`      | `HxActions`                            | `<div data-hx-actions="">`        |
| `data-hx-upload`       | `HxUpload`                             | `<div data-hx-upload="">`         |
| `data-hx-separator`    | `HxSeparator`                          | `<div data-hx-separator="">`      |
| `data-hx-options-label` | `HxOptionsLabel`                      | `<span data-hx-options-label="">` |
| `data-hx-callout`      | `HxCallout`                            | `<div data-hx-callout="">`        |
| `data-hx-box`          | `HxBox`                                | `<div data-hx-box="">`            |
| `data-hx-flex`         | `HxFlex`                               | `<div data-hx-flex="">`           |
| `data-hx-grid`         | `HxGrid`                               | `<div data-hx-grid="">`           |
| `data-hx-panel`        | `HxPanel`                              | `<div data-hx-panel="">`          |
| `data-hx-button-bar`   | `HxButtonBar`                          | `<div data-hx-button-bar="">`     |
| `data-hx-tabs`         | `HxTabs`                               | `<div data-hx-tabs="">`           |
| `data-hx-pagination`   | `HxPagination`                         | `<div data-hx-pagination="">`     |
| `data-hx-overlay`      | `HxOverlay`                            | `<div data-hx-overlay="">`        |
| `data-hx-alert`        | `HxAlert`                              | `<div data-hx-alert="">`          |
| `data-hx-toast`        | `HxToast`                              | `<div data-hx-toast="">`          |
| `data-hx-popup`        | `HxPopup`                              | `<div data-hx-popup="">`          |
| `data-hx-with-check`   | `HxWithCheck` (HOC), `HxTextarea`, `HxUpload` | `<div data-hx-with-check="">` — written only when a `$check` rule (a non-null `handle`) is declared |
| `data-hx-with-check-box` | `HxWithCheck` (HOC) | `<div data-hx-with-check-box="">` — the layout wrapper of the HOC, written regardless of the rule |

### Root / Portal / Theme / Language

| Attribute             | Component                                           | Usage                                                                                                                     |
|-----------------------|-----------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `data-hx-root`        | `HxRoot`                                            | `<div data-hx-root="">` — outermost app container                                                                         |
| `data-hx-root-handle` | `HxRoot`                                            | `data-hx-root-handle="<id>"` — unique id of that root, used to scope a check dispatch to it                               |
| `data-hx-portal-root` | `HxPopupProvider`, `HxOverlayPortalRoot`, `HxTooltipProvider`, `UploadItemGalleryPreview` | `<div data-hx-portal-root="">` — portal destination in `document.body`                                                    |
| `data-hx-overlay-handle` | `HxOverlayPortalRoot`                           | `data-hx-overlay-handle="<id>"` — overlay instance id, used to scope a check dispatch to that overlay                     |
| `data-hx-theme`       | `HxRoot`, `HxPopupProvider`, `HxOverlayPortalRoot`, `HxTooltipProvider`, `UploadItemGalleryPreview` | `el.setAttribute('data-hx-theme', value)` on `[data-hx-root]` and `[data-hx-portal-root]` — current theme code, available to consumer CSS selectors |
| `data-hx-language`    | `HxRoot`, `HxPopupProvider`, `HxOverlayPortalRoot`, `HxTooltipProvider`, `UploadItemGalleryPreview` | `el.setAttribute('data-hx-language', value)` on `[data-hx-root]` and `[data-hx-portal-root]` — current language           |
| `data-hx-reset-styles` | `HxRoot`                                | `el.setAttribute('data-hx-reset-styles', '')` on `<html>` and `<body>` — apply the global reset                           |
| `data-hx-origin-pointer-events` | `BodyScrollLock`                              | set on `<body>` while a popup layer is open; saves the original `pointer-events` value before it is set to `none`         |
| `data-hx-hierarchy-context` | `HxHierarchyProvider` (bound roots: tabs root, tab header, tab body, panel root, overlay portal root) | written by `bind()`; value is the registered context name, the element also carries the symbol-keyed context handle — see [Hooks](./hx-components-Hooks#usehxhierarchy) |

### Common

These attributes are produced by shared prop interfaces (`CommonBorderProps`, `CommonPaddingProps`, `VisibleProps`, `DisabledProps`, etc.)
and written to every component's root DOM element via `DOMUtils.exposePropsToDOM`, or controlled imperatively via `setAttribute`/
`removeAttribute`.

`DOMUtils.exposePropsToDOM` normalises values before they reach the DOM, so a boolean prop and the attribute form are interchangeable:

- `data-hx-visible`: `true` / `''` / any non-`false` value renders `''`; only `false` renders `'no'`
- `data-hx-disabled` / `data-hx-readonly`: `true` / `''` renders `''`; any other value (including `false`) drops the attribute entirely
- This is why `data-hx-disabled={disabled}` may pass a raw boolean on an internal element — the computer converts it, it is not React rendering `="true"`

| Attribute                 | Component                                                                                                                                                                                                                                                                                                                           | Usage                                                 |
|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------|
| `data-hx-model-path`      | `HxLabel`<br>`HxBadge`<br>`HxInput`<br>`HxFormatInput`<br>`HxTextarea`<br>`HxCheckbox`<br>`HxMCheckbox`<br>`HxRadio`<br>`HxMRadio`<br>`HxSelect`<br>`HxMSelect`<br>`HxDateTimePicker`<br>`HxButton`<br>`HxActions`<br>`HxSeparator`<br>`HxBox`<br>`HxFlex`<br>`HxGrid`<br>`HxPanel`<br>`HxButtonBar`<br>`HxTabs`<br>`HxPagination`<br>`HxTable`<br>`HxInputBox` | `ERO.pathOf($model, $field)` — reactive data path     |
| `data-hx-visible`         | `HxLabel`<br>`HxBadge`<br>`HxInput`<br>`HxFormatInput`<br>`HxTextarea`<br>`HxCheckbox`<br>`HxMCheckbox`<br>`HxRadio`<br>`HxMRadio`<br>`HxSelect`<br>`HxMSelect`<br>`HxDateTimePicker`<br>`HxButton`<br>`HxActions`<br>`HxUpload`<br>`HxSeparator`<br>`HxBox`<br>`HxFlex`<br>`HxGrid`<br>`HxPanel`<br>`HxButtonBar`<br>`HxTabs`<br>`HxTable`<br>`HxInputBox`     | `''` when visible, `'no'` when hidden                 |
| `data-hx-disabled`        | `HxLabel`<br>`HxInput`<br>`HxFormatInput`<br>`HxTextarea`<br>`HxCheckbox`<br>`HxMCheckbox`<br>`HxRadio`<br>`HxMRadio`<br>`HxSelect`<br>`HxMSelect`<br>`HxDateTimePicker`<br>`HxButton`<br>`HxActions`<br>`HxUpload`<br>`UploadButton`<br>`UploadGallery`<br>`UploadDnd`<br>`HxInputBox`                                                      | `(void 0)` when enabled, `''` when disabled           |
| `data-hx-readonly`        | `HxInput`, `HxFormatInput`, `HxTextarea`, `HxInputBox`                                                                                                                                                                                                                                                                              | `(void 0)` when not readonly, `''` when readonly      |
| `data-hx-focus`           | `HxSelect`, `HxDateTimePicker`                                                                                                                                                                                                                                                                                                      | `el.setAttribute('data-hx-focus', '')` on popup open  |
| `data-hx-hover`           | `HxActions`, `HxCheckbox`, `HxRadio`, `HxSelect`, `HxDateTimePicker`                                                                                                                                                                                                                                                                 | `el.setAttribute('data-hx-hover', '')` on mouse enter |
| `data-hx-color`           | `HxLabel`, `HxButton`, `HxCallout`, `HxSeparator`, `HxToast`                                                                                                                                                                                                                                                                        | `{color}` prop value                                  |
| `data-hx-border`          | `HxBox`, `HxFlex`, `HxGrid`, `HxPanel`, `HxTabs`                                                                                                                                                                                                                                                                                    | `''` when `border` prop is true, absent otherwise     |
| `data-hx-border-color`    | `HxActions`                                                                                                                                                                                                                                                                                                                         | `{color}` — border color                              |
| `data-hx-border-radius`   | `HxLabel`, `HxBox`, `HxFlex`, `HxGrid`, `HxPanel`, `HxActions`, `HxTabs`, `HxBadge`                                                                                                                                                                                                                                                            | `"atomic"`, `"round"` (HxBadge only, half of the badge height) or the value from the `borderRadius` prop          |
| `data-hx-padding-x`       | `HxLabel`, `HxBox`, `HxFlex`, `HxGrid`, `HxTabs`                                                                                                                                                                                                                                                                                    | `{paddingX}` prop value                               |
| `data-hx-padding-y`       | `HxLabel`                                                                                                                                                                                                                                                                                                                           | `{paddingY}` prop value                               |
| `data-hx-padding-t`       | `HxBox`, `HxFlex`, `HxGrid`, `HxTabs`                                                                                                                                                                                                                                                                                               | `{paddingT}` prop value                               |
| `data-hx-padding-b`       | `HxBox`, `HxFlex`, `HxGrid`, `HxTabs`                                                                                                                                                                                                                                                                                               | `{paddingB}` prop value                               |
| `data-hx-margin-x`        | `HxSeparator`                                                                                                                                                                                                                                                                                                                       | `{marginX}` prop value                                |
| `data-hx-margin-y`        | `HxSeparator`                                                                                                                                                                                                                                                                                                                       | `{marginY}` prop value                                |
| `data-hx-cell-gap-x`      | `HxFlex`, `HxGrid`, `HxMRadio`, `HxMCheckbox`                                                                                                                                                                                                                                                                                       | `{gapX}` prop value                                   |
| `data-hx-cell-gap-y`      | `HxFlex`, `HxGrid`, `HxMRadio`, `HxMCheckbox`                                                                                                                                                                                                                                                                                       | `{gapY}` prop value                                   |
| `data-hx-justify-items`   | `HxGrid`                                                                                                                                                                                                                                                                                                                            | `{justifyItems}` prop value                           |
| `data-hx-justify-content` | `HxFlex`, `HxGrid`                                                                                                                                                                                                                                                                                                                  | `{justifyContent}` prop value                         |
| `data-hx-align-items`     | `HxFlex`, `HxGrid`                                                                                                                                                                                                                                                                                                                  | `{alignItems}` prop value                             |
| `data-hx-align-content`   | `HxFlex`, `HxGrid`                                                                                                                                                                                                                                                                                                                  | `{alignContent}` prop value                           |
| `data-hx-min-width`       | `HxWidthConstrainedProps`                                                                                                                                                                                                                                                                                                           | `{minWidth}` prop value                               |
| `data-hx-width`           | `HxWidthConstrainedProps`, `HxOverlay`                                                                                                                                                                                                                                                                                              | `{width}` prop value                                  |
| `data-hx-max-width`       | `HxWidthConstrainedProps`                                                                                                                                                                                                                                                                                                           | `{maxWidth}` prop value                               |
| `data-hx-min-height`      | `HxHeightConstrainedProps`                                                                                                                                                                                                                                                                                                          | `{minHeight}` prop value                              |
| `data-hx-height`          | `HxHeightConstrainedProps`, `HxOverlay`                                                                                                                                                                                                                                                                                             | `{height}` prop value                                 |
| `data-hx-max-height`      | `HxHeightConstrainedProps`, `HxOverlay`                                                                                                                                                                                                                                                                                             | `{maxHeight}` prop value                              |
| `data-hx-checked`         | `HxCheckMessage`                                                                                                                                                                                                                                                 | `warn` or `error` while a message is shown, dropped when the check passes |

### SVG Icon

| Attribute               | Component                                            | Usage                                                      |
|-------------------------|------------------------------------------------------|------------------------------------------------------------|
| `data-hx-svg-icon-name` | All 61 icon components under `src/components/icons/` | `<svg data-hx-svg-icon-name="calendar">` — icon identifier |

### Label

| Attribute                         | Component                | Usage                                                                             |
|-----------------------------------|--------------------------|-----------------------------------------------------------------------------------|
| `data-hx-label-text`              | `HxLabel`                | `<span data-hx-label-text="...">` — label text content                            |
| `data-hx-label-opaque`            | `HxLabel`                | `<span data-hx-label-opaque="">` — opaque background when `opaque` prop is true   |
| `data-hx-label-text-indent`       | `HxLabel`                | `<span data-hx-label-text-indent="">` — text indented when `indent` prop is true  |
| `data-hx-label-clickable`         | `HxLabel`                | `<span data-hx-label-clickable="">` — cursor pointer when `clickable` prop is set |
| `data-hx-label-hoverable`         | `HxLabel`                | `<span data-hx-label-hoverable="">` — hover effect when `hoverable` prop is set   |
| `data-hx-label-active`            | `HxLabel`, `HxSelect`    | `<span data-hx-label-active="">` — active/selected state                          |
| `data-hx-label-input-placeholder` | `HxInputBox`, `HxSelect` | `<span data-hx-label-input-placeholder="">` — placeholder text inside input       |
| `data-hx-label-single-line-ellipsis` | `HxInputBox`, `HxSelect`, `HxMSelect` | `<span data-hx-label-single-line-ellipsis="">` — clips the label/placeholder to one line with an ellipsis |

### Badge

| Attribute                     | Component | Usage                                                                                 |
|-------------------------------|-----------|---------------------------------------------------------------------------------------|
| `data-hx-badge-variant`       | `HxBadge` | `<span data-hx-badge-variant="solid">` — variant from `variant` prop                  |
| `data-hx-badge-size`          | `HxBadge` | `<span data-hx-badge-size="sm">` — size from `size` prop                              |
| `data-hx-border-radius`       | `HxBadge` | `<span data-hx-border-radius="round">` — border radius from `borderRadius` prop, `"round"` = half of the badge height |

### Input

| Attribute             | Component    | Usage                                                  |
|-----------------------|--------------|--------------------------------------------------------|
| `data-hx-input-box`   | `HxInputBox` | `<div data-hx-input-box="">` — input wrapper           |
| `data-hx-input-inbox` | `HxInputBox` | `<input data-hx-input-inbox="">` — inner input element |

### Textarea

| Attribute                           | Component    | Usage                                                                      |
|-------------------------------------|--------------|----------------------------------------------------------------------------|
| `data-hx-textarea-box`              | `HxTextarea` | `<div data-hx-textarea-box="">` — textarea wrapper                         |
| `data-hx-textarea-rows`             | `HxTextarea` | `<textarea data-hx-textarea-rows="3">` — row count from `rows` prop        |
| `data-hx-textarea-max-rows`         | `HxTextarea` | `<textarea data-hx-textarea-max-rows="10">` — max rows from the `autoRows` prop |
| `data-hx-textarea-resize`           | `HxTextarea` | `<textarea data-hx-textarea-resize="both">` — resize from `resize` prop    |
| `data-hx-textarea-placeholder`      | `HxTextarea` | `<span data-hx-textarea-placeholder="">` — placeholder overlay             |
| `data-hx-label-textarea-char-limit` | `HxTextarea` | `<span data-hx-label-textarea-char-limit="">` — character limit counter    |

### Checkbox / MCheckbox

| Attribute                      | Component     | Usage                                                                                 |
|--------------------------------|---------------|---------------------------------------------------------------------------------------|
| `data-hx-checkbox-checked`     | `HxCheckbox`  | `<div data-hx-checkbox-checked="">` — checked state                                   |
| `data-hx-checkbox-curtain`     | `HxCheckbox`  | `<span data-hx-checkbox-curtain="">` — curtain animation element                      |
| `data-hx-checkbox-icon`        | `HxCheckbox`  | `<svg data-hx-checkbox-icon="">` — check icon, sized by the checkbox rules            |
| `data-hx-m-checkbox-direction` | `HxMCheckbox` | `<div data-hx-m-checkbox-direction="dir-x">` — layout direction from `direction` prop |
| `data-hx-m-checkbox-lanes`     | `HxMCheckbox` | `<div data-hx-m-checkbox-lanes="3">` — number of lanes, 1–10, from `lanes`            |

### Radio / MRadio

| Attribute                   | Component  | Usage                                                          |
|-----------------------------|------------|----------------------------------------------------------------|
| `data-hx-radio-checked`     | `HxRadio`  | `<div data-hx-radio-checked="">` — checked state               |
| `data-hx-radio-curtain`     | `HxRadio`  | `<span data-hx-radio-curtain="">` — curtain animation element  |
| `data-hx-m-radio-direction` | `HxMRadio` | `<div data-hx-m-radio-direction="dir-x">` — layout direction   |
| `data-hx-m-radio-lanes`     | `HxMRadio` | `<div data-hx-m-radio-lanes="3">` — number of lanes, 1–10      |

### Select

| Attribute                | Component  | Usage                                                                                                        |
|--------------------------|------------|--------------------------------------------------------------------------------------------------------------|
| `data-hx-select-icon`    | `HxSelect` | `<button data-hx-select-icon="caret-down">` / `<button data-hx-select-icon="clear">` — caret and clear icons |
| `data-hx-select-input-label` | `HxSelect` | `<span data-hx-select-input-label="">` — the selected-label span inside the trigger |
| `data-hx-select-options` | `HxSelect` | `<div data-hx-select-options="">` — options container in popup                                               |
| `data-hx-select-option`  | `HxSelect` | `<span data-hx-select-option="">` — individual option items in popup                                         |
| `data-hx-select-option-value` | `HxSelect` | `<span data-hx-select-option-value="us">` — the option's `value`                                             |
| `data-hx-select-input`   | `HxSelect` | `<input data-hx-select-input="">` — the filter input inside the popup                                        |

### MSelect

| Attribute                          | Component   | Usage                                                                        |
|------------------------------------|-------------|------------------------------------------------------------------------------|
| `data-hx-m-select-input-label`     | `HxMSelect` | `<span data-hx-m-select-input-label="">` — selected-label span in the trigger |
| `data-hx-m-select-input-label-more`| `HxMSelect` | `<span data-hx-m-select-input-label-more="">` — the `+N` overflow badge       |
| `data-hx-m-select-input-options`   | `HxMSelect` | `<span data-hx-m-select-input-options="">` — badge list in the trigger        |
| `data-hx-m-select-input-options-compact` | `HxMSelect` | present when the trigger renders in compact mode                       |
| `data-hx-m-select-input`           | `HxMSelect` | `<input data-hx-m-select-input="">` — the filter input inside the popup       |
| `data-hx-m-select-icon`            | `HxMSelect` | `<button data-hx-m-select-icon="caret-down">` — caret button                 |
| `data-hx-m-select-options`         | `HxMSelect` | `<div data-hx-m-select-options="">` — options container in popup             |
| `data-hx-m-select-option`          | `HxMSelect` | `<span data-hx-m-select-option="">` — individual option items in popup       |
| `data-hx-m-select-option-value`    | `HxMSelect` | `<span data-hx-m-select-option-value="us">` — the option's `value`           |

### Options-Label

| Attribute                        | Component       | Usage                                                                     |
|----------------------------------|-----------------|---------------------------------------------------------------------------|
| `data-hx-options-label-state`    | `HxOptionsLabel` | `loading` / `no-options` / `no-value` / `option-not-found` / `some-option-not-found` / `option-found` |
| `data-hx-options-label-value`    | `HxOptionsLabel` | the bound model value (array values joined with `,`)                      |
| `data-hx-options-label-separator`| `HxOptionsLabel` | `<span data-hx-options-label-separator="">` — `,` between resolved labels  |

### DateTimePicker

| Attribute           | Component          | Usage                                                                                                   |
|---------------------|--------------------|---------------------------------------------------------------------------------------------------------|
| `data-hx-dtp-icon`  | `HxDateTimePicker` | `<button data-hx-dtp-icon="calendar">` / `<button data-hx-dtp-icon="clear">` — calendar and clear icons |
| `data-hx-dtp-panel` | `HxDateTimePicker` | `<div data-hx-dtp-panel="">` — popup panel container                                                    |
| `data-hx-dtp-panel-header` / `-footer` / `-time` | `HxDateTimePicker` | popup header bar, footer bar (Today / clear / OK), time input row                     |
| `data-hx-dtp-panel-days` / `-months` / `-years` | `HxDateTimePicker` | days / months / years panel container                                                  |
| `data-hx-dtp-panel-days-header-separator` | `HxDateTimePicker` | the rule between the weekday header and the day grid                                  |
| `data-hx-dtp-panel-weekday-label` | `HxDateTimePicker` | weekday column label; value is the weekday key (e.g. `mon`)                            |
| `data-hx-dtp-panel-weekend` | `HxDateTimePicker` | marks weekend columns and weekend day cells                                             |
| `data-hx-dtp-panel-btn` | `HxDateTimePicker` | header and footer buttons: `prev-year`, `prev-month`, `month`, `year`, `next-month`, `next-year`, `today`, `clear`, `confirm` |
| `data-hx-dtp-panel-day-era` / `-month-era` / `-year-era` | `HxDateTimePicker` | inline span inside a cell label with the era name for that date         |
| `data-hx-dtp-panel-month-eras` / `-year-eras` | `HxDateTimePicker` | inline span with alternative era names joined by ` / ` (era boundaries) |
| `data-hx-dtp-panel-day-gregory` / `-month-gregory` / `-year-gregory` | `HxDateTimePicker` | on every grid cell; value is the cell's Gregorian key (day-of-month / month / year number) |
| `data-hx-dtp-panel-day-bc` / `-month-bc` | `HxDateTimePicker` | marks BCE cells in the days / months panels                                             |
| `data-hx-dtp-panel-day-y10k` / `-month-y10k` | `HxDateTimePicker` | marks cells beyond year 9999                                                            |
| `data-hx-dtp-panel-days-visible` / `-months-visible` / `-years-visible` | `HxDateTimePicker` | panel display state during switching: `hide` / `prepare` / `show`     |
| `data-hx-dtp-panel-state-day` / `-state-month` / `-state-year` | `HxDateTimePicker` | the day / month / year the grid highlight rests on                     |
| `data-hx-dtp-panel-model-day` / `-model-month` / `-model-year` | `HxDateTimePicker` | marks the cell matching the model value's day / month / year           |
| `data-hx-dtp-panel-this-month` | `HxDateTimePicker` | marks day cells belonging to the displayed month                                        |
| `data-hx-dtp-panel-time-input` | `HxDateTimePicker` | a time part input: value is `hour` / `minute` / `second`                                |
| `data-hx-dtp-panel-time-separator` | `HxDateTimePicker` | decorative 1px rule at the start of the time row                                        |
| `data-hx-dtp-panel-time-colon` | `HxDateTimePicker` | the `:` label between time part inputs                                                  |
| `data-hx-dtp-panel-time-has-minute` / `-time-has-second` | `HxDateTimePicker` | present when the format includes the minute / second part              |
| `data-hx-dtp-panel-footer-separator` | `HxDateTimePicker` | separator element inside the footer bar                                                 |

### Button

| Attribute                       | Component                                                   | Usage                                                                        |
|---------------------------------|-------------------------------------------------------------|------------------------------------------------------------------------------|
| `data-hx-button-variant`        | `HxButton`                                                  | `<button data-hx-button-variant="outline">` — variant from `variant` prop    |
| `data-hx-button-text-uppercase` | `HxButton`                                                  | `<button data-hx-button-text-uppercase="">` — uppercase text transform       |
| `data-hx-button-input-embed`    | `HxSelect`, `HxDateTimePicker`                              | `<button data-hx-button-input-embed="">` — icon button embedded inside input |
| `data-hx-button-svg-icon`       | `HxActions`, `HxPagination`, `HxSelect`, `HxDateTimePicker` | `<button data-hx-button-svg-icon="">` — SVG-only icon button                 |

### Actions

| Attribute                 | Component   | Usage                                                           |
|---------------------------|-------------|-----------------------------------------------------------------|
| `data-hx-actions-options` | `HxActions` | `<div data-hx-actions-options="">` — options container in popup |

### Upload

| Attribute                          | Component                                          | Usage                                                                   |
|------------------------------------|----------------------------------------------------|-------------------------------------------------------------------------|
| `data-hx-upload-trigger`           | `UploadButton`, `UploadGallery`, `UploadDnd` | `<div data-hx-upload-trigger="">` — trigger wrapper                     |
| `data-hx-upload-error-msg`         | `HxUploadError`                                    | `<span data-hx-upload-error-msg="">` — error message                    |
| `data-hx-upload-dnd-icon`          | `UploadDnd`                                      | `<span data-hx-upload-dnd-icon="">` — drag-and-drop icon                |
| `data-hx-upload-dnd-label`         | `UploadDnd`                                      | `<span data-hx-upload-dnd-label="">` — drag-and-drop upload text        |
| `data-hx-upload-dnd-desc`          | `UploadDnd`                                      | `<span data-hx-upload-dnd-desc="">` — drag-and-drop description text    |
| `data-hx-upload-dnd-bottom-border` | `UploadDnd`                                      | `<div data-hx-upload-dnd-bottom-border="">` — bottom border decoration  |
| `data-hx-upload-files`             | `UploadButton`, `UploadDnd`                    | `<div data-hx-upload-files="">` — file list container                   |
| `data-hx-upload-file`              | `UploadItemGallery`, `UploadItemList`          | `<div data-hx-upload-file="">` — individual file item                   |
| `data-hx-upload-file-error`        | `UploadItemGallery`, `UploadItemList`          | `<div data-hx-upload-file-error="">` — file item with error             |
| `data-hx-upload-file-details`      | `UploadItemList`                                 | `<div data-hx-upload-file-details="">` — file details section           |
| `data-hx-upload-file-name`         | `UploadItemList`                                 | `<span data-hx-upload-file-name="">` — file name                        |
| `data-hx-upload-file-ext-name`     | `UploadItemList`                                 | `<span data-hx-upload-file-ext-name="">` — file extension               |
| `data-hx-upload-file-size`         | `UploadItemList`                                 | `<span data-hx-upload-file-size="">` — file size                        |
| `data-hx-upload-file-upload`       | `UploadItemList`, `UploadItemGallery`          | `<button data-hx-upload-file-upload="">` — retry upload button          |
| `data-hx-upload-file-download`     | `UploadItemList`, `UploadItemGallery`          | `<button data-hx-upload-file-download="">` — download button            |
| `data-hx-upload-file-preview`      | `UploadItemGallery`                              | `<button data-hx-upload-file-preview="">` — preview button              |
| `data-hx-upload-file-delete`       | `UploadItemList`, `UploadItemGallery`          | `<button data-hx-upload-file-delete="">` — delete button                |
| `data-hx-upload-file-uploading`    | `UploadItemList`                                 | `<span data-hx-upload-file-uploading="">` — uploading state icon        |
| `data-hx-upload-file-action`       | `UploadItemList`                                 | `<span data-hx-upload-file-action="">` — row wrapping the action buttons |
| `data-hx-upload-file-percentage`   | `UploadItemGallery`, `UploadItemList`          | `<span data-hx-upload-file-percentage="">` — upload progress percentage |
| `data-hx-upload-file-error-msg`    | `UploadItemGallery`, `UploadItemList`          | `<span data-hx-upload-file-error-msg="">` — per-file error message      |
| `data-hx-upload-file-thumbnail`    | `UploadItemGallery`                              | `<div data-hx-upload-file-thumbnail="">` — thumbnail container          |
| `data-hx-upload-file-icon`         | `UploadItemGallery`                              | `<span data-hx-upload-file-icon="">` — non-image file placeholder icon  |
| `data-hx-upload-file-image`        | `UploadItemGallery`                              | `<img data-hx-upload-file-image="">` — thumbnail image                  |
| `data-hx-upload-gallery-icon`      | `UploadGallery`                                  | `<span data-hx-upload-gallery-icon="">` — gallery trigger icon          |
| `data-hx-upload-gallery-label`     | `UploadGallery`                                  | `<span data-hx-upload-gallery-label="">` — gallery trigger text         |
| `data-hx-upload-preview-backdrop`  | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-backdrop="">` — modal backdrop             |
| `data-hx-upload-preview-state`     | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-state="active">` — preview modal state     |
| `data-hx-upload-preview-content`   | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-content="">` — preview content container   |
| `data-hx-upload-preview-ratio`     | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-ratio="1">` — zoom ratio of the preview    |
| `data-hx-upload-preview-rect`      | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-rect="">` — preview rect bounds            |
| `data-hx-upload-preview-rect-image`| `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-rect-image="">` — the zoomed image element |
| `data-hx-upload-preview-action`    | `UploadItemGalleryPreview`                       | `<div data-hx-upload-preview-action="">` — footer action row of the preview |

`data-hx-upload-color` is gone: the upload now writes the shared `data-hx-color` (via the `color` prop through its computer). `data-hx-upload-variant` is still written from the `variant` prop.

### Separator

| Attribute                     | Component     | Usage                                                             |
|-------------------------------|---------------|-------------------------------------------------------------------|
| `data-hx-separator-direction` | `HxSeparator` | `<div data-hx-separator-direction="dir-x">` — horizontal/vertical |
| `data-hx-separator-size`      | `HxSeparator` | `<div data-hx-separator-size="sm">` — line length or height       |

### Callout

| Attribute                    | Component   | Usage                                                          |
|------------------------------|-------------|----------------------------------------------------------------|
| `data-hx-callout-background` | `HxCallout` | `<div data-hx-callout-background="">` — background area        |
| `data-hx-callout-content`    | `HxCallout` | `<div data-hx-callout-content="">` — content area              |
| `data-hx-callout-icon`       | `HxCallout` | `<div data-hx-callout-icon="">` — icon area                    |

The callout colour has no attribute of its own — `kind` resolves to a palette colour, which the component writes as
`data-hx-color` on `data-hx-callout-background`.

### Flex / Grid

| Attribute                | Component | Usage                                                         |
|--------------------------|-----------|---------------------------------------------------------------|
| `data-hx-flex-direction` | `HxFlex`  | `<div data-hx-flex-direction="dir-x">` — row/column direction |
| `data-hx-flex-wrap`      | `HxFlex`  | `<div data-hx-flex-wrap="">` — wrapping enabled               |
| `data-hx-grid-columns`   | `HxGrid`  | `<div data-hx-grid-columns="12">` — column count              |

### Panel

| Attribute                       | Component                | Usage                                                                   |
|---------------------------------|--------------------------|-------------------------------------------------------------------------|
| `data-hx-panel-collapsible`     | `HxPanel`                | `<div data-hx-panel-collapsible="">` — collapsible panel                |
| `data-hx-panel-collapsed`       | `HxPanel`                | `<div data-hx-panel-collapsed="">` — collapsed state (via setAttribute) |
| `data-hx-panel-header`          | `HxPanelHeader`          | `<div data-hx-panel-header="">` — header container                      |
| `data-hx-panel-title`           | `HxPanelHeader`          | `<span data-hx-panel-title="">` — title text                            |
| `data-hx-panel-collapse-button` | `HxPanelHeader`          | `<button data-hx-panel-collapse-button="">` — collapse toggle           |
| `data-hx-panel-body`            | `HxPanelBody`, `HxPanel` | `<div data-hx-panel-body="">` — body container                          |

### Tabs

| Attribute                              | Component                  | Usage                                                                                   |
|----------------------------------------|----------------------------|-----------------------------------------------------------------------------------------|
| `data-hx-tabs-active-mark`             | `HxTabs`                   | `el.setAttribute('data-hx-tabs-active-mark', '')` — marks active tab indicator position |
| `data-hx-tabs-active-index`            | `HxTabs`                   | `el.setAttribute('data-hx-tabs-active-index', '2')` — active tab index                  |
| `data-hx-tab-active`                   | `HxTabHeader`, `HxTabBody` | `el.setAttribute('data-hx-tab-active', '')` — active tab marker                         |
| `data-hx-tabs-header`                  | `HxTabsHeader`             | `<div data-hx-tabs-header="">` — tab headers container                                  |
| `data-hx-tab-header`                   | `HxTabHeader`              | `<div data-hx-tab-header="">` — individual tab header                                   |
| `data-hx-tabs-body`                    | `HxTabsBody`               | `<div data-hx-tabs-body="">` — tab bodies container                                     |
| `data-hx-tab-body`                     | `HxTabBody`                | `<div data-hx-tab-body="">` — individual tab body                                       |
| `data-hx-tab-mark`                     | `HxTabHeader`, `HxTabBody` | `<div data-hx-tab-mark="0">` — tab index marker                                         |
| `data-hx-tab-index`                    | `HxTabHeader`, `HxTabBody` | `<div data-hx-tab-index="0">` — tab index                                               |
| `data-hx-tabs-header-active-indicator` | `HxTabsHeader`             | `<div data-hx-tabs-header-active-indicator="">` — active tab underline indicator        |
| `data-hx-tabs-header-more-tab`         | `HxTabsHeader`             | `<div data-hx-tabs-header-more-tab="">` — overflow "more" tab                           |
| `data-hx-tabs-state-indicator`         | `HxTabs` (internal)        | `<div data-hx-tabs-state-indicator="">` — internal state element inside the content; carries `data-hx-tabs-active-mark` / `data-hx-tabs-active-index` |

### Pagination

| Attribute                              | Component      | Usage                                                              |
|----------------------------------------|----------------|--------------------------------------------------------------------|
| `data-hx-pagination-total-pages`       | `HxPagination` | `<span data-hx-pagination-total-pages="10">` — total pages         |
| `data-hx-pagination-total-items`       | `HxPagination` | `<span data-hx-pagination-total-items="">` — total items display   |
| `data-hx-pagination-total-items-key1`  | `HxPagination` | `<span data-hx-pagination-total-items-key1="">` — "Total" i18n key |
| `data-hx-pagination-total-items-key2`  | `HxPagination` | `<span data-hx-pagination-total-items-key2="">` — "Items" i18n key |
| `data-hx-pagination-page-size`         | `HxPagination` | `<span data-hx-pagination-page-size="">` — page size selector      |
| `data-hx-pagination-page-number`       | `HxPagination` | `<div data-hx-pagination-page-number="">` — current page number    |
| `data-hx-pagination-page-number-slash` | `HxPagination` | `<span data-hx-pagination-page-number-slash="">` — "/" i18n key    |
| `data-hx-pagination-total-comma-key`   | `HxPagination` | `<span data-hx-pagination-total-comma-key="">` — "," i18n key      |
| `data-hx-pagination-page-size-value`   | `HxPagination` | `<span data-hx-pagination-page-size-value="">` — page size value   |
| `data-hx-pagination-per-page-key`      | `HxPagination` | `<span data-hx-pagination-per-page-key="">` — "/ Page" i18n key    |
| `data-hx-pagination-total-items-value` | `HxPagination` | `<span data-hx-pagination-total-items-value="">` — total count     |
| `data-hx-pagination-previous-page`     | `HxPagination` | `<button data-hx-pagination-previous-page="">` — prev page         |
| `data-hx-pagination-next-page`         | `HxPagination` | `<button data-hx-pagination-next-page="">` — next page             |
| `data-hx-pagination-loading`           | `HxPagination` | `<div data-hx-pagination-loading="">` — loading overlay             |
| `data-hx-pagination-loading-position`  | `HxPagination` | `"start"` / `"end"` — spinner position                               |
| `data-hx-pagination-loading-state`     | `HxPagination` | `"on"` — overlay active while a change callback is in flight        |

### Overlay

| Attribute                   | Component           | Usage                                                                               |
|-----------------------------|---------------------|-------------------------------------------------------------------------------------|
| `data-hx-overlay-backdrop`  | `HxOverlayBackdrop` | `<div data-hx-overlay-backdrop="">` — backdrop element                              |
| `data-hx-overlay-state`     | `HxOverlayBackdrop` | `<div data-hx-overlay-state="active">` — overlay animation state (via setAttribute) |
| `data-hx-toast-container`   | `HxToast`           | `<div data-hx-toast-container="">` — toast content wrapper                          |
| `data-hx-toast-content`     | `HxToast`           | `<div data-hx-toast-content="">` — icon + message row                               |
| `data-hx-toast-content-icon` | `HxToast`          | `<span data-hx-toast-content-icon="">` — type icon                                  |
| `data-hx-toast-content-message` | `HxToast`       | `<span data-hx-toast-content-message="">` — message text                            |
| `data-hx-toast-buttons`     | `HxToast`           | `<div data-hx-toast-buttons="">` — footer buttons row                               |
| `data-hx-toast-dismiss-bar` | `HxToast`           | `<div data-hx-toast-dismiss-bar="">` — auto-dismiss progress bar                    |
| `data-hx-toast-dismiss`     | `HxToast`           | `el.setAttribute('data-hx-toast-dismiss', 'dismissing')` — dismiss animation state  |
| `data-hx-alert-container`   | `HxAlert`           | `<div data-hx-alert-container="">` — alert content wrapper                          |
| `data-hx-alert-content`     | `HxAlert`           | `<div data-hx-alert-content="">` — icon + message row                               |
| `data-hx-alert-content-icon` | `HxAlert`          | `<span data-hx-alert-content-icon="">` — kind icon                                  |
| `data-hx-alert-content-message` | `HxAlert`       | `<span data-hx-alert-content-message="">` — message text                            |
| `data-hx-alert-buttons`     | `HxAlert`           | `<div data-hx-alert-buttons="">` — footer buttons row                               |
| `data-hx-dialog`            | `HxDialog`          | `<div data-hx-dialog="">` — dialog marker                                           |
| `data-hx-drawer`            | `HxDrawer`          | `<div data-hx-drawer="">` — drawer marker                                           |

### Popup

| Attribute                        | Component          | Usage                                                                                |
|----------------------------------|--------------------|--------------------------------------------------------------------------------------|
| `data-hx-popup-state`            | `HxPopup`          | `<div data-hx-popup-state="active">` — popup lifecycle state (via setAttribute)      |
| `data-hx-popup-avoid-transition` | `HxPopup`          | `el.setAttribute('data-hx-popup-avoid-transition', '')` — skips open/close animation |
| `data-hx-popup-for-select`       | `HxSelect`         | `<div data-hx-popup-for-select="">` — scoped to select popup                         |
| `data-hx-popup-for-m-select`     | `HxMSelect`        | `<div data-hx-popup-for-m-select="">` — scoped to m-select popup                     |
| `data-hx-popup-for-actions`      | `HxActions`        | `<div data-hx-popup-for-actions="">` — scoped to actions popup                       |
| `data-hx-popup-for-dtp`          | `HxDateTimePicker` | `<div data-hx-popup-for-dtp="">` — scoped to datetime-picker popup                   |
| `data-hx-popup-for-table-sort`   | `HxTable`          | `<div data-hx-popup-for-table-sort="">` — scoped to the table sort popup             |
| `data-hx-popup-for-table-filter` | `HxTable`          | `<div data-hx-popup-for-table-filter="">` — scoped to the table filter popup         |

### Table

| Attribute | Component | Usage |
|-----------|-----------|-------|
| `data-hx-table` | `HxTable` | `<div data-hx-table="">` — component marker |
| `data-hx-table-layout` | `HxTableLayout` | grid-template container |
| `data-hx-table-header` / `data-hx-table-body` | `HxTableHeader` / `HxTableBody` | header / body containers |
| `data-hx-table-header-cell` / `data-hx-table-body-cell` | cell components | individual header / body cells |
| `data-hx-table-header-start-row` / `-start-column` / `-end-row` / `-end-column` | header cells | grid placement of the cell |
| `data-hx-table-body-start-row` / `-start-column` / `-end-row` / `-end-column` | body cells | grid placement of the cell |
| `data-hx-table-cell-start-row` / `-start-column` / `-end-row` / `-end-column` | all cells | grid placement values (row / column numbers); the sticky-offset computation reads them |
| `data-hx-table-cell-sticky` / `-sticky-left` / `-sticky-right` / `-sticky-top` | cells | sticky edge markers |
| `data-hx-table-cell-first-sticky-right` / `-last-sticky-left` | cells | the first / last column of the sticky range; where the sticky edge shadow is drawn |
| `data-hx-table-cell-block-end` / `-inline-end` | body cells | last row / last column of the body block; symmetry placeholders for edge styling |
| `data-hx-table-cell-last-row` | body cells | present on cells of the last body row |
| `data-hx-table-cell-z-index` | body cells | stacking order value for sticky cells |
| `data-hx-table-cell-row-grid-line` / `-column-grid-line` | cells | grid-line visibility |
| `data-hx-table-cell-odd-row` / `-even-row` / `-stripe-row` | cells | row striping |
| `data-hx-table-body-nested-cell` / `-nested-row-expanded` | body cells | nested-row state |
| `data-hx-table-nested-row-collapsed` / `-nested-row-expanded` | body rows | collapsed / expanded nested-row marker on the row wrapper |
| `data-hx-table-body-group-cell` / `-group-full-line-cell` | body cells | group rows |
| `data-hx-table-nested-row-operator` / `-operator-expand` / `-operator-collapse` | nested row operator | expand/collapse button |
| `data-hx-table-row-index` / `-row-index-label` / `-row-number` | row index column | row numbering |
| `data-hx-table-header-assist-empty-cell` / `data-hx-table-body-assist-empty-cell` | auto-filled cell | placeholders for gaps |
| `data-hx-table-body-no-data-cell` | empty body | "no data" cell |
| `data-hx-table-toolbar` | `HxTableToolbar` | toolbar container; renders only when sorting/filtering/fuzzy is declared |
| `data-hx-table-toolbar-criteria` / `-criteria-spacer` | `HxTableToolbarCriteria` | criteria row (fuzzy input + sort/filter buttons) and its flexible spacer |
| `data-hx-table-toolbar-criteria-applied` | `HxTableToolbarCriteriaApplied` | applied-criteria row (renders when sort/filter criteria are active) |
| `data-hx-table-toolbar-fuzzy` | `HxTableToolbarFuzzyInput` | the fuzzy filter input |
| `data-hx-table-toolbar-button` | toolbar buttons | value is `sort` / `filter` / `clear-criteria` |
| `data-hx-table-toolbar-applied-sort` | applied row | an applied sort criterion badge (asc/desc icon) |
| `data-hx-table-toolbar-applied-filter` / `-applied-filter-method` | applied row | an applied filter criterion badge and its method label |
| `data-hx-table-sort-columns` / `-sort-column` | sort popup | ordered column list container / one row per sort column |
| `data-hx-table-sort-column-index` / `-sort-column-key` / `-sort-column-button` | sort popup | row index, column key, and asc/desc toggle |
| `data-hx-table-sort-more-column` / `-no-sort-column` | sort popup | add-column select / empty-state label |
| `data-hx-table-sort-button` / `-sort-operators` | sort popup | confirm/cancel/clear buttons row |
| `data-hx-active` | sort popup | marks the active asc/desc direction on a sort row |
| `data-hx-table-filter-columns` / `-filter-column` | filter popup | ordered column list container / one row per filter column |
| `data-hx-table-filter-column-index` / `-filter-column-key` / `-filter-column-method` / `-filter-column-value` | filter popup | row index, column key, method selector, value editor |
| `data-hx-table-filter-column-button` | filter popup | per-row clear button |
| `data-hx-table-filter-more-column` / `-no-filter-column` | filter popup | add-column select / empty-state label |
| `data-hx-table-filter-button` / `-filter-operators` | filter popup | confirm/cancel/clear buttons row |
| `data-hx-table-footer` / `-footer-spreader` | `HxTableFooter` | footer and spacer |
| `data-hx-table-content` / `-content-layout` / `-content-sticky` / `-content-v-scroll` | content area | scroll/sticky state |

### Tooltip

| Attribute | Component | Usage |
|-----------|-----------|-------|
| `data-hx-tooltip` | `HxTooltip` | root marker |
| `data-hx-tooltip-content` | `HxTooltip` | content element |
| `data-hx-tooltip-arrow` | `HxTooltip` | arrow element |
| `data-hx-tooltip-handle` | `HxTooltip` | instance handle id, written on the tooltip `[data-hx-portal-root]` |
| `data-hx-tooltip-position` | `HxTooltip` | resolved position |
| `data-hx-tooltip-status` | `HxTooltip` | `prepare` / `ready` / `located` / `hidden` |
| `data-hx-tooltip-trigger-rtl` | `HxTooltip` | trigger direction is RTL |
| `data-hx-tooltip-podium` | any component with a `tooltip` prop | written by `usePropsToDomExpose` on tooltip-bearing elements; an inner tooltip hover stops propagation at the nearest podium |

### Temporary

| Attribute                                 | Component  | Usage                                                                                                                                      |
|-------------------------------------------|------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| `data-hx-select-option-temporary-display` | `HxSelect` | `el.setAttribute('data-hx-select-option-temporary-display', 'block')` — saves original display value before hiding an option during filter |
| `data-hx-m-select-option-temporary-display` | `HxMSelect` | same mechanism as `HxSelect`, for the multi-select popup                                                                               |
| `data-hx-temporary-paralysis` | `HxPagination` (set), `HxSelect` (honoured) | locks a select's activation points without a visual disabled state — see [Common Concepts](./hx-components-Common#temporary-paralysis) |
| `data-hx-aemt-<event>` | `DOMUtils` repeated-event guard | transient attribute held while a guarded handler runs (`data-hx-aemt-suppress-error-report=""` opts out of the timeout error report) — see [Utilities](./hx-components-Utilities#repeated-event-guard) |

---

## User-settable attributes

Attributes that **no component sets on its own**. Pass them as props on the element you want to affect; the shared data attribute
computers forward them to the DOM unchanged.

| Attribute                        | Usage                                    |
|----------------------------------|------------------------------------------|
| `data-hx-svg-icon-animation`     | Icon animation control                   |
| `data-hx-button-min-width`       | Custom button minimum width              |
| `data-hx-label-check-msg`        | Validation check message text            |
| `data-hx-label-svg-icon`         | Label icon indicator                     |
| `data-hx-label-input-embed`      | Embed label inside input (prefix/suffix) |
| `data-hx-margin-t`               | Custom top margin                        |
| `data-hx-margin-r`               | Custom right margin                      |
| `data-hx-margin-b`               | Custom bottom margin                     |
| `data-hx-margin-l`               | Custom left margin                       |
| `data-hx-flex-cell-grow`         | Flex cell grow factor                    |
| `data-hx-align-self`             | Flex / Grid cell self alignment          |
| `data-hx-grid-cell-row`          | Grid cell row start                      |
| `data-hx-grid-cell-rows`         | Grid cell row span                       |
| `data-hx-grid-cell-col`          | Grid cell column start                   |
| `data-hx-grid-cell-cols`         | Grid cell column span                    |
| `data-hx-justify-self`           | Grid cell self justification             |
| `data-hx-first-element`          | User-set focus target for an overlay     |

---

## Styling with Data Attributes

Because every component exposes its state through `data-hx-*` attributes, you can target a precise state directly in CSS:

```css
/* Red solid button */
[data-hx-button][data-hx-color="danger"][data-hx-button-variant="solid"] {
    /* custom styles */
}

/* Checked checkbox */
[data-hx-checkbox][data-hx-checkbox-checked] {
    /* custom styles */
}

/* Active tab header */
[data-hx-tab-header][data-hx-tab-active] {
    /* custom styles */
}

/* Collapsed panel body */
[data-hx-panel-body][data-hx-panel-collapsed] {
    display: none;
}
```

The component type marker (`data-hx-button`, `data-hx-input`, …) is always written on the component's root element, so it is a reliable selector anchor.
