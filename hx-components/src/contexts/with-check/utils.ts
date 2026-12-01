import {findClosestHxOverlayInstance, type HxOverlayInstanceContext} from '../overlay';
import {findClosestHxRootInstance, type HxRootContext} from '../root';
import type {HxWCChecksErrors} from './types';

const computeErrorScopes = (
	errors: HxWCChecksErrors
): { roots: Array<HxRootContext>, overlays: Array<HxOverlayInstanceContext>, elements: Array<HTMLElement> } => {
	const map: Map<HxRootContext | HxOverlayInstanceContext, true> = new Map();
	const roots: Array<HxRootContext> = [];
	const overlays: Array<HxOverlayInstanceContext> = [];
	const elements: Array<HTMLElement> = [];
	errors.forEach(({context, el}) => {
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
	const {ignoreWarn} = options;

	const {roots, overlays, elements} = computeErrorScopes(errors);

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
	// TODO autofocus after check
	console.log(allElements);

	// 	.map(el => {
	// 	if (el.hasAttribute('data-hx-label-check-msg')) {
	// 		const withCheckNode = el.closest('[data-hx-with-check]');
	// 		if (withCheckNode != null) {
	// 			return withCheckNode.firstElementChild as HTMLElement;
	// 		} else {
	// 			return el.pre
	// 		}
	// 	} else {
	// 		// not check message label, use itself
	// 		return el;
	// 	}
	// });
};
