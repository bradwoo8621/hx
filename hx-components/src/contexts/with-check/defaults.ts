export interface HxWithCheckContextSettings {
	/** Default autofocus first check failed component or not */
	autoFocusFirst?: boolean;
	/** Default ignore warn when autofocus check failed component */
	ignoreWarn?: boolean;
}

export const HxWithCheckContextDefaults: Required<HxWithCheckContextSettings> = {
	autoFocusFirst: true,
	ignoreWarn: false
};

export const configHxWithCheckContext = (settings: HxWithCheckContextSettings) => {
	HxWithCheckContextDefaults.autoFocusFirst = settings.autoFocusFirst ?? HxWithCheckContextDefaults.autoFocusFirst;
	HxWithCheckContextDefaults.ignoreWarn = settings.ignoreWarn ?? HxWithCheckContextDefaults.ignoreWarn;
};
