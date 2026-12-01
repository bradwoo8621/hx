// @ts-expect-error import React
import React, {type ReactNode, useRef} from 'react';
import type {HxRootUniqueId} from '../../types';
import {useHxHierarchyBound} from '../hierarchy';

export interface HxDOMRootProps {
	$handle: HxRootUniqueId;
	children: ReactNode;
}

export const HxDOMRoot = (props: HxDOMRootProps) => {
	const {$handle, children} = props;

	const ref = useRef<HTMLDivElement>(null);
	useHxHierarchyBound(ref);

	return <div data-hx-root="" data-hx-root-handle={$handle} ref={ref}>
		{children}
	</div>;
};
