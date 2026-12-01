// @ts-expect-error import React
import React, {type MutableRefObject, type ReactNode, useContext, useRef, useState} from 'react';
import {type HxContext, HxHierarchyProvider, type HxWithCheckSupportContext} from '../../contexts';
import {AbstractHxReactContext, createHxReactContext, type HxReactContext} from '../../utils';
import {type HxTableBodyRowContext, useHxTableBodyRow} from './table-body-row-provider';

/**
 * context of a single body cell, provided per cell and bound to the cell DOM element,
 * so content rendered inside the cell can query and toggle the nested row state
 * of the row the cell belongs to
 */
export interface HxTableBodyCellContext extends HxWithCheckSupportContext {
	/** return whether the cell is nested or not */
	isNestedCell(): boolean;
	/** return whether the row this cell belongs to has a nested row */
	hasNestedRow(): boolean;
	/** return whether the nested row of this cell's row is expanded */
	isNestedRowExpanded(): boolean;
	/** collapse the nested row of this cell's row */
	collapseNestedRow(): void;
	/** expand the nested row of this cell's row */
	expandNestedRow(): void;
}

const Context = createHxReactContext<HxTableBodyCellContext>('HxTableBodyCellContext');

class HxTableBodyCellContextImpl extends AbstractHxReactContext implements HxTableBodyCellContext {
	private readonly rowContext: HxTableBodyRowContext;
	private readonly nestedCellRef: MutableRefObject<boolean>;

	constructor(rowContext: HxTableBodyRowContext, nestedCellRef: MutableRefObject<boolean>) {
		super();
		this.rowContext = rowContext;
		this.nestedCellRef = nestedCellRef;
	}

	/** @inheritdoc */
	isNestedCell(): boolean {
		return this.nestedCellRef.current;
	}

	/** @inheritdoc */
	hasNestedRow(): boolean {
		return this.rowContext.hasNestedRow();
	}

	/** @inheritdoc */
	isNestedRowExpanded(): boolean {
		return this.rowContext.isNestedRowExpanded();
	}

	/** @inheritdoc */
	collapseNestedRow(): void {
		this.rowContext.collapseNestedRow();
	}

	/** @inheritdoc */
	expandNestedRow(): void {
		this.rowContext.expandNestedRow();
	}

	/** @inheritdoc */
	$beforeUnfold(contexts: Array<HxReactContext>): Array<HxReactContext> {
		return contexts;
	}

	/** @inheritdoc */
	$unfold(): void {
		if (this.isNestedCell() && !this.isNestedRowExpanded()) {
			this.expandNestedRow();
		}
	}
}

export interface HxTableBodyCellProviderProps {
	nestedCell?: boolean;
	children: ReactNode;
}

export const HxTableBodyCellProvider = (props: HxTableBodyCellProviderProps) => {
	const {nestedCell = false, children} = props;

	const tableBodyRowContext = useHxTableBodyRow();
	const nestedCellRef = useRef(nestedCell);
	// eslint-disable-next-line react-hooks/refs
	nestedCellRef.current = nestedCell;
	const [tableBodyCellContext] = useState<HxTableBodyCellContext>(() => new HxTableBodyCellContextImpl(tableBodyRowContext, nestedCellRef));

	return <Context.Provider value={tableBodyCellContext}>
		<HxHierarchyProvider context={tableBodyCellContext} contextDisplayName="HxTableBodyCellContext">
			{children}
		</HxHierarchyProvider>
	</Context.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useHxTableBodyCell = () => useContext(Context);

// eslint-disable-next-line react-refresh/only-export-components
export const findClosestHxTableBodyCell = (context: HxContext): HxTableBodyCellContext | undefined => {
	// noinspection CssInvalidHtmlTagReference
	return context.hierarchy?.closest<HxTableBodyCellContext>('HxTableBodyCellContext') ?? (void 0);
};
