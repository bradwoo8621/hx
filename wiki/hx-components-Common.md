# Common Concepts

Shared patterns that apply to all Hx components: reactive binding, global configuration, styling convention, and event forwarding.

---

## The $model / $field Pattern

Every form-capable component accepts `$model` (a reactive `HxObject<T>`) and `$field` (a `ModelPath<T> | HxDataPath`) for two-way data binding.

```tsx
const model = reactive({ user: { name: 'John', role: 'admin' } });

// Read from model, write changes back automatically
<HxInput $model={model} $field="user.name" />
```

Values are read via `ERO.getValue(model, field)` and written via `ERO.setValue(model, field, value)`. Changes trigger reactive listeners registered by the component.

### Model Auto-Propagation

The `$model` is automatically propagated to children via `DOMUtils.interposeToChildren()`. You only need to specify `$model` at the top-level container:

```tsx
<HxPanel $model={form} title="Profile">
  <HxInput $field="user.name" />   {/* $model inherited */}
  <HxSelect $field="user.role" options={roles} />  {/* $model inherited */}
</HxPanel>
```

If the top-level container itself has no `$model`, nothing is propagated: bound children receive `undefined` and throw when they read the field. This is intentional — an unbound form control has no value to read or write, so the misconfiguration surfaces immediately instead of rendering an empty input. A `$field` that resolves to `null` is different: the container materializes `{}` in that slot and children stay bound (see [Design](./hx-components-Design)).

### Field Path Forms

`$field` uses the same notation as `@hx/data` and is resolved against the component's `$model`:

| Form | Example | Meaning |
|------|---------|---------|
| Dot path | `user.name` | Relative to `$model` |
| Dot-relative | `./name`, `../name` | Descend from / walk up from `$model` |
| Absolute | `/user.name` | From the reactive root; segments still use `.` |

```tsx
const model = reactive({ user: { name: 'John' } });

<HxInput $model={model} $field="user.name" />
<HxInput $model={model.user} $field="./name" />
<HxInput $model={model.user} $field="/user.name" />
```

All three bind the same field. Wildcards (`*`) are event patterns only and are not accepted in `$field`.

### Reactive State — `$visible` / `$disabled` / `$readonly`

These props accept three forms:

- `boolean` — the state never changes.
- `(model) => boolean` — a function evaluated at mount and whenever its identity changes (in practice, when the parent re-renders with an inline function). It is **not** re-evaluated when the model changes, so it only suits values that stay static for the lifetime of the parent's render.
- `{ on, handle, default }` — a monitor. `on` is a model path or an array of paths; `handle(event, model, context)` runs whenever one of them changes. `default` (a boolean or `(model) => boolean`) supplies the initial value; when omitted, `$visible` starts `true` and `$disabled` / `$readonly` start `false`.

Use the monitor form for state that must follow model changes:

```tsx
<HxButton
  text="Save"
  $disabled={{on: 'dirty', handle: (_ev, m) => !m.dirty, default: (m) => !m.dirty}}
/>
<HxInput
  $model={form}
  $field="name"
  $readonly={{on: 'locked', handle: (_ev, m) => m.locked, default: (m) => m.locked}}
/>
```

The initial value comes from `default`; `handle` is not executed to derive it. If the model may already satisfy the condition at mount, pass `default` (typically a model predicate).

A monitor's `handle` must be read-only with respect to the model — mutating `$model` inside a monitor handler is not supported.

Tabs accept the same three forms on each tab for `$visible` / `$disabled`:

```tsx
{ mark: 'admin', header: 'Admin', body: <AdminTab />,
  $visible: {on: 'isAdmin', handle: (_ev, m) => m.isAdmin, default: (m) => m.isAdmin} }
```

---

## Global Configuration

Each component group exposes a `configHx*()` function. Defaults are read at render time (not captured in closures), so configuration applies globally and immediately.

```ts
import {
  configHxRoot,
  configHxCallout,
  configHxButton,
  configHxInput,
  configHxFormatInput,
  configHxSelect,
  configHxTextarea,
  configHxCheckbox,
  configHxMCheckbox,
  configHxMRadio,
  configHxMSelect,
  configHxRadio,
  configHxOptionsLabel,
  configHxBadge,
  configHxBox,
  configHxFlex,
  configHxGrid,
  configHxLabel,
  configHxSeparator,
  configHxPanel,
  configHxPagination,
  configHxTabs,
  configHxTable,
  configHxDateTimePicker,
  configHxUpload,
  configHxOverlay,
  configHxWithCheck,
  configHxWithCheckContext,
  configHxActions,
  configHxButtonBar,
  configHxTooltip,
  configHxWithPopup,
} from '@hx/components';
```

For a single entry point, `HxSettings.setup(settings)` accepts an object keyed by group name (`root`, `overlay`, `tooltip`, `withCheck`, `withCheckContext`, `withPopup`, …) and calls the matching `configHx*` functions.

### Model Formats

`configHxRoot()` also sets global format patterns for model value display:

```ts
configHxRoot({
  datetimeValueFormat: 'y/m/dTh:n:s',  // default: year-month-day Thour:min:sec
  dateValueFormat: 'y/m/d',            // default: year-month-day
  timeValueFormat: 'h:n:s',            // default: hour:min:sec
});
```

---

## Contexts and Theme

| Export | Purpose |
|--------|---------|
| `HxRoot` / `useHxContext` | App root; provides `$model` interposition support, theme, language, overlay, tooltip, hierarchy, the check registry `checks`, and the global reset flags; renders `data-hx-root` with a unique `data-hx-root-handle` |
| `HxThemeProvider` / `useHxTheme` | Theme control: `initialize`, `switchTo`, `light`, `dark`, `system`, `clear`, `current`, `currentForDOM`. Switching writes `data-hx-theme` on the root/portal nodes and does not re-render children |
| `HxLanguageProvider` / `useHxLanguage` | Language control (see [I18n](./hx-components-I18n)) |
| `HxOverlayProvider` / `useHxOverlay` | `show(id, $model, callback)` for overlay templates (see [Overlay](./hx-components-Overlay)) |
| `HxOverlayTemplateProvider` / `useHxOverlayTemplate` | Per-template instance registration and hide completion |
| `HxOverlayInstanceProvider` / `useHxOverlayInstance` | Per-instance `getHandle()` and `hide`; from any context via `findClosestHxOverlayInstance(useHxContext())` |
| `HxHierarchyProvider` | Wraps a component context into the ancestor chain (mirrors the React tree); with `useHxHierarchy` / `useHxHierarchyBound` and the DOM finders (see [Hooks](./hx-components-Hooks#usehxhierarchy)) |
| `HxTooltipProvider` / `useHxTooltip` | Tooltip portal and lifecycle (see [Tooltip](./hx-tooltip)) |

`HxRoot` already nests the theme, language, overlay, and tooltip providers; render the individual providers only when building outside it.

## Tooltip (Accessory)

Tooltips are an accessory, not a standalone component. Any component that accepts common props can attach one through the shared `tooltip` prop; `usePropsToDomExpose` wires `onMouseEnter` / `onMouseLeave` (hover only, not focus). For full control, components use the tooltip context (`useHxTooltip`).

```tsx
<HxButton text="Hover" tooltip="A short hint" />
<HxButton text="Hover" tooltip={{ content: 'Below', position: 'bottom' }} />
```

See [Tooltip](./hx-tooltip) for the 12 positions, context API and `configHxTooltip` defaults.

---

## Styling Convention

Components use `data-*` attributes for styling — no CSS-in-JS. All design tokens live in `src/styles/variables/`, split per category and aggregated by `variables/index.css`. Component styles are organized as shared rules in `src/styles/common/` plus per-component modules in `src/styles/components/<name>/`; each module sets the styling slot variables (`--hx-*-this` / `--hx-*-this-default`) that the shared rules consume, so a parent or consumer overrides a single aspect of a component by setting one slot rather than restyling its internals.

```html
<button data-hx-button data-hx-color="primary" data-hx-variant="solid">...</button>
```

Values like `HxColor`, `HxSize`, `HxDirection` etc. are string literal unions that map directly to CSS custom properties.

### Cascade Layer

Every stylesheet is imported into the `hx` cascade layer: `src/styles/index.css` imports each file with `layer(hx)`, and the built `hx-components.css` ships as a single `@layer hx { ... }` block. Unlayered application styles therefore always beat hx styles, regardless of selector specificity — overriding a component rule needs neither `!important` nor a stronger selector.

```css
/* Unlayered rule, wins over any hx rule of the same property */
.my-button {
  text-transform: none;
}
```

Design tokens follow the same rule: declaring a token in unlayered CSS overrides the hx default. Component font tokens (`--hx-button-font-family`, `--hx-input-font-family`, ...) default to `--hx-font-family`, and each `font-family` declaration consumes its token as the whole font stack, so include a generic family (such as `system-ui`) in the token value when overriding it.

### Global Reset

The library only resets what it owns. `box-sizing: border-box` and `div { position: relative }` are scoped to the `[data-hx-root]` and `[data-hx-portal-root]` trees, so the host page keeps its own box model.

Resetting `html` and `body` is driven by the `data-hx-reset-styles` attribute:

| Element | Attribute | Toggled by |
|---------|-----------|------------|
| `<html>` | `data-hx-reset-styles` | `HxRoot` prop `resetHtmlStyles` |
| `<body>` | `data-hx-reset-styles` | `HxRoot` prop `resetBodyStyles` |

Both default to `true`. Opt out per provider or globally:

```tsx
<HxRoot resetHtmlStyles={false} resetBodyStyles={false}>
  <App />
</HxRoot>
```

```ts
configHxRoot({ resetHtmlStyles: false, resetBodyStyles: false });
```

---

## Native DOM Event Forwarding

All components forward native DOM events to the underlying HTML element. Events not consumed internally are passed through. Supported event categories per element type:

| Element | Events |
|---------|--------|
| `<button>` | `onClick`, `onMouseDown/Up/Enter/Leave/Move/Over/Out`, `onKeyDown/Up/Press`, `onFocus`, `onBlur`, `onTouchStart/End/Move`, `onPointerDown/Up/Enter/Leave` |
| `<input>` | All of the above + `onChange`, `onInput`, `onBeforeInput`, `onCompositionStart/End/Update` |
| `<textarea>` | Same as `<input>` |
| `<div>`, `<span>` | `onClick`, `onMouseDown/Up/Enter/Leave/Move/Over/Out`, `onKeyDown/Up`, `onFocus`, `onBlur`, `onScroll`, `onTouchStart/End/Move`, `onPointerDown/Up/Enter/Leave` |
| `<svg>` | All standard SVG pointer/focus events |

---

## Temporary Paralysis

A deliberately odd attribute name that locks a control for a short operation:

```tsx
el.setAttribute('data-hx-temporary-paralysis', '');
```

Only `HxSelect` currently honours it. While the attribute is present, the
select input ignores pointer activation, keyboard activation and the clear
button, so the dropdown cannot be opened. It is not a visual `disabled` state —
the control keeps its appearance and focus — and it only guards the entry
points: an already-open popup is outside its reach.

`HxPagination` sets the attribute on both of its selects while a page or
page-size request is in flight, so a select cannot start a second request. Use
it only when a control has to be locked without changing its `$disabled` state;
regular disabling should still use `$disabled`.

---

## Select Options

The options system (`HxSelectOptions`) is shared by `HxSelect`, `HxMSelect`, `HxMCheckbox`, and `HxMRadio`.

### HxSelectOption

```ts
interface HxSelectOption<V = any, T extends object = object> {
  value: V;
  label: ReactNode;
  selectedLabel?: ReactNode;          // label shown after selection
  $visible?: VisiblePropValue<T>;     // boolean, function, or monitor — same forms as $visible; invisible options don't render
  $disabled?: DisabledPropValue<T>;   // boolean, function, or monitor — same forms as $disabled
}
```

There is no `disabled` field and no open index signature.

### HxSelectOptions (union type)

```ts
type HxSelectOptions<T extends object, V = any> =
  | Array<HxSelectOption<V>>
  | ((model: HxObject<T> | null | undefined, context: HxContext) => Array<HxSelectOption<V>>)
  | ((model: HxObject<T> | null | undefined, context: HxContext) => Promise<Array<HxSelectOption<V>>>);
```

The function form receives the model and context, **not** a search string. Once options are loaded, filtering is client-side over the labels; changing the filter does not re-query.

```tsx
const opts = [
  { value: 'us', label: 'United States' },
  { value: 'cn', label: 'China' },
];

<HxSelect options={opts} />
<HxMCheckbox options={async (model, context) => fetchOptions(model, context)} />
<HxMRadio options={opts} />
```

Related props shared by these consumers: `optionsDependsOn` (refresh when the given path(s) change) and `onOptionsChange` (`'none' | 'clear' | (options) => HxSelectOption | undefined`, default `'clear'`).
