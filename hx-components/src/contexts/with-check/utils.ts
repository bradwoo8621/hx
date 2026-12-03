import {DOMUtils, HxConsole} from '../../utils';
import {HxHcUtils} from '../hierarchy';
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
	errors: HxWCChecksErrors, options?: { ignoreWarn?: boolean }
) => {
	const {ignoreWarn = false} = options ?? {};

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

	// A failed element may be hidden (inside a collapsed nested table cell, an inactive
	// tab, a collapsed panel body, and so on), so it must be revealed before it can be
	// focused or scrolled into view.
	// Revealing several elements at once can conflict: with A in tab 1 and B in tab 2,
	// only one tab can be active, so only the first element (A) can be displayed.
	const contexts = [...new Set(allElements.map(el => HxHcUtils.componentContexts(el)).flat())].reverse();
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

	// the containers were just unfolded, the layout is not recomputed yet, so the
	// rendered positions are only meaningful in the next frame
	window.requestAnimationFrame(() => {
		try {
			// elect the visually first message in a single pass: the upper one wins,
			// and on the same row the one the reading direction reaches first
			const first = allElements.reduce(
				(computed, el) => {
					if (!el.isConnected) {
						return computed;
					}
					const rect = el.getBoundingClientRect();
					if (rect.width <= 0 && rect.height <= 0) {
						// skip elements which are not rendered
						return computed;
					}
					if (computed.element == null) {
						computed.element = {el, rect};
						return computed;
					}

					const topDiff = rect.top - computed.element.rect.top;
					if (Math.abs(topDiff) > 1) {
						// different rows, the upper one goes first
						if (topDiff < 0) {
							computed.element = {el, rect};
						}
						return computed;
					}
					// same row, follow the reading direction
					// all elements share the same direction, so it is read once from the
					// first same-row pair instead of once per element
					computed.rtl = computed.rtl ?? window.getComputedStyle(el).direction === 'rtl';
					if (computed.rtl ? rect.right > computed.element.rect.right : rect.left < computed.element.rect.left) {
						computed.element = {el, rect};
					}
					return computed;
				}, {} as { element?: { el: HTMLElement, rect: DOMRect }, rtl?: boolean }).element;
			if (first == null) {
				return;
			}

			// the message label itself is not focusable, use its checked wrapper or the
			// first focusable child of the wrapper
			const message = first.el;
			const wrapper = message.closest<HTMLElement>('[data-hx-with-check]')
				?? message.parentElement as HTMLElement
				?? message.previousElementSibling as HTMLElement
				?? message;
			const target = wrapper === message
				? wrapper
				: (DOMUtils.findFirstFocusableElement(wrapper) ?? wrapper);
			target.scrollIntoView({block: 'nearest', inline: 'nearest'});
			DOMUtils.focusElement(target);
		} catch (e) {
			// never throw, this runs outside the caller's guard
			HxConsole.warn('Unexpectedly error occurred on deferred autofocus.', e);
		}
	});
};
