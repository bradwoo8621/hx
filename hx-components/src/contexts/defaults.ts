import type {HxDateFormat, HxDateTimeFormat, HxTimeFormat} from '../types';
import type {HxLanguageCode, HxThemeCode} from './types';

export const HxDefaultThemeCode = 'light';
export const HxDefaultLanguageCode = 'en';

export const HxModelDateTimeFormat: HxDateTimeFormat = 'y/m/dTh:n:s';
export const HxModelDateFormat: HxDateFormat = 'y/m/d';
export const HxModelTimeFormat: HxTimeFormat = 'h:n:s';

export interface HxRootSettings {
	resetHtmlStyles?: boolean;
	resetBodyStyles?: boolean;
	themeCode?: HxThemeCode;
	languageCode?: HxLanguageCode;
	/** the default datetime value format in model */
	datetimeValueFormat?: HxDateTimeFormat;
	/** the default date value format in model */
	dateValueFormat?: HxDateFormat;
	/** the default time value format in model */
	timeValueFormat?: HxTimeFormat;
}

export const HxRootDefaults: Required<HxRootSettings> = {
	resetHtmlStyles: true,
	resetBodyStyles: true,
	themeCode: HxDefaultThemeCode,
	languageCode: HxDefaultLanguageCode,
	datetimeValueFormat: HxModelDateTimeFormat,
	dateValueFormat: HxModelDateFormat,
	timeValueFormat: HxModelTimeFormat
};

/**
 * All settings must be set before hx context initialized, otherwise it doesn't work.
 */
export const configHxRoot = (settings: HxRootSettings) => {
	HxRootDefaults.resetHtmlStyles = settings.resetHtmlStyles ?? HxRootDefaults.resetHtmlStyles;
	HxRootDefaults.resetBodyStyles = settings.resetBodyStyles ?? HxRootDefaults.resetBodyStyles;
	HxRootDefaults.themeCode = settings.themeCode?.trim() || HxRootDefaults.themeCode;
	HxRootDefaults.languageCode = settings.languageCode?.trim() || HxRootDefaults.languageCode;
	HxRootDefaults.datetimeValueFormat = settings.datetimeValueFormat || HxRootDefaults.datetimeValueFormat;
	HxRootDefaults.dateValueFormat = settings.dateValueFormat || HxRootDefaults.dateValueFormat;
	HxRootDefaults.timeValueFormat = settings.timeValueFormat || HxRootDefaults.timeValueFormat;
};
