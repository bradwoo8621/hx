import {componentContexts} from '../hierarchy';
import {findClosestHxOverlayInstance, type HxOverlayInstanceContext} from '../overlay';
import {findClosestHxRootInstance, type HxRootContext} from '../root';
import type {HxWCChecksErrors, HxWithCheckSupportContext} from './types';

const computeErrorScopes = (
	errors: HxWCChecksErrors, ignoreWarn: boolean
): { roots: Array<HxRootContext>, overlays: Array<HxOverlayInstanceContext>, elements: Array<HTMLElement> } => {
	const map: Map<HxRootContext | HxOverlayInstanceContext, true> = new Map();
	const roots: Array<HxRootContext> = [];
	const overlays: Array<HxOverlayInstanceContext> = [];
	const elements: Array<HTMLElement> = [];
	errors.forEach(({error, context, el}) => {
		if (ignoreWarn && error.level === 'warn') {
			// warn level ignored
			return;
		}
		if (el != null) {
			elements.push(el);
		}
		const overlay = findClosestHxOverlayInstance(context);
		if (overlay != null) {
			if (!map.has(overlay)) {
				map.set(overlay, true);
				overlays.push(overlay);
			}
		} else {
			const root = findClosestHxRootInstance(context);
			if (root != null) {
				if (!map.has(root)) {
					map.set(root, true);
					roots.push(root);
				}
			}
		}
	});
	return {
		roots: [...new Set(roots)],
		overlays: [...new Set(overlays)],
		elements
	};
};

export const autofocus = (
	errors: HxWCChecksErrors, options: { ignoreWarn: boolean }
) => {
	const {ignoreWarn = false} = options;

	const {roots, overlays, elements} = computeErrorScopes(errors, ignoreWarn);

	const checkedSelector = ignoreWarn ? '[data-hx-checked=error]' : '[data-hx-checked]';
	const selectors = [
		...roots.map(root => `div[data-hx-root][data-hx-root-handle="${root.getHandle()}"] *${checkedSelector}`),
		...overlays.map(overlay => `div[data-hx-portal-root][data-hx-overlay-handle="${overlay.getHandle()}"] *${checkedSelector}`)
	];

	let allElements: Array<HTMLElement>;
	if (selectors.length === 0) {
		allElements = [...new Set(elements)];
	} else {
		allElements = [...new Set([
			...Array.from(document.querySelectorAll<HTMLElement>(selectors.join(','))),
			...elements
		])];
	}
	if (allElements.length === 0) {
		return;
	}

	// TODO autofocus after check
	// A failed element may be hidden (inside a collapsed nested table cell, an inactive
	// tab, a collapsed panel body, and so on), so it must be revealed before it can be
	// focused or scrolled into view.
	// Revealing several elements at once can conflict: with A in tab 1 and B in tab 2,
	// only one tab can be active, so only the first element (A) can be displayed.
	const contexts = [...new Set(allElements.map(el => componentContexts(el)).flat())].reverse();
	let computedContexts = [...contexts];
	for (const context of contexts) {
		if (computedContexts.includes(context)) {
			if ((context as HxWithCheckSupportContext).$beforeUnfold != null) {
				computedContexts = (context as HxWithCheckSupportContext).$beforeUnfold(computedContexts);
			}
		}
	}
	computedContexts.forEach(context => {
		if ((context as HxWithCheckSupportContext).$unfold != null) {
			(context as HxWithCheckSupportContext).$unfold();
		}
	});
	console.log(contexts);
};
