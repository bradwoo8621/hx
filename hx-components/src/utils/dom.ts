import {Children, cloneElement, type HTMLAttributes, isValidElement, type ReactNode} from 'react';
import type {HxContext} from '../contexts';
import type {
	HtmlElementProps,
	HxDataAttrName,
	HxDomDataAttrName,
	HxFlexCellProps,
	HxGridCellProps,
	HxHtmlElementProps,
	HxObject
} from '../types';
import {HxConsole} from './browser';
import {HxCommonDataPropToAttrValueComputerKey, HxDataAttributesUtils, type HxProps} from './props';
import {StringUtils} from './string';

// copy from react-dom-development
const ATTRIBUTE_NAME_START_CHAR = ':A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD';
const ATTRIBUTE_NAME_CHAR = ATTRIBUTE_NAME_START_CHAR + '\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040';
// eslint-disable-next-line no-misleading-character-class
const VALID_ATTRIBUTE_NAME_REGEX = new RegExp('^[' + ATTRIBUTE_NAME_START_CHAR + '][' + ATTRIBUTE_NAME_CHAR + ']*$');
const HasOwnProperty = Object.prototype.hasOwnProperty;
const illegalAttributeNameCache: Record<string, true> = {};
const validatedAttributeNameCache: Record<string, true> = {};

const CommonPositionProps: Record<
	| keyof HxFlexCellProps
	| keyof HxGridCellProps,
	HxDataAttrName
> = {
	// flex cell
	fGrow: 'data-hx-flex-cell-grow',
	fAlignSelf: 'data-hx-align-self',
	// grid cell
	gRow: 'data-hx-grid-cell-row',
	gRows: 'data-hx-grid-cell-rows',
	gCol: 'data-hx-grid-cell-col',
	gCols: 'data-hx-grid-cell-cols',
	gJustifySelf: 'data-hx-justify-self',
	gAlignSelf: 'data-hx-align-self'
};

export interface RectToGetGapsToEdge {
	top: number;
	bottom: number;
	left: number;
	right: number;
}

export interface GapsToEdge<R extends RectToGetGapsToEdge = RectToGetGapsToEdge> {
	top: number;
	bottom: number;
	left: number;
	right: number;
	rect: R;
}

const focusableCssFilter = [
	'a[href]:not([disabled])',
	'button:not([disabled])',
	'input:not([disabled]):not([type=hidden])',
	'textarea:not([disabled])',
	'select:not([disabled])',
	'[tabindex]:not([disabled]):not([tabindex="-1"])'
].join(', ');

/** Lowercase HTML tag names, as returned by `HTMLElement.tagName.toLowerCase()`. */
export type HTMLTagName = keyof HTMLElementTagNameMap;
/** Lowercase DOM event names, as returned by `Event.type`. */
export type HTMLEventName = keyof GlobalEventHandlersEventMap;
/**
 * Maps a lowercase tag name to the event types whose handlers are guarded
 * against repeated triggers, for example `{ button: ['click'] }`.
 */
export type AvoidedEventsMultiTrigger = Readonly<Partial<Record<HTMLTagName, ReadonlyArray<HTMLEventName>>>>;

export class DOMUtils {
	/**
	 * Tag/event pairs guarded against repeated triggers.
	 * See {@link setAvoidEventsMultipleTrigger}.
	 */
	private static AVOID_EVENTS_MULTIPLE_TRIGGER: AvoidedEventsMultiTrigger = {
		'button': ['click']
	};

	/**
	 * Replaces the tag/event pairs whose handlers are guarded against repeated
	 * triggers. The default configuration is `{ button: ['click'] }`.
	 *
	 * @param aemt lowercase tag names mapped to the guarded event types
	 */
	static setAvoidEventsMultipleTrigger(aemt: AvoidedEventsMultiTrigger): void {
		DOMUtils.AVOID_EVENTS_MULTIPLE_TRIGGER = aemt ?? {};
	}

	/**
	 * Returns the live tag/event guard configuration.
	 */
	static getAvoidEventsMultipleTrigger(): AvoidedEventsMultiTrigger {
		return DOMUtils.AVOID_EVENTS_MULTIPLE_TRIGGER;
	}

	/**
	 * Reports whether the event target belongs to a guarded tag/event pair and
	 * whether a guard written by an earlier event is still in place.
	 *
	 * Must be called synchronously inside the listener: `ev.currentTarget` is
	 * `null` once dispatch has finished.
	 *
	 * The tuple describes the guard, not a plain yes/no answer:
	 * - `[false]` — the tag/event pair is not configured; run the handler.
	 * - `[true, 'marked']` — configured, and a guard written by an earlier event
	 *   is still present; this repeated event must be ignored.
	 * - `[true, 'not-marked']` — configured, but `mark` was `false`, so nothing
	 *   was written. Use this for a read-only check. The built-in event wrapper
	 *   always marks, so it never observes this value.
	 * - `[true, attr]` — configured, and this call wrote the guard attribute
	 *   `attr`. The caller owns cleanup: remove it when the handler finishes, or
	 *   every later event of that type is ignored.
	 *
	 * Note that the first element only reports whether the pair is guarded by
	 * configuration; the handler must still run for the `attr` variant. Only
	 * `'marked'` means "ignore this event".
	 *
	 * @param ev the event being dispatched
	 * @param mark when `true` (default), write the guard attribute when it is
	 *             missing
	 */
	static testAvoidEventsMultipleTrigger(ev: Event, mark: boolean = true): [true, 'marked' | 'not-marked'] | [true, `data-hx-aemt-${string}`] | [false] {
		const target = ev.currentTarget as HTMLElement | null;
		if (target == null) {
			return [false];
		}
		const tagName = target.tagName.toLowerCase() as HTMLTagName;

		const type = ev.type.toLowerCase() as HTMLEventName;

		if (DOMUtils.AVOID_EVENTS_MULTIPLE_TRIGGER[tagName]?.includes(type) ?? false) {
			if (mark) {
				const attr = `data-hx-aemt-${type}` as `data-hx-aemt-${string}`;
				if (!target.hasAttribute(attr)) {
					target.setAttribute(attr, '');
					return [true, attr];
				} else {
					return [true, 'marked'];
				}
			} else {
				// read-only check: the wrapper always passes mark=true, so this
				// branch is only reachable for external callers
				return [true, 'not-marked'];
			}
		} else {
			return [false];
		}
	}

	/**
	 * wrap defined onXxx handlers to react event handlers
	 *
	 * @param props
	 * @param model null is allowed
	 * @param context
	 */
	static wrapToReactEvents<
		E extends HTMLElement,
		EA extends HTMLAttributes<E>,
		O extends keyof HtmlElementProps<E, EA> | HxDomDataAttrName,
		T extends object
	>(
		props: HxHtmlElementProps<E, EA, O, T>,
		model: HxObject<T> | undefined,
		context: HxContext
	): HtmlElementProps<E, EA> {
		return Object.keys(props).reduce((wrapped, key) => {
			// @ts-expect-error Dynamic property access on generic props type
			const value = props[key];
			if (value != null && typeof value === 'function'
				&& key.startsWith('on') && key.length > 2
				&& 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.includes(key[2])) {
				// Guard configured tag/event pairs against repeated triggers:
				// - the guard attribute is written synchronously before the handler
				//   runs, so a second event dispatched during the handler is dropped;
				// - a synchronous handler releases the guard as soon as it returns and
				//   keeps its original error semantics (a throw leaves the listener);
				// - a handler that returns a thenable keeps the guard until that
				//   promise settles, and only that promise is tracked: async work the
				//   handler starts elsewhere is not covered;
				// - a promise that never settles is reported after 10 seconds, unless
				//   the element carries the `data-hx-aemt-suppress-error-report`
				//   attribute. The guard itself is kept either way.
				// @ts-expect-error Dynamic property assignment on generic props type
				wrapped[key] = (ev: Event) => {
					const target = ev.currentTarget as HTMLElement | null;
					const [should, attr] = DOMUtils.testAvoidEventsMultipleTrigger(ev, true);
					if (should && ('marked' === attr || 'not-marked' === attr)) {
						// a guard written by an earlier event is still in place.
						// 'not-marked' cannot happen here because the wrapper always
						// passes mark=true; it is handled defensively in case this
						// path is ever turned into a read-only test.
						return;
					}

					if (attr == null) {
						value(ev, model, context);
					} else {
						try {
							const result = value(ev, model, context);
							if (result != null && typeof (result as PromiseLike<unknown>).then === 'function') {
								let handle: number | undefined;
								if (target != null && !target.hasAttribute('data-hx-aemt-suppress-error-report')) {
									handle = window.setTimeout(() => {
										handle = (void 0);
										HxConsole.error(`The AEMT guard[${attr}] still not be removed, check your event handler!`);
									}, 10000);
								}
								return (result as PromiseLike<unknown>).then(
									() => {
										if (handle != null) {
											window.clearTimeout(handle);
										}
										target?.removeAttribute(attr);
									},
									(e) => {
										if (handle != null) {
											window.clearTimeout(handle);
										}
										target?.removeAttribute(attr);
										throw e;
									}
								);
							} else {
								target?.removeAttribute(attr);
								return result;
							}
						} catch (e) {
							target?.removeAttribute(attr);
							throw e;
						}
					}
				};
			} else {
				// @ts-expect-error Dynamic property access on generic props type
				wrapped[key] = value;
			}
			return wrapped;
		}, {} as HtmlElementProps<E, EA>);
	}

	/**
	 * Check if an attribute name is valid and safe for use in DOM elements.
	 * Uses regex validation consistent with React's attribute name validation rules.
	 * Caches results for performance optimization.
	 *
	 * @param attributeName Name of the attribute to validate
	 * @returns True if attribute name is safe, false otherwise
	 */
	static isAttributeNameSafe(attributeName: string): boolean {
		if (HasOwnProperty.call(validatedAttributeNameCache, attributeName)) {
			return true;
		}
		if (HasOwnProperty.call(illegalAttributeNameCache, attributeName)) {
			return false;
		}
		if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) {
			validatedAttributeNameCache[attributeName] = true;
			return true;
		}
		illegalAttributeNameCache[attributeName] = true;
		return false;
	}

	/**
	 * pick properties from given props, will delete from given props.
	 */
	static pickCommonPositionProps<P extends object>(props: P): HxFlexCellProps & HxGridCellProps {
		return Object.keys(CommonPositionProps).reduce((acc, key) => {
			// @ts-expect-error ignore check
			let value = props[key];
			if (value == null || (typeof value === 'string' && value.length === 0)) {
				// @ts-expect-error ignore check
				value = props[CommonPositionProps[key]];
			}
			if (value != null) {
				// @ts-expect-error ignore check
				delete props[key];
				// @ts-expect-error ignore check
				delete props[CommonPositionProps[key]];
				// @ts-expect-error ignore check
				acc[key] = value;
			}
			return acc;
		}, {} as HxFlexCellProps & HxGridCellProps);
	}

	/**
	 * Filter and transform component props to safe DOM attributes.
	 * Converts logical layout props to corresponding data attributes and CSS styles.
	 * Removes invalid attribute names to prevent XSS and DOM injection issues.
	 *
	 * @param props Raw component props to process
	 * @returns Filtered props safe for direct application to DOM elements
	 */
	static safeToDom<P extends object>(props: P): P {
		return Object.keys(props).reduce((acc, key) => {
			if (DOMUtils.isAttributeNameSafe(key)) {
				// @ts-expect-error Dynamic property assignment on generic accumulator object
				acc[key] = props[key];
			}
			return acc;
		}, {} as P);
	}

	/**
	 * Process component props for direct DOM exposure.
	 * Combines event wrapping and attribute safety filtering in a single pass.
	 * Converts Hx component props to standard React HTML element props.
	 *
	 * @param props Raw Hx component props
	 * @param model Form model object for event handler context
	 * @param context Global Hx application context
	 * @param dataAttrs data-* attributes
	 * @returns Processed props ready to be spread onto a DOM element
	 */
	static exposePropsToDOM<
		E extends HTMLElement,
		EA extends HTMLAttributes<E>,
		O extends keyof HtmlElementProps<E, EA> | HxDomDataAttrName,
		T extends object
	>(
		props: HxHtmlElementProps<E, EA, O, T>,
		model: HxObject<T> | undefined,
		context: HxContext,
		dataAttrs?: { key: string, default?: HxProps, visible?: boolean, disabled?: boolean, readonly?: boolean }
	): HtmlElementProps<E, EA> {
		let rest;
		let dataAttrValues;
		if (dataAttrs != null && !StringUtils.isBlank(dataAttrs.key)) {
			dataAttrValues = HxDataAttributesUtils.compute({
				...props, visible: dataAttrs.visible, disabled: dataAttrs.disabled, readonly: dataAttrs.readonly
			}, model, context, dataAttrs.key, dataAttrs?.default);
			rest = HxDataAttributesUtils.trimOffKeys(props, dataAttrs.key);
		} else {
			dataAttrValues = HxDataAttributesUtils.compute(props, model, context, HxCommonDataPropToAttrValueComputerKey);
			rest = HxDataAttributesUtils.trimOffKeys(props, HxCommonDataPropToAttrValueComputerKey);
		}

		return {
			...dataAttrValues,
			...DOMUtils.safeToDom(DOMUtils.wrapToReactEvents(rest, model, context))
		};
	}

	/**
	 * Internal utility to dynamically inject props into child React elements.
	 * Applies a transform function to each child element's props.
	 * Only modifies custom React components, not native HTML elements.
	 *
	 * @param props Transform function that receives original props and returns need clone or not,
	 *              and modified (maybe) props for clone element, or given props if element is no need to clone
	 * @param children React children tree to process
	 * @returns New children tree with modified props
	 */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	static interposePropsToChildren(props: (originProps: any) => [boolean, any], children: ReactNode): ReactNode {
		let mapped = Children.map(children, (child) => {
			// Only inject props into custom React components (typeof type !== 'string'), not native DOM elements (e.g. 'div', 'span').
			// This covers function components, class components, forwardRef, memo, Provider, lazy, etc.
			if (isValidElement(child) && typeof child.type !== 'string') {
				const [should, mightBeModifiedProps] = props(child.props);
				if (should) {
					return cloneElement(child, mightBeModifiedProps);
				}
			}
			return child;
		});
		if (mapped == null) {
			return mapped;
		}
		mapped = mapped.filter((child) => child != null);
		switch (mapped.length) {
			case 0:
				return (void 0);
			case 1:
				return mapped[0];
			default:
				return mapped;
		}
	}

	/**
	 * Merge additional props into child React elements, with child props taking precedence.
	 * For each valid React element in the children tree, merges the interposition props
	 * while preserving any existing props with the same name on the child.
	 *
	 * @param interposition - Props to merge into child elements
	 * @param children - React children to process
	 * @returns New React children tree with merged props
	 *
	 * @example
	 * // Child props have higher priority
	 * const children = <Button className="primary" />;
	 * interposeToChildren({ className: "secondary", disabled: true }, children);
	 * // Result: <Button className="primary" disabled={true} />
	 */
	static interposeToChildren<P extends object>(interposition?: P, children?: ReactNode): ReactNode {
		if (interposition == null || children == null) {
			return children;
		}

		return DOMUtils.interposePropsToChildren((props) => {
			const originKeys = Object.keys(props ?? {}).reduce((acc, key) => {
				acc.set(key, true);
				return acc;
			}, new Map<string, true>());
			const should = Object.keys(interposition).some(key => !originKeys.has(key));
			if (should) {
				return [true, {
					...interposition,
					...props // Child props override interposition props
				}];
			} else {
				return [false, props];
			}
		}, children);
	}

// noinspection JSUnusedGlobalSymbols
	/**
	 * Force merge additional props into child React elements, with interposition props taking precedence.
	 * For each valid React element in the children tree, merges the interposition props
	 * and overrides any existing props with the same name on the child.
	 *
	 * @param interposition - Props to merge into child elements (overrides child props)
	 * @param children - React children to process
	 * @returns New React children tree with merged props
	 *
	 * @example
	 * // Interposition props have higher priority
	 * const children = <Button className="primary" />;
	 * forceInterposeToChildren({ className: "secondary", disabled: true }, children);
	 * // Result: <Button className="secondary" disabled={true} />
	 */
	static forceInterposeToChildren<P extends object>(interposition?: P, children?: ReactNode): ReactNode {
		if (interposition == null) {
			return children;
		}

		return DOMUtils.interposePropsToChildren((props) => {
			return [true, {
				...props,
				...interposition // Interposition props override child props
			}];
		}, children);
	}

	private static parseTimeValue = (value: string): number => {
		if (value == null) {
			return 0;
		} else if (value.endsWith('ms')) {
			return parseFloat(value);
		} else if (value.endsWith('s')) {
			return parseFloat(value) * 1000;
		} else {
			return 0;
		}
	};

	/**
	 * Calculate total transition and animation duration for a DOM element.
	 * Parses computed styles to get the maximum combined duration of all transitions and animations.
	 * Used to wait for animations/transitions to complete before performing DOM operations.
	 *
	 * @param el Target DOM element to inspect
	 * @returns Object containing transition/animation status and total duration in milliseconds
	 */
	static computeTransitionAndAnimation(el: HTMLElement) {
		const style = window.getComputedStyle(el);
		const hasTransition = style.transitionProperty !== 'none' && style.transitionDuration !== '0s';
		let transitionTime = 0;
		if (hasTransition) {
			const delays = style.transitionDelay.split(',').map(v => v.trim());
			const durations = style.transitionDuration.split(',').map(v => v.trim());
			transitionTime = durations.reduce((max, duration, index) => {
				return Math.max(max, DOMUtils.parseTimeValue(delays[index]) + DOMUtils.parseTimeValue(duration));
			}, 0);
		}

		let hasAnimation = style.animationName !== 'none' && style.animationDuration !== '0s';
		let animationTime = 0;
		if (hasAnimation) {
			const iterationCounts = style.animationIterationCount.split(',').map(v => v.trim());
			if (iterationCounts.every(c => c === 'infinite')) {
				hasAnimation = false;
			} else {
				const delays = style.animationDelay.split(',').map(v => v.trim());
				const durations = style.animationDuration.split(',').map(v => v.trim());
				animationTime = durations.reduce((max, duration, index) => {
					if (iterationCounts[index] === 'infinite') {
						// ignore the infinite animation
						return max;
					}
					const iterationCount = parseFloat(iterationCounts[index] ?? 1);
					return Math.max(max, DOMUtils.parseTimeValue(delays[index]) + iterationCount * DOMUtils.parseTimeValue(duration));
				}, 0);
			}
		}

		return {
			transition: hasTransition,
			transitionTime,
			animation: hasAnimation,
			animationTime,
			any: hasTransition || hasAnimation,
			time: Math.max(transitionTime, animationTime)
		};
	}

	/**
	 * Calculate available space between a rectangle and viewport boundaries.
	 * Computes how much space is available on each side of the rectangle within the viewport,
	 * minus the specified gap to maintain from the edge.
	 *
	 * @param rect Bounding rectangle of the element (from getBoundingClientRect)
	 * @param gapToEdge Minimum required gap between element edge and viewport edge
	 * @returns Available space on each side and the original rect
	 */
	static computeGapToViewportEdges<R extends RectToGetGapsToEdge>(rect: R, gapToEdge: number): GapsToEdge<R> {
		const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
		const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
		return {
			top: rect.top - gapToEdge,
			bottom: viewportHeight - rect.bottom - gapToEdge,
			left: rect.left - gapToEdge,
			right: viewportWidth - rect.right - gapToEdge,
			rect
		};
	}

	/**
	 * Check if element is partially or fully outside its container's bounds.
	 * Used to determine if an element needs to be scrolled into view.
	 *
	 * @param el Target element to check
	 * @param container Container element to test against
	 * @returns True if any part of the element is outside the container's viewport
	 */
	static intersectWithContainer(el: HTMLElement, container: HTMLElement): boolean {
		const parentRect = container.getBoundingClientRect();
		const elRect = el.getBoundingClientRect();
		return parentRect.top > elRect.top || parentRect.bottom < elRect.bottom || parentRect.left > elRect.left || parentRect.right < elRect.right;
	}

	/**
	 * make sure the scroll container is the parent of given dom node
	 */
	static scrollIntoViewIfNeed(dom: HTMLElement | null | undefined, scrollOptions?: boolean | ScrollIntoViewOptions): boolean {
		if (dom == null) {
			return false;
		}
		const container = dom.parentElement;
		if (container == null) {
			return false;
		}

		if (DOMUtils.intersectWithContainer(dom, container)) {
			// scroll into view only when part of given dom is not visible in scroll viewport
			dom.scrollIntoView(scrollOptions);
			return true;
		}
		return false;
	}

	/**
	 * Register global click/focus listeners to detect interactions outside a component
	 * Commonly used to close popups/dropdowns when user clicks or focuses outside
	 * @param handler Callback function to invoke on outside interaction
	 * @returns Cleanup function to remove the event listeners
	 */
	static handleFocusClickOfOthers(handler: (ev: Event) => void): (() => void) {
		document.addEventListener('focusin', handler, {passive: true});
		document.addEventListener('click', handler, {passive: true});
		return () => {
			// @ts-expect-error ignore the options property check
			document.removeEventListener('focusin', handler, {passive: true});
			// @ts-expect-error ignore the options property check
			document.removeEventListener('click', handler, {passive: true});
		};
	};

	/**
	 * body is included, document element is not included
	 * @param el
	 */
	static ancestorsOf(el: HTMLElement): Array<HTMLElement> {
		const ancestors: Array<HTMLElement> = [];
		let node = el.parentElement;
		while (node != null) {
			ancestors.push(node);
			node = node.parentElement;
			if (node == document.documentElement) {
				break;
			}
		}
		return ancestors;
	}

	/**
	 * Filter an array of elements to only those that are scrollable
	 * Checks overflow properties on both axes to determine scrollability
	 * @param elements Array of elements to filter
	 * @returns Array of elements with scrollable overflow
	 */
	static getScrollableElements(elements: Array<HTMLElement>): Array<HTMLElement> {
		return elements.filter(el => {
			const style = window.getComputedStyle(el);
			return [
				style.overflow, style.overflowX, style.overflowY
			].some(overflow => ['auto', 'scroll'].includes(overflow));
		});
	}

	/**
	 * Monitor scroll and resize events across all ancestor scroll containers of an element
	 * Automatically handles position updates and visibility checks for components like popups
	 * When element is scrolled or resized:
	 * 1. First calls moveHandler to update element position
	 * 2. Checks if element is more than 10% hidden by any scroll container or viewport
	 *
	 * @param el Target element to monitor
	 * @param moveHandler Callback to execute when position should be updated
	 * @param closeHandler Callback to execute when element should be closed due to obscuration
	 * @returns Cleanup function to remove all event listeners and observers
	 */
	static handleScrollResizeOfAncestors(
		el: HTMLElement | undefined | null,
		moveHandler: () => void,
		closeHandler: () => void
	): (() => void) {
		if (el == null) {
			return () => {
			};
		}

		let delayHandle: number | undefined = (void 0);
		const handler = (ev?: Event) => {
			const target = ev?.target;
			if (target != null && target !== window && target !== document && target !== document.documentElement) {
				// and not any ancestor of given element, ignore this event
				if (target != el && !(target as HTMLElement).contains(el)) {
					return;
				}
			}
			moveHandler();
			// Use requestAnimationFrame to batch scroll events and avoid layout thrashing
			// Cancels pending frames to ensure only the latest position update is processed
			if (delayHandle != null) {
				window.cancelAnimationFrame(delayHandle);
			}
			delayHandle = window.requestAnimationFrame(() => {
				// Calculate visibility threshold: allow maximum 10% of element to be hidden
				// before triggering close handler for better UX
				const elRect = el.getBoundingClientRect();
				const maxHiddenX = elRect.width * 0.1;
				const maxHiddenY = elRect.height * 0.1;
				// First check visibility against browser viewport (fast path for most cases)
				if (elRect.top <= -maxHiddenY
					|| elRect.left <= -maxHiddenX
					|| elRect.bottom >= (window.innerHeight || document.documentElement.clientHeight) + maxHiddenY
					|| elRect.right >= (window.innerWidth || document.documentElement.clientWidth) + maxHiddenX) {
					closeHandler();
				} else {
					// Then check visibility against each nested scrollable ancestor container
					// Breaks early on first obscuration to avoid unnecessary calculations
					const ancestors = DOMUtils.ancestorsOf(el);
					const scrollableAncestors = DOMUtils.getScrollableElements(ancestors);
					for (const scrollableAncestor of scrollableAncestors) {
						const ancestorRect = scrollableAncestor.getBoundingClientRect();
						if (ancestorRect.top - elRect.top >= maxHiddenY
							|| ancestorRect.left - elRect.left >= maxHiddenX
							|| elRect.bottom - ancestorRect.bottom >= maxHiddenY
							|| elRect.right - ancestorRect.right >= maxHiddenX) {
							closeHandler();
							break;
						}
					}
				}
			});
		};

		const ancestors = DOMUtils.ancestorsOf(el);
		const scrollableAncestors = DOMUtils.getScrollableElements(ancestors);
		scrollableAncestors.forEach(ancestor => {
			ancestor.addEventListener('scroll', handler, {passive: true});
		});
		document.addEventListener('scroll', handler, {passive: true});
		// TIP: resize is not only for resizing! reflow, relayout also trigger this.
		//  anyway, in practice, it can be cached and compared
		const resizedObservedNodes: Map<HTMLElement, { width: number, height: number }> = new Map();
		const resizeObserver = new ResizeObserver((entries) => {
			let should = false;
			for (const entry of entries) {
				const target = entry.target as HTMLElement;
				const {offsetWidth: width, offsetHeight: height} = target;
				const cached = resizedObservedNodes.get(target);
				if (width !== cached?.width || height !== cached?.height) {
					should = true;
					// save current size to cache
					resizedObservedNodes.set(target, {width, height});
				}
			}
			if (should) {
				handler(new Event('resize'));
			}
		});
		ancestors.forEach(ancestor => {
			resizedObservedNodes.set(ancestor, {width: ancestor.offsetWidth, height: ancestor.offsetHeight});
			resizeObserver.observe(ancestor);
		});
		window.addEventListener('resize', handler, {passive: true});

		return () => {
			scrollableAncestors.forEach(ancestor => {
				// @ts-expect-error ignore the options property check
				ancestor.removeEventListener('scroll', handler, {passive: true});
			});
			// @ts-expect-error ignore the options property check
			document.removeEventListener('scroll', handler, {passive: true});
			resizeObserver.disconnect();
			// @ts-expect-error ignore the options property check
			window.removeEventListener('resize', handler, {passive: true});
		};
	}

	/**
	 * Execute the given function when the transition or animation of the given element is done.
	 * - the transitionend or animationend event of the element itself wins, an event bubbled
	 *   from a descendant node is ignored,
	 * - listeners are attached immediately, the transition or animation time is measured in
	 *   the next animation frame, since it could be added after this call,
	 * - the given function is executed when the event fires, or after the measured time when the
	 *   event never fires, or after the given delay when no transition or animation is declared,
	 * - when the given element is null, the given function is executed after the given delay.
	 *
	 * @param el element which transition or animation attached
	 * @param onEnd callback function when transition or animation end
	 * @param delay fallback time in milliseconds, used when no transition or animation is declared
	 */
	static safeOnTransitionOrAnimationEnd = (
		el: HTMLElement | null | undefined, onEnd: () => void, delay: number = 310
	): void => {
		if (el != null) {
			let timeout: number | undefined = (void 0);
			const handle = (ev: TransitionEvent | AnimationEvent) => {
				if (ev.target != el) {
					return;
				}
				el?.removeEventListener('transitionend', handle);
				el?.removeEventListener('animationend', handle);
				if (timeout != null) {
					window.clearTimeout(timeout);
				}
				onEnd();
			};
			el.addEventListener('transitionend', handle);
			el.addEventListener('animationend', handle);
			window.requestAnimationFrame(() => {
				const {any, time} = DOMUtils.computeTransitionAndAnimation(el);
				timeout = window.setTimeout(() => window.requestAnimationFrame(() => {
					el?.removeEventListener('transitionend', handle);
					el?.removeEventListener('animationend', handle);
					onEnd();
				}), any ? time : delay);
			});
		} else {
			window.setTimeout(() => window.requestAnimationFrame(() => onEnd()), delay);
		}
	};

	/**
	 * Get the previous and next tab-able elements relative to the given element.
	 * Searches within the nearest portal-root, app-root, or document scope.
	 * Skips invisible elements (zero offsetWidth and offsetHeight).
	 *
	 * @param el - The reference element (must be in DOM).
	 * @param options - finding options
	 * @param options.loop - When true, wraps around from last to first (next) or first to last (previous).
	 * @param options.inner - When true, includes inner node of given el.
	 * @returns A tuple of [previous, next, atBoundary]:
	 *   - previous: previous focusable element, or undefined if none (or if el is not focusable, forced to first element).
	 *   - next: next focusable element, or undefined if none (or if el is not focusable, forced to first element).
	 *   - atBoundary: true if el has no visible focusable element before it, after it, or both.
	 *     Evaluated before wrap-around; may still be true even when loop found a predecessor/successor.
	 */
	static anteroposteriorTabNodes(
		el: HTMLElement, options: { loop: boolean; inner: boolean } = {loop: true, inner: false}
	): [HTMLElement | undefined, HTMLElement | undefined, boolean] {
		const {loop, inner} = options;

		const root = el.closest('div[data-hx-portal-root]')
			?? el.closest('div[data-hx-root]')
			?? document;

		const elements = Array.from(root.querySelectorAll(focusableCssFilter)) as Array<HTMLElement>;
		if (elements.length === 0) {
			return [(void 0), (void 0), false];
		}

		const elementIndex = elements.indexOf(el);
		if (elementIndex === -1) {
			// focus lost, previous and next are both force set to the first
			return [elements[0], elements[0], false];
		}
		if (elements.length === 1) {
			// only one
			return [(void 0), (void 0), true];
		}

		let atBoundary: boolean;

		let previous: HTMLElement | undefined = (void 0);
		// first round, search elements before given element
		for (let index = elementIndex - 1; index >= 0; index--) {
			const target = elements[index] as HTMLElement;
			if (target !== el && (target.offsetWidth > 0 || target.offsetHeight > 0)) {
				previous = target;
				break;
			}
		}
		atBoundary = previous == null;
		// second round only when loop is true
		// search elements from end to next of given element
		if (previous == null && loop) {
			for (let index = elements.length - 1; index > elementIndex; --index) {
				const target = elements[index] as HTMLElement;
				if (target !== el && (target.offsetWidth > 0 || target.offsetHeight > 0)) {
					previous = target;
					break;
				}
			}
		}

		let next: HTMLElement | undefined = (void 0);
		// first round, search elements after given element
		for (let index = elementIndex + 1, count = elements.length; index < count; index++) {
			const target = elements[index] as HTMLElement;
			if (!inner && el.contains(target)) {
				continue;
			}
			if (target !== el && (target.offsetWidth > 0 || target.offsetHeight > 0)) {
				next = target;
				break;
			}
		}
		atBoundary = atBoundary || next == null;
		// second round only when loop is true
		// search elements from first to previous of given element
		if (next == null && loop) {
			for (let index = 0, count = elementIndex; index < count; index++) {
				const target = elements[index] as HTMLElement;
				if (target !== el && (target.offsetWidth > 0 || target.offsetHeight > 0)) {
					next = target;
					break;
				}
			}
		}

		return [previous, next, atBoundary];
	}

	/**
	 * only tab-able elements
	 */
	static findFirstFocusableElement(el?: HTMLElement | null): HTMLElement | undefined {
		if (el == null) {
			return (void 0);
		}

		const elements = Array.from(el.querySelectorAll<HTMLElement>(focusableCssFilter));
		if (elements.length === 0) {
			return (void 0);
		} else {
			for (const element of elements) {
				if (element.offsetWidth > 0 || element.offsetHeight > 0) {
					return element;
				}
			}
			return (void 0);
		}
	}

	/**
	 * only tab-able elements
	 */
	static findLastFocusableElement(el?: HTMLElement | null): HTMLElement | undefined {
		if (el == null) {
			return (void 0);
		}

		const elements = Array.from(el.querySelectorAll<HTMLElement>(focusableCssFilter));
		if (elements.length === 0) {
			return (void 0);
		} else {
			for (const element of elements.reverse()) {
				if (element.offsetWidth > 0 || element.offsetHeight > 0) {
					return element;
				}
			}
			return (void 0);
		}
	}

	/**
	 * only tab-able elements.
	 * and there is a special case, which is for given element with negative tabindex,
	 * if it is not any of input/textarea/button/select/a, will do find inside.
	 */
	static focusElement(el?: HTMLElement | null): boolean {
		if (el == null) {
			return false;
		}

		if (el.hasAttribute('tabindex') && el.tabIndex < 0) {
			if (['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT', 'A'].includes(el.tagName)) {
				// some div has tabindex as -1 to make sure it can grab focus but skipped as tab key target
				return false;
			}
		}

		if (el.hasAttribute('disabled')) {
			return false;
		}

		switch (el.tagName) {
			case 'INPUT':
			case 'TEXTAREA':
			case 'BUTTON':
			case 'SELECT': {
				el.focus();
				return true;
			}
			case 'A': {
				if (!el.hasAttribute('href')) {
					return false;
				} else {
					el.focus();
					return true;
				}
			}
			default: {
				// the element itself may be tabbable, e.g. span[role=checkbox][tabindex="0"]
				if (el.hasAttribute('tabindex') && el.tabIndex >= 0) {
					el.focus();
					return true;
				}
				const first = DOMUtils.findFirstFocusableElement(el);
				if (first != null) {
					first.focus();
					return true;
				} else {
					return false;
				}
			}
		}
	}

	static restoreScroll(el?: HTMLElement | null) {
		if (el == null) {
			return;
		}
		el.scrollTop = 0;
		el.scrollLeft = 0;
		el.querySelectorAll('div, textarea, section, article, main, aside, nav, header, footer, ul, ol, pre').forEach((child) => {
			const node = child as HTMLElement;
			node.scrollTop = 0;
			node.scrollLeft = 0;
		});
	}

	// noinspection JSUnusedLocalSymbols
	private constructor() {
	}
}
