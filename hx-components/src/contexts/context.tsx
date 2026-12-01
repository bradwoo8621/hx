// @ts-expect-error import React
import React, {type DispatchWithoutAction, useState} from 'react';
import {useForceUpdate} from '../hooks';
import {type HxHierarchyContext, useHxHierarchy} from './hierarchy';
import {type HxReactLanguageContext, useHxLanguage} from './language';
import {type HxOverlayContext, useHxOverlay} from './overlay';
import {HxRootProvider, type HxRootProviderProps} from './root';
import {type HxReactThemeContext, useHxTheme} from './theme';
import {type HxTooltipContext, useHxTooltip} from './tooltip';
import {type HxWithCheckContext, useHxWithCheck} from './with-check';

export type HxRootProps = HxRootProviderProps;

export const HxRoot = (props: HxRootProps) => {
	const {children, ...rest} = props;

	return <HxRootProvider {...rest}>
		{children}
	</HxRootProvider>;
};

export interface HxContext {
	theme: HxReactThemeContext;
	language: HxReactLanguageContext;
	checks: HxWithCheckContext;
	tooltip: HxTooltipContext;
	overlay: HxOverlayContext;
	hierarchy?: HxHierarchyContext;
	/**
	 * Re-renders only the component that called {@link useHxContext}, plus its
	 * subtree. It never re-renders the provider or unrelated components, and it
	 * cannot be used to refresh another component.
	 */
	forceUpdate: DispatchWithoutAction;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useHxContext = (): HxContext => {
	const theme = useHxTheme();
	const language = useHxLanguage();
	const checks = useHxWithCheck();
	const tooltip = useHxTooltip();
	const overlay = useHxOverlay();
	const hierarchy = useHxHierarchy();
	// the dispatch belongs to the component that calls this hook: forceUpdate()
	// re-renders that component (and its subtree), never the provider or siblings
	const forceUpdate = useForceUpdate();

	const [context] = useState<HxContext>(() => {
		return {
			theme, language, checks, tooltip, overlay, hierarchy,
			forceUpdate
		};
	});

	return context;
};
