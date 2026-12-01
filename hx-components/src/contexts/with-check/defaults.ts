export interface HxWithCheckContextSettings {
	/** Default autofocus first check failed component or not */
	autoFocusFirst?: boolean;
	/** Default ignore warn when autofocus check failed component */
	ignoreWarn?: boolean;
	/**
	 * Default timeout in milliseconds for a single rule invocation.
	 * A timeout or a throwing rule fails the dispatch closed. Values below 100 are clamped to 100
	 */
	invokeTimeout?: number;
}

export const HxWithCheckContextDefaults: Required<HxWithCheckContextSettings> = {
	autoFocusFirst: true,
	ignoreWarn: false,
	invokeTimeout: 100
};

export const configHxWithCheckContext = (settings: HxWithCheckContextSettings) => {
	HxWithCheckContextDefaults.autoFocusFirst = settings.autoFocusFirst ?? HxWithCheckContextDefaults.autoFocusFirst;
	HxWithCheckContextDefaults.ignoreWarn = settings.ignoreWarn ?? HxWithCheckContextDefaults.ignoreWarn;
	HxWithCheckContextDefaults.invokeTimeout = Math.max(100, settings.invokeTimeout ?? HxWithCheckContextDefaults.invokeTimeout);
};
