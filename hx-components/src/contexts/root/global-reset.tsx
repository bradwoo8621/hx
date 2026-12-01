import {useEffect, useState} from 'react';
import {HxRootDefaults} from '../defaults';
import type {HxRootProviderProps} from './types';

type HxGlobalResetProps = Omit<HxRootProviderProps, 'children'>;

const resetGlobal = (options: HxGlobalResetProps): HxGlobalResetProps => {
	if (options.resetHtmlStyles ?? HxRootDefaults.resetHtmlStyles) {
		document.documentElement.setAttribute('data-hx-reset-styles', '');
	} else {
		document.documentElement.removeAttribute('data-hx-reset-styles');
	}
	if (options.resetBodyStyles ?? HxRootDefaults.resetBodyStyles) {
		document.body.setAttribute('data-hx-reset-styles', '');
	} else {
		document.body.removeAttribute('data-hx-reset-styles');
	}

	return {...options};
};

export const HxGlobalReset = (props: HxGlobalResetProps) => {
	const [state, setState] = useState(() => resetGlobal(props));
	useEffect(() => {
		const changed = Object.keys(props).some(key => {
			return state[key as keyof HxGlobalResetProps] != props[key as keyof HxGlobalResetProps];
		});
		if (changed) {
			(async () => {
				setState(resetGlobal(props));
			})();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [props.resetHtmlStyles, props.resetBodyStyles, state]);

	return (void 0);
};
