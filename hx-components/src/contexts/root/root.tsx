// @ts-expect-error import React
import React, {useContext, useState} from 'react';
import type {HxRootUniqueId} from '../../types';
import {AbstractHxReactContext, createHxReactContext, createIdAZ09, type HxReactContext} from '../../utils';
import type {HxContext} from '../context';
import {HxHierarchyProvider} from '../hierarchy';
import {HxLanguageProvider} from '../language';
import {HxOverlayProvider} from '../overlay';
import {HxThemeProvider} from '../theme';
import {HxTooltipProvider} from '../tooltip';
import {HxWithCheckProvider} from '../with-check';
import {HxDOMRoot} from './dom-root';
import {HxGlobalReset} from './global-reset';
import type {HxRootProviderProps} from './types';

export interface HxRootContext extends HxReactContext {
	/** get the unique root handle */
	getHandle(): HxRootUniqueId;
}

const Context = createHxReactContext<HxRootContext>('HxRootContext');

class HxRootContextImpl extends AbstractHxReactContext implements HxRootContext {
	private readonly $handle: HxRootUniqueId;

	constructor($handle?: HxRootUniqueId) {
		super();
		this.$handle = $handle || createIdAZ09({prefix: 'root'});
	}

	getHandle(): HxRootUniqueId {
		return this.$handle;
	}
}

export const HxRootProvider = (props: HxRootProviderProps) => {
	const {$handle, children, ...rest} = props;

	const [context] = useState<HxRootContext>(() => new HxRootContextImpl($handle));

	return <Context.Provider value={context}>
		<HxThemeProvider>
			<HxGlobalReset {...rest}/>
			<HxLanguageProvider>
				<HxHierarchyProvider context={context} contextDisplayName="HxRootContext">
					<HxWithCheckProvider>
						<HxTooltipProvider>
							<HxOverlayProvider>
								<HxDOMRoot $handle={context.getHandle()}>{children}</HxDOMRoot>
							</HxOverlayProvider>
						</HxTooltipProvider>
					</HxWithCheckProvider>
				</HxHierarchyProvider>
			</HxLanguageProvider>
		</HxThemeProvider>
	</Context.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useHxRoot = () => useContext(Context);

// eslint-disable-next-line react-refresh/only-export-components
export const findClosestHxRootInstance = (context: HxContext): HxRootContext | undefined => {
	// noinspection CssInvalidHtmlTagReference
	return context.hierarchy?.closest<HxRootContext>('HxRootContext') ?? (void 0);
};
