import type {RefObject} from 'react';
import type {HxCheckResultWithLevel, HxCheckScope} from '../../types';
import type {HxReactContext} from '../../utils';
import type {HxContext} from '../context';

export interface HxWCChecksError {
	/** context of component where check error raised */
	error: HxCheckResultWithLevel;
	/** error checked out */
	context: HxContext;
	/**
	 * The element is
	 * - who raise the error,
	 * - or maybe only reached after react repaint mechanism,
	 * - or maybe not interact with the dom node,
	 * Therefore, it may not be possible to reach here in callback.
	 *
	 * e.g. when HxCheckMessage.alwaysKeepMessageDOM is false, the el is null, it is attached to dom node after repaint.
	 *
	 * So this is an assistant, not reliably reached.
	 */
	el?: HTMLElement;
}

/**
 * errors when has error, el is not reliably reached
 *
 * @see HxWCCCheckInvokeCallbackFunc
 */
export type HxWCChecksErrors = Array<HxWCChecksError>;

export type HxWCChecksInvokeCallbackOptions = {
	/** has error or not */
	hasError: boolean;
	/** errors */
	errors?: HxWCChecksErrors;
}

/**
 * function to tell the caller result of check
 */
export type HxWCChecksInvokeCallbackFunc = (options: HxWCChecksInvokeCallbackOptions) => void;

export interface HxWCChecksInvokeOptions {
	scopes?: HxCheckScope | Array<HxCheckScope>;
	/** autofocus first check failed component or not */
	autofocus?: boolean;
	/** ignore warn when autofocus check failed component */
	ignoreWarn?: boolean;
}

// ========= component check invoke function

export interface HxWCCCheckInvokeResult {
	/** context of component where check error raised */
	context: HxContext;
	/** error checked out */
	error: HxCheckResultWithLevel;
	/**
	 * The element is
	 * - who raise the error,
	 * - or maybe only reached after react repaint mechanism,
	 * - or maybe not interact with the dom node,
	 * Therefore, it may not be possible to reach here in callback.
	 *
	 * e.g. when HxCheckMessage.alwaysKeepMessageDOM is false, the el is null, it is attached to dom node after repaint.
	 *
	 * So this is an assistant, not reliably reached.
	 */
	elRef?: RefObject<HTMLElement>;
}

/**
 * function to tell the context result of check
 */
export type HxWCCCheckInvokeCallbackFunc = (result?: HxWCCCheckInvokeResult) => void;
/**
 * function to invoke the component check, and will call callback function once the check accomplished.
 */
export type HxWCCCheckInvokeFunc = (callback: HxWCCCheckInvokeCallbackFunc) => void;

export interface HxWithCheckSupportContext extends HxReactContext {
	/**
	 * Hook to adjust the collected contexts before they are unfolded; typically a no-op.
	 *
	 * Some contexts need special handling: a tab body context, for example, must compare the
	 * tab contexts and drop the conflicting ones instead of simply keeping the first tab.
	 */
	$beforeUnfold(contexts: Array<HxReactContext>): Array<HxReactContext>;
	/**
	 * unfold for display child element to view port, normally changing display state
	 *
	 * e.g. expand panel body, active tab, etc.
	 */
	$unfold(): void;
}
