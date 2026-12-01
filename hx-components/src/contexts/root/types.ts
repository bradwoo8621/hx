import type {ReactNode} from 'react';
import type {HxRootUniqueId} from '../../types';

export interface HxRootProviderProps {
	$handle?: HxRootUniqueId;
	resetHtmlStyles?: boolean;
	resetBodyStyles?: boolean;
	children: ReactNode;
}
