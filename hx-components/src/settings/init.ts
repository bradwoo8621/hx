import {
	configHxActions,
	configHxBadge,
	configHxBox,
	configHxButton,
	configHxButtonBar,
	configHxCallout,
	configHxCheckbox,
	configHxDateTimePicker,
	configHxFlex,
	configHxFormatInput,
	configHxGrid,
	configHxInput,
	configHxLabel,
	configHxMCheckbox,
	configHxMRadio,
	configHxMSelect,
	configHxOptionsLabel,
	configHxOverlay,
	configHxPagination,
	configHxPanel,
	configHxRadio,
	configHxSelect,
	configHxSeparator,
	configHxTable,
	configHxTabs,
	configHxTextarea,
	configHxUpload,
	configHxWithCheck,
	configHxWithPopup,
	type HxActionsSettings,
	type HxBadgeSettings,
	type HxBoxSettings,
	type HxButtonBarSettings,
	type HxButtonSettings,
	type HxCalloutSettings,
	type HxCheckboxSettings,
	type HxDateTimePickerSettings,
	type HxFlexSettings,
	type HxFormatInputSettings,
	type HxGridSettings,
	type HxInputSettings,
	type HxLabelSettings,
	type HxMCheckboxSettings,
	type HxMRadioSettings,
	type HxMSelectSettings,
	type HxOptionsLabelSettings,
	type HxOverlaySettings,
	type HxPaginationSettings,
	type HxPanelSettings,
	type HxRadioSettings,
	type HxSelectSettings,
	type HxSeparatorSettings,
	type HxTableSettings,
	type HxTabsSettings,
	type HxTextareaSettings,
	type HxUploadSettings,
	type HxWithCheckSettings,
	type HxWithPopupSettings
} from '../components';
import {
	configHxRoot,
	configHxTooltip,
	configHxWithCheckContext,
	type HxRootSettings,
	type HxTooltipSettings,
	type HxWithCheckContextSettings
} from '../contexts';

export interface HxSettingsAll {
	root?: HxRootSettings;

	label?: HxLabelSettings;
	badge?: HxBadgeSettings;
	input?: HxInputSettings;
	formatInput?: HxFormatInputSettings;
	textarea?: HxTextareaSettings;
	checkbox?: HxCheckboxSettings;
	mCheckbox?: HxMCheckboxSettings;
	radio?: HxRadioSettings;
	mRadio?: HxMRadioSettings;
	select?: HxSelectSettings;
	mSelect?: HxMSelectSettings;
	optionsLabel?: HxOptionsLabelSettings;
	datetimePicker?: HxDateTimePickerSettings;
	upload?: HxUploadSettings;
	button?: HxButtonSettings;
	actions?: HxActionsSettings;

	separator?: HxSeparatorSettings;
	callout?: HxCalloutSettings;

	box?: HxBoxSettings;
	flex?: HxFlexSettings;
	grid?: HxGridSettings;
	panel?: HxPanelSettings;
	buttonBar?: HxButtonBarSettings;
	tabs?: HxTabsSettings;
	table?: HxTableSettings;

	pagination?: HxPaginationSettings;

	overlay?: HxOverlaySettings;
	tooltip?: HxTooltipSettings;

	withCheck?: HxWithCheckSettings;
	withPopup?: HxWithPopupSettings;

	withCheckContext?: HxWithCheckContextSettings;
}

// noinspection JSUnusedGlobalSymbols
export class HxSettings {
	// noinspection JSUnusedLocalSymbols
	private constructor() {
	}

	static root(settings: HxRootSettings): typeof HxSettings {
		configHxRoot(settings);
		return HxSettings;
	}

	static label(settings: HxLabelSettings): typeof HxSettings {
		configHxLabel(settings);
		return HxSettings;
	}

	static badge(settings: HxBadgeSettings): typeof HxSettings {
		configHxBadge(settings);
		return HxSettings;
	}

	static input(settings: HxInputSettings): typeof HxSettings {
		configHxInput(settings);
		return HxSettings;
	}

	static formatInput(settings: HxFormatInputSettings): typeof HxSettings {
		configHxFormatInput(settings);
		return HxSettings;
	}

	static textarea(settings: HxTextareaSettings): typeof HxSettings {
		configHxTextarea(settings);
		return HxSettings;
	}

	static checkbox(settings: HxCheckboxSettings): typeof HxSettings {
		configHxCheckbox(settings);
		return HxSettings;
	}

	static mCheckbox(settings: HxMCheckboxSettings): typeof HxSettings {
		configHxMCheckbox(settings);
		return HxSettings;
	}

	static radio(settings: HxRadioSettings): typeof HxSettings {
		configHxRadio(settings);
		return HxSettings;
	}

	static mRadio(settings: HxMRadioSettings): typeof HxSettings {
		configHxMRadio(settings);
		return HxSettings;
	}

	static select(settings: HxSelectSettings): typeof HxSettings {
		configHxSelect(settings);
		return HxSettings;
	}

	static mSelect(settings: HxMSelectSettings): typeof HxSettings {
		configHxMSelect(settings);
		return HxSettings;
	}

	static optionsLabel(settings: HxOptionsLabelSettings): typeof HxSettings {
		configHxOptionsLabel(settings);
		return HxSettings;
	}

	static datetimePicker(settings: HxDateTimePickerSettings): typeof HxSettings {
		configHxDateTimePicker(settings);
		return HxSettings;
	}

	static upload(settings: HxUploadSettings): typeof HxSettings {
		configHxUpload(settings);
		return HxSettings;
	}

	static button(settings: HxButtonSettings): typeof HxSettings {
		configHxButton(settings);
		return HxSettings;
	}

	static actions(settings: HxActionsSettings): typeof HxSettings {
		configHxActions(settings);
		return HxSettings;
	}

	static separator(settings: HxSeparatorSettings): typeof HxSettings {
		configHxSeparator(settings);
		return HxSettings;
	}

	static callout(settings: HxCalloutSettings): typeof HxSettings {
		configHxCallout(settings);
		return HxSettings;
	}

	static box(settings: HxBoxSettings): typeof HxSettings {
		configHxBox(settings);
		return HxSettings;
	}

	static flex(settings: HxFlexSettings): typeof HxSettings {
		configHxFlex(settings);
		return HxSettings;
	}

	static grid(settings: HxGridSettings): typeof HxSettings {
		configHxGrid(settings);
		return HxSettings;
	}

	static panel(settings: HxPanelSettings): typeof HxSettings {
		configHxPanel(settings);
		return HxSettings;
	}

	static buttonBar(settings: HxButtonBarSettings): typeof HxSettings {
		configHxButtonBar(settings);
		return HxSettings;
	}

	static tabs(settings: HxTabsSettings): typeof HxSettings {
		configHxTabs(settings);
		return HxSettings;
	}

	static table(settings: HxTableSettings): typeof HxSettings {
		configHxTable(settings);
		return HxSettings;
	}

	static pagination(settings: HxPaginationSettings): typeof HxSettings {
		configHxPagination(settings);
		return HxSettings;
	}

	static overlay(settings: HxOverlaySettings): typeof HxSettings {
		configHxOverlay(settings);
		return HxSettings;
	}

	static tooltip(settings: HxTooltipSettings): typeof HxSettings {
		configHxTooltip(settings);
		return HxSettings;
	}

	static withCheck(settings: HxWithCheckSettings): typeof HxSettings {
		configHxWithCheck(settings);
		return HxSettings;
	}

	static withPopup(settings: HxWithPopupSettings): typeof HxSettings {
		configHxWithPopup(settings);
		return HxSettings;
	}

	static withCheckContext(settings: HxWithCheckContextSettings): typeof HxSettings {
		configHxWithCheckContext(settings);
		return HxSettings;
	}

	static setup(settings: HxSettingsAll): typeof HxSettings {
		Object.keys(settings).forEach((key) => {
			const value = settings[key as keyof HxSettingsAll];
			if (value != null) {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				HxSettings[key as keyof HxSettingsAll](value as any);
			}
		});

		return HxSettings;
	}
}
