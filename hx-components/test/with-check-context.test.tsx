import {reactive, type ValueChangedEvent} from '@hx/data';
import {act, waitFor} from '@testing-library/react';
import {type ReactNode, useEffect} from 'react';
import {afterEach, describe, expect, it, type Mock, vi} from 'vitest';
import {
	configHxWithCheckContext,
	HxAnyCheckScope,
	type HxWCCCheckInvokeFunc,
	type HxWCChecksInvokeCallbackFunc,
	type HxWCChecksInvokeOptions,
	type HxCheckResult,
	type HxCheckScope,
	type HxContext,
	HxWithCheckInput,
	HxManualCheckField,
	useHxContext
} from '../src';
import {HxWithCheckContextDefaults} from '../src/contexts/with-check/defaults';
import {queryByDataAttr, renderWithProvider} from './test-utils';

interface DispatchSetup {
	container: HTMLElement;
	rerender: (children: ReactNode) => void;
	unmount: () => void;
	/** the component context handed over by the probe */
	context: () => HxContext;
	/**
	 * dispatches through the context of the rendered provider and returns the callback.
	 * the rules run synchronously, a dispatch that found errors calls back in the next animation frame
	 */
	dispatch: (scopes?: HxCheckScope | Array<HxCheckScope>) => Mock<HxWCChecksInvokeCallbackFunc>;
	/** same as {@link DispatchSetup.dispatch}, with the full dispatch options */
	dispatchWith: (options?: HxWCChecksInvokeOptions) => Mock<HxWCChecksInvokeCallbackFunc>;
}

/** hands the component context of the provider to the test, once after every render */
const ContextProbe = (props: { onContext: (context: HxContext) => void }) => {
	const {onContext} = props;
	const context = useHxContext();
	useEffect(() => {
		onContext(context);
	}, [context, onContext]);
	return (void 0);
};

/** renders children under the provider, together with the probe that exposes the context */
const renderDispatchable = (children: ReactNode): DispatchSetup => {
	const captured: Array<HxContext> = [];
	const onContext = (context: HxContext) => {
		captured.push(context);
	};
	const withProbe = (next: ReactNode) => <>
		<ContextProbe onContext={onContext}/>
		{next}
	</>;
	const result = renderWithProvider(withProbe(children));
	return {
		container: result.container,
		rerender: next => {
			result.rerender(withProbe(next));
		},
		unmount: () => {
			result.unmount();
		},
		context: () => captured[0],
		dispatch: scopes => {
			const callback = vi.fn<HxWCChecksInvokeCallbackFunc>();
			act(() => {
				captured[0].checks.check(callback, {scopes});
			});
			return callback;
		},
		dispatchWith: options => {
			const callback = vi.fn<HxWCChecksInvokeCallbackFunc>();
			act(() => {
				captured[0].checks.check(callback, options);
			});
			return callback;
		}
	};
};

/** waits until the callback of a dispatch that found errors has run */
const awaitErrored = async (callback: Mock<HxWCChecksInvokeCallbackFunc>): Promise<void> => {
	await waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
};

describe('with-check manual dispatch', () => {
	it('runs the rule, renders its message and calls back with the error', async () => {
		const model = reactive({name: ''});
		const handle = vi.fn(() => 'Required');
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" alwaysKeepMessageDOM
		                                                   $check={{handle}}/>);

		const callback = setup.dispatch();
		expect(handle).toHaveBeenCalledTimes(1);
		await awaitErrored(callback);
		expect(callback.mock.calls[0][0].hasError).toBe(true);
		const message = queryByDataAttr(setup.container, 'data-hx-label-check-msg');
		expect(message?.textContent).toBe('Required');
		const errors = callback.mock.calls[0][0].errors ?? [];
		expect(errors).toHaveLength(1);
		expect(errors[0].error).toEqual({level: 'error', message: 'Required'});
		expect(errors[0].el).toBe(message);
	});

	it('reports the rendered message element of an error that first appears in the dispatch', async () => {
		const model = reactive({name: ''});
		const handle = vi.fn(() => 'Required');
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" $check={{handle}}/>);
		expect(queryByDataAttr(setup.container, 'data-hx-label-check-msg')).toBeNull();

		const callback = setup.dispatch();
		await awaitErrored(callback);
		const message = queryByDataAttr(setup.container, 'data-hx-label-check-msg');
		expect(message?.textContent).toBe('Required');
		expect(callback.mock.calls[0][0].errors?.[0].el).toBe(message);
	});

	it('calls back with false and clears the message once the rule passes', async () => {
		const model = reactive({name: ''});
		let failing = true;
		const handle = vi.fn(() => failing ? 'Required' : (void 0));
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" alwaysKeepMessageDOM
		                                                   $check={{handle}}/>);
		setup.dispatch();
		expect(queryByDataAttr(setup.container, 'data-hx-label-check-msg')?.textContent).toBe('Required');

		failing = false;
		const callback = setup.dispatch();
		await waitFor(() => expect(callback.mock.calls).toEqual([[{hasError: false}]]));
		expect(queryByDataAttr(setup.container, 'data-hx-label-check-msg')?.textContent).toBe('');
	});

	it('hands the rule a change event of the manual field', () => {
		const model = reactive({name: ''});
		const paths: Array<string> = [];
		const handle = vi.fn((event: ValueChangedEvent) => {
			paths.push(`${event.pathToParent}|${event.pathToRoot}`);
			return (void 0);
		});
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" $check={{handle}}/>);

		setup.dispatch();
		expect(paths).toEqual([`${HxManualCheckField}|${HxManualCheckField}`]);
	});

	it('stops running the rule after the component unmounts', async () => {
		const model = reactive({name: ''});
		const handle = vi.fn(() => 'Required');
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" $check={{handle}}/>);
		setup.unmount();
		handle.mockClear();

		const callback = setup.dispatch();
		await waitFor(() => expect(callback.mock.calls).toEqual([[{hasError: false}]]));
		expect(handle).not.toHaveBeenCalled();
	});

	it('keeps one handler when the parent re-renders with a new inline $check', async () => {
		const model = reactive({name: ''});
		const handle = vi.fn(() => 'Required');
		const Host = () => <HxWithCheckInput $model={model} $field="name" $check={{handle}}/>;
		const setup = renderDispatchable(<Host/>);
		setup.rerender(<Host/>);
		setup.rerender(<Host/>);
		setup.rerender(<Host/>);
		handle.mockClear();

		const callback = setup.dispatch();
		expect(handle).toHaveBeenCalledTimes(1);
		await awaitErrored(callback);
		expect(callback.mock.calls[0][0].errors).toHaveLength(1);
	});

	it('runs a scoped rule only when the dispatch names its scope or no scope', async () => {
		const model = reactive({name: ''});
		const save = vi.fn(() => 'Save');
		const always = vi.fn(() => 'Always');
		const setup = renderDispatchable(<>
			<HxWithCheckInput $model={model} $field="name" $check={{scopes: ['save'], handle: save}}/>
			<HxWithCheckInput $model={model} $field="name" $check={{handle: always}}/>
		</>);

		setup.dispatch('other');
		expect(save).not.toHaveBeenCalled();
		expect(always).toHaveBeenCalledTimes(1);

		const callback = setup.dispatch('save');
		expect(save).toHaveBeenCalledTimes(1);
		expect(always).toHaveBeenCalledTimes(2);
		await awaitErrored(callback);
		expect(callback.mock.calls[0][0].hasError).toBe(true);

		setup.dispatch();
		expect(save).toHaveBeenCalledTimes(2);
		expect(always).toHaveBeenCalledTimes(3);
	});

	it('runs a rule whose scopes contain AnyCheckScope on every dispatch', () => {
		const model = reactive({name: ''});
		const handle = vi.fn(() => 'Any');
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name"
		                                                   $check={{scopes: ['other', HxAnyCheckScope], handle}}/>);

		setup.dispatch('other');
		setup.dispatch('save');
		setup.dispatch(['nothing', 'else']);
		expect(handle).toHaveBeenCalledTimes(3);
	});

	it('runs every rule when the dispatch array contains AnyCheckScope', async () => {
		const model = reactive({name: ''});
		const save = vi.fn(() => 'Save');
		const load = vi.fn(() => 'Load');
		const setup = renderDispatchable(<>
			<HxWithCheckInput $model={model} $field="name" $check={{scopes: ['save'], handle: save}}/>
			<HxWithCheckInput $model={model} $field="name" $check={{scopes: ['load'], handle: load}}/>
		</>);

		const callback = setup.dispatch(['nothing', HxAnyCheckScope]);
		expect(save).toHaveBeenCalledTimes(1);
		expect(load).toHaveBeenCalledTimes(1);
		await awaitErrored(callback);
		expect(callback.mock.calls[0][0].hasError).toBe(true);
	});
});

/**
 * happy-dom computes no layout: every rect is empty and every offset is 0, so both the autofocus
 * measurement and the focusable-element filter would treat every element as not rendered.
 * Replace those members for the duration of a test and restore them afterwards.
 */
const stubLayout = () => {
	const originals = new Map<string, PropertyDescriptor | undefined>();
	const override = (name: string, descriptor: PropertyDescriptor) => {
		originals.set(name, Object.getOwnPropertyDescriptor(HTMLElement.prototype, name));
		Object.defineProperty(HTMLElement.prototype, name, {configurable: true, ...descriptor});
	};
	override('offsetWidth', {get: () => 100});
	override('offsetHeight', {get: () => 20});
	override('getBoundingClientRect', {
		value: () => ({x: 0, y: 0, width: 100, height: 20, top: 0, right: 100, bottom: 20, left: 0})
	});
	return () => {
		for (const [name, descriptor] of originals) {
			if (descriptor != null) {
				Object.defineProperty(HTMLElement.prototype, name, descriptor);
			} else {
				delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name];
			}
		}
	};
};

describe('with-check dispatch options', () => {
	it('moves focus to the failed control', async () => {
		const restore = stubLayout();
		try {
			const model = reactive({name: ''});
			const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name"
			                                                   $check={{handle: () => 'Required'}}/>);
			const input = queryByDataAttr(setup.container, 'data-hx-input')!;

			const callback = setup.dispatch();
			await awaitErrored(callback);
			await waitFor(() => expect(document.activeElement).toBe(input));
		} finally {
			restore();
		}
	});

	it('leaves focus alone when autofocus is disabled', async () => {
		const model = reactive({name: ''});
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name"
		                                                   $check={{handle: () => 'Required'}}/>);
		const input = queryByDataAttr(setup.container, 'data-hx-input')!;

		const callback = setup.dispatchWith({autofocus: false});
		await awaitErrored(callback);
		expect(document.activeElement).not.toBe(input);
	});

	it('leaves focus alone when only warn level errors are ignored', async () => {
		const model = reactive({name: ''});
		const handle = (): HxCheckResult => ({level: 'warn', message: 'Weak'});
		const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" $check={{handle}}/>);
		const input = queryByDataAttr(setup.container, 'data-hx-input')!;

		// the warn error is still reported, only the focus is skipped
		const callback = setup.dispatchWith({ignoreWarn: true});
		await awaitErrored(callback);
		expect(callback.mock.calls[0][0].hasError).toBe(true);
		expect(document.activeElement).not.toBe(input);
	});

	it('fails closed when a rule throws', async () => {
		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {
		});
		try {
			const model = reactive({name: ''});
			const setup = renderDispatchable(<HxWithCheckInput $model={model} $field="name" $check={{
				handle: () => {
					throw new Error('rule failed');
				}
			}}/>);

			const callback = setup.dispatch();
			await waitFor(() => expect(callback).toHaveBeenCalledTimes(1));
			expect(callback.mock.calls[0][0]).toEqual({hasError: true, errors: []});
			// the rule failure is reported, not thrown at the caller
			expect(errorSpy).toHaveBeenCalled();
		} finally {
			errorSpy.mockRestore();
		}
	});

	it('fails closed when a rule does not report in time', async () => {
		const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {
		});
		try {
			const setup = renderDispatchable(<span/>);
			const never = vi.fn<HxWCCCheckInvokeFunc>();
			setup.context().checks.register(never, [HxAnyCheckScope]);

			const callback = setup.dispatch();
			expect(never).toHaveBeenCalledTimes(1);
			await waitFor(() => expect(callback).toHaveBeenCalledTimes(1), {timeout: 3000});
			expect(callback.mock.calls[0][0]).toEqual({hasError: true, errors: []});
			expect(errorSpy).toHaveBeenCalled();
		} finally {
			errorSpy.mockRestore();
		}
	});
});

describe('HxWithCheckContextDefaults', () => {
	const origin = {...HxWithCheckContextDefaults};
	afterEach(() => {
		Object.assign(HxWithCheckContextDefaults, origin);
	});

	it('clamps the invoke timeout to at least 100ms', () => {
		configHxWithCheckContext({invokeTimeout: 10});
		expect(HxWithCheckContextDefaults.invokeTimeout).toBe(100);
	});

	it('applies the configured defaults', () => {
		configHxWithCheckContext({autoFocusFirst: false, ignoreWarn: true, invokeTimeout: 500});
		expect(HxWithCheckContextDefaults.autoFocusFirst).toBe(false);
		expect(HxWithCheckContextDefaults.ignoreWarn).toBe(true);
		expect(HxWithCheckContextDefaults.invokeTimeout).toBe(500);
	});
});
