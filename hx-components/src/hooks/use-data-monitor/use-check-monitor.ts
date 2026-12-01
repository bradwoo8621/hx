import {ERO, type ValueChangedEvent} from '@hx/data';
import {useEffect, useRef} from 'react';
import {type HxWCCCheckInvokeCallbackFunc, useHxContext} from '../../contexts';
import {
	HxAnyCheckScope,
	type HxCheckResultWithLevel,
	type HxCheckScope,
	type HxDataPath,
	HxManualCheckField
} from '../../types';
import {HxConsole} from '../../utils';
import {computeMonitorPaths} from './monitor-compute';
import type {DataCheckState, UseCheckMonitorOptions, UseCheckMonitorResult} from './types';

interface ManualCheckCallbackRef {
	error?: HxCheckResultWithLevel;
	callback?: HxWCCCheckInvokeCallbackFunc;
}

export const useCheckMonitor =
	<T extends object>(options: UseCheckMonitorOptions<T>): UseCheckMonitorResult => {
		const {$model, $check, $supplyOn, elementRef} = options;

		const context = useHxContext();
		const stateRef = useRef<DataCheckState>({});
		const manualCheckCallbackRef = useRef<ManualCheckCallbackRef>({});

		useEffect(() => {
			if (manualCheckCallbackRef.current.error != null) {
				const {error, callback} = manualCheckCallbackRef.current;
				delete manualCheckCallbackRef.current.error;
				delete manualCheckCallbackRef.current.callback;
				callback?.({error, context, elRef: elementRef});
			}
			// eslint-disable-next-line react-hooks/refs,react-hooks/exhaustive-deps
		}, [manualCheckCallbackRef.current.error]);
		useEffect(() => {
			if ($check == null) {
				return;
			}

			const handleFunc = $check.handle;
			if (handleFunc == null) {
				HxConsole.error('Handler function not provided on $check.', $check);
				return;
			}

			const doCheck = (event: ValueChangedEvent, callback?: HxWCCCheckInvokeCallbackFunc): HxCheckResultWithLevel | undefined => {
				const originState = stateRef.current.error == null
					? {}
					: {error: {...stateRef.current.error}};
				const error = handleFunc(event, $model, context);
				if (error == null) {
					delete stateRef.current.error;
				} else if (typeof error === 'string') {
					stateRef.current.error = {level: 'error', message: error};
				} else {
					stateRef.current.error = error;
				}

				if (originState.error?.level != stateRef.current.error?.level
					|| originState.error?.message !== stateRef.current.error?.message) {
					// not same as origin
					if (callback != null) {
						if (stateRef.current.error != null) {
							// error checked out, pend callback invoking to wait for element ref setup
							if (manualCheckCallbackRef.current.error != null
								&& manualCheckCallbackRef.current.callback != null) {
								manualCheckCallbackRef.current.callback({
									error: manualCheckCallbackRef.current.error, context, elRef: elementRef
								});
							}
							manualCheckCallbackRef.current = {error: stateRef.current.error, callback};
						} else {
							// no error checked out
							callback();
						}
					}
					context.forceUpdate();
				} else if (stateRef.current.error != null) {
					// in case error checked out, but no needs to repaint, invoke callback directly
					callback?.({error: stateRef.current.error, context, elRef: elementRef});
				} else {
					// no error checked out
					callback?.();
				}
				return stateRef.current.error;
			};

			const normalizeToArray = <T extends string>(sth?: T | Array<T> | null): Array<T> => {
				sth = (sth == null || sth.length === 0)
					? []
					: (typeof sth === 'string' ? (sth.length === 0 ? [] : [sth]) : sth);
				// remove null/empty and deduplication
				sth = [...new Set(sth.filter(x => x != null && x.length !== 0))];
				return sth;
			};
			const computeOn = (on?: HxDataPath | Array<HxDataPath> | null): Array<HxDataPath> => {
				return normalizeToArray(on);
			};
			let on = computeOn($check.on);
			if (on.length === 0) {
				on = computeOn($supplyOn);
			}
			let monitorPaths: Array<string> = [];
			if (on.length === 0) {
				HxConsole.warn('Monitor path not provided on $check, and $supplyOn also not provided.', $check);
			} else {
				monitorPaths = [...new Set(computeMonitorPaths(on, $model, $check))];
				// checks on value changed
				monitorPaths.forEach(path => ERO.on($model, path, doCheck));
			}

			// compute the static handler, for manually check invoke
			const computeCheckScopes = (scopes?: HxCheckScope | Array<HxCheckScope> | null): Array<HxCheckScope> => {
				return normalizeToArray(scopes);
			};
			const scopes = computeCheckScopes($check.scopes);
			const manualHandleFunc = (callback: HxWCCCheckInvokeCallbackFunc) => {
				doCheck(ERO.changeEventOf($model, HxManualCheckField, (void 0), (void 0)), callback);
			};
			let registeredScopes: [HxCheckScope, ...Array<HxCheckScope>];
			if (scopes.length === 0 || scopes.includes(HxAnyCheckScope)) {
				registeredScopes = [HxAnyCheckScope];
			} else {
				registeredScopes = scopes as [HxCheckScope, ...Array<HxCheckScope>];
			}
			context.checks?.register(manualHandleFunc, registeredScopes);

			return () => {
				if (monitorPaths.length !== 0) {
					monitorPaths.forEach(path => ERO.off($model, path, doCheck));
				}
				context.checks?.unregister(manualHandleFunc, registeredScopes);
			};
		}, [$model, $check, $supplyOn, elementRef, context]);

		// eslint-disable-next-line react-hooks/refs
		return {error: stateRef.current.error};
	};
