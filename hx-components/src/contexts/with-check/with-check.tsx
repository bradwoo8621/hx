// @ts-expect-error import React
import React, {type ReactNode, useContext, useState} from 'react';
import {HxAnyCheckScope, type HxCheckScope, type WithRequired} from '../../types';
import {AbstractHxReactContext, createHxReactContext, type HxReactContext} from '../../utils';
import {HxWithCheckContextDefaults} from './defaults';
import type {HxWCChecksInvokeCallbackFunc, HxWCChecksInvokeOptions, HxWCCCheckInvokeFunc, HxWCCCheckInvokeResult} from './types';
import {autofocus} from './utils';

/**
 * Check registry of a provider and the manual dispatch that runs it.
 * `useCheckMonitor` registers the rule of a component while the component is mounted.
 */
export interface HxWithCheckContext extends HxReactContext {
	/**
	 * Run the registered rules and report the outcome to the callback. Every rule that
	 * runs updates its message, and a rule that passes clears the message it showed.
	 * @param callback - Called right away with `false` when no rule returned a message.
	 * Otherwise, called in the next animation frame with `true` and the errors, so that
	 * the messages are already rendered
	 * @param options - Check options
	 * @param options.scopes - Check scopes to run. Without it, or with `AnyCheckScope`, every rule
	 * runs. Otherwise, a rule runs when it has no `scopes`, or when its `scopes` contains
	 * `AnyCheckScope` or one of the given scopes
	 */
	check(callback: HxWCChecksInvokeCallbackFunc, options?: HxWCChecksInvokeOptions): void;
	/**
	 * Add a rule so that `check` can run it
	 * @param invoke - Runs the rule and reports its result to the given callback
	 * @param scopes - Check scopes the rule belongs to. A tuple that contains
	 * `AnyCheckScope` makes the rule run on every dispatch
	 */
	register(invoke: HxWCCCheckInvokeFunc, scopes: [HxCheckScope, ...Array<HxCheckScope>]): void;
	/**
	 * Remove a rule that `register` added
	 * @param invoke - The rule to remove
	 * @param scopes - The scopes the rule was registered with
	 */
	unregister(invoke: HxWCCCheckInvokeFunc, scopes: [HxCheckScope, ...Array<HxCheckScope>]): void;
}

/**
 * React Context for the check registry, without a default value
 */
const Context = createHxReactContext<HxWithCheckContext>('HxWithCheckContext');

/**
 * Concrete implementation of HxWithCheckContext
 * Keeps the rules by scope, each bucket in registration order
 */
class HxWithCheckContextImpl extends AbstractHxReactContext implements HxWithCheckContext {
	/** rules by scope, each bucket in registration order */
	private readonly checks = new Map<HxCheckScope, Map<HxWCCCheckInvokeFunc, true>>();

	/** the bucket of the scope, undefined when no rule was registered under it */
	private getInvokeFuncMap(scope: HxCheckScope): Map<HxWCCCheckInvokeFunc, true> | undefined {
		return this.checks.get(scope);
	}

	/** the bucket of the scope, created when it does not exist yet */
	private getOrCreateInvokeFuncMap(scope: HxCheckScope): Map<HxWCCCheckInvokeFunc, true> {
		let map = this.getInvokeFuncMap(scope);
		if (map == null) {
			map = new Map();
			this.checks.set(scope, map);
		}
		return map;
	}

	/** @inheritdoc */
	check(callback: HxWCChecksInvokeCallbackFunc, options?: HxWCChecksInvokeOptions): void {
		let scopes = options?.scopes;
		if (scopes == null || scopes.length === 0) {
			// not specified, invoke all
			scopes = [HxAnyCheckScope];
		} else if (scopes === HxAnyCheckScope) {
			// any, invoke all
			scopes = [HxAnyCheckScope];
		} else if (typeof scopes === 'string') {
			// specified scope, and not any. invoke this given scope's
			scopes = [scopes];
		} else if (scopes.includes(HxAnyCheckScope)) {
			// includes any scope, invoke all
			scopes = [HxAnyCheckScope];
		}
		scopes = [...new Set(scopes)];

		const invokes = scopes[0] === HxAnyCheckScope
			// invokes all
			? [...new Set(
				Array.from(this.checks.values()).map(map => Array.from(map.keys())).flat()
			)]
			// invokes any scope and specified scopes
			: [...new Set([
				...Array.from(this.getInvokeFuncMap(HxAnyCheckScope)?.keys() ?? []),
				...scopes.map(scope => Array.from(this.getInvokeFuncMap(scope)?.keys() ?? [])).flat()
			])];

		let hasError = false;
		const errors: Array<WithRequired<HxWCCCheckInvokeResult, 'error'>> = [];
		const invokeCallback = (result?: HxWCCCheckInvokeResult) => {
			if (result?.error?.message != null) {
				hasError = true;
				errors.push({...result});
			}
		};
		for (const invoke of invokes) {
			invoke(invokeCallback);
		}

		if (hasError) {
			// the element ref from callback function might not be set yet,
			// maybe the dom node is installed in next react render phase after error checked out.
			// so waiting for next frame if there is any ref caught and ref.current remains lacked.
			const shouldWait = errors.some(({elRef}) => {
				return elRef != null && elRef.current == null;
			});
			const doCallbackError = () => {
				const ignoreWarn = options?.ignoreWarn ?? HxWithCheckContextDefaults.ignoreWarn;
				const computedErrors = errors.map(({error, context, elRef}) => {
					const el = elRef?.current ?? (void 0);
					return {error, context, el};
				});
				if (options?.autofocus ?? HxWithCheckContextDefaults.autoFocusFirst) {
					// focus the first error, and scroll to viewport
					autofocus(computedErrors, {ignoreWarn});
				}
				callback({hasError: true, errors: computedErrors});
			};
			if (shouldWait) {
				window.requestAnimationFrame(() => doCallbackError());
			} else {
				doCallbackError();
			}
		} else {
			callback({hasError: false});
		}
	}

	/** @inheritdoc */
	register(invoke: HxWCCCheckInvokeFunc, scopes: [HxCheckScope, ...Array<HxCheckScope>]): void {
		if (scopes.includes(HxAnyCheckScope)) {
			const map = this.getOrCreateInvokeFuncMap(HxAnyCheckScope);
			map.set(invoke, true);
		} else {
			for (const scope of new Set(scopes)) {
				const map = this.getOrCreateInvokeFuncMap(scope);
				map.set(invoke, true);
			}
		}
	}

	/** @inheritdoc */
	unregister(invoke: HxWCCCheckInvokeFunc, scopes: [HxCheckScope, ...Array<HxCheckScope>]): void {
		if (scopes.includes(HxAnyCheckScope)) {
			const map = this.getOrCreateInvokeFuncMap(HxAnyCheckScope);
			map.delete(invoke);
		} else {
			for (const scope of new Set(scopes)) {
				const map = this.getOrCreateInvokeFuncMap(scope);
				map.delete(invoke);
			}
		}
	}
}

/**
 * Provider component for HxWithCheckContext
 * HxContextProvider mounts it, so a subtree shares one check registry
 * @param props.children - Child components to wrap
 */
export const HxWithCheckProvider = (props: { children: ReactNode }) => {
	const {children} = props;

	const [withCheckContext] = useState<HxWithCheckContext>(() => new HxWithCheckContextImpl());

	return <Context.Provider value={withCheckContext}>
		{children}
	</Context.Provider>;
};

/**
 * React hook to access the check registry
 * @returns HxWithCheckContext instance for dispatching checks, undefined when no provider is above
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useHxWithCheck = () => useContext(Context);
