import type {HTMLAttributes, ReactNode} from 'react';
import type {HxContext} from '../../contexts';
import type {
	HxCommonProps,
	HxHtmlElementProps,
	HxObject,
	HxOmittedAtomicAttributes,
	HxOmittedDataAttributes,
	HxPadding,
	HxStdSingleFieldProps,
	WithRequired
} from '../../types';
import type {HxPaginationData, HxPaginationProps} from '../pagination';
import type {HxSelectOptions} from '../select-options';

export interface HxTableHeaderCell {
	/** Table header title */
	title?: ReactNode;
	/**
	 * Minimum column width, number will be treated as pixels.
	 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-columns
	 */
	minWidth?: string | number;
	/**
	 * Default column width, number will be treated as pixels.
	 * A string containing a CSS function call (minmax, fit-content, calc, ...), ending with "fr",
	 * or containing "auto" is used as the grid track size as-is,
	 * any other string is used as the minimum size of a "minmax(width, auto)" track.
	 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-columns
	 */
	width?: string | number;
	/**
	 * Maximum column width, number will be treated as pixels.
	 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/grid-template-columns
	 */
	maxWidth?: string | number;
	/** inline direction padding */
	indent?: HxPadding;
	/**
	 * When the header cell spans multiple rows, cells that start in a row other than the first must specify a row number.
	 * Row numbers start at 1.
	 */
	row?: number;
	/**
	 * Usually not required; the component renders cells in declaration order.
	 * If specified, the component renders according to the given value. Column numbers start at 1.
	 */
	col?: number;
	/** Number of rows the header cell spans; only required when >= 2 */
	rows?: number;
	/** Number of columns the header cell spans; only required when >= 2 */
	cols?: number;
}

/** The header must form a matrix; every cell must be declared as occupied */
export type HxTableHeaderCells = Array<HxTableHeaderCell>;

export interface HxTableColumnCell {
	content?: ReactNode;
	/** inline direction padding */
	indent?: HxPadding;
	/**
	 * When the column cell spans multiple rows, cells that start in a row other than the first must specify a row number.
	 * Row numbers start at 1.
	 */
	row?: number;
	/**
	 * Usually not required; the component renders cells in declaration order.
	 * If specified, the component renders according to the given value. Column numbers start at 1.
	 */
	col?: number;
	/** Number of rows the column cell spans; only required when >= 2 */
	rows?: number;
	/** Number of columns the column cell spans; only required when >= 2 */
	cols?: number;
}

export interface HxTableNestedCell {
	nested: true;
	content?: ReactNode;
}

/**
 * full line cell will grab all columns automatically,
 * and it is always sticky to left.
 */
export interface HxTableGroupFullLineCell {
	fullLine: true;
	/**
	 * When the column cell spans multiple rows, cells that start in a row other than the first must specify a row number.
	 * Row numbers start at 1.
	 *
	 * Note the row value is restarted from 1, no matter how many rows there are in standard cells
	 */
	row?: number;
	content?: ReactNode;
}

export type HxTableGroupCells = [
		HxTableColumnCell | HxTableGroupFullLineCell,
	...Array<HxTableColumnCell | HxTableGroupFullLineCell>
];

/**
 * for predefined column cells,
 * - with at least one table column cell
 * - and at most one table nested cell.
 *   the nested cell will span all columns except first table column
 *   which show the expand/collapse operator, maybe share with the row index column
 */
export type HxTableColumnCells =
	| [HxTableColumnCell, ...Array<HxTableColumnCell>]
	| [HxTableColumnCell, ...Array<HxTableColumnCell>, HxTableNestedCell];
/**
 * for runtime-computing column cells, for some specific data row,
 * there might be a group row after the standard row.
 * the group row's columns will follow the table column grid,
 * which contains the first column (row index or expand/collapse operator)
 *
 * group cells only available on function cells declaration because usually they are not for each row
 */
export type HxTableRtColumnCells =
	| HxTableColumnCells
	| [HxTableColumnCell, ...Array<HxTableColumnCell>, HxTableGroupCells]
	| [HxTableColumnCell, ...Array<HxTableColumnCell>, HxTableNestedCell, HxTableGroupCells];
export type HxTableColumnCellsFunc = <T extends object, R extends object>(
	$model: HxObject<T>, array: Array<HxObject<R>>, row: HxObject<R>, rowIndex: number
) => HxTableRtColumnCells;

/**
 * Layout of table footer, pagination is on start or end, another side is for footer buttons.
 */
export type HxTableFooterLayout = 'page-start' | 'page-end';

export interface HxTablePaginationProps<T extends object> extends Omit<HxPaginationProps<T>, 'onPageSizeChange' | 'onPageNumberChange' | 'onPageChanged'> {
	/**
	 * try to keep page number when page size changed, works only for client-side data.
	 * false then change page number to 1.
	 */
	keepPageNumberWhenSizeChange?: boolean;
}

export interface HxTableButtonsProps {
	/** add inline edit row button, or function to create row object */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	addInlineRow?: boolean | (() => any);
	/** remove selected rows button */
	removeSelectedRows?: boolean;
	/** remove rendered rows button */
	removeRenderedRows?: boolean;
	/** remove all rows button */
	removeAllRows?: boolean;
	/** custom content of buttons */
	custom?: ReactNode;
	/** i18n translation key or React node for the add inline row button label */
	addInlineRowKey?: ReactNode;
	/** i18n translation key or React node for the remove selected rows button label */
	removeSelectedRowsKey?: ReactNode;
	/** i18n translation key or React node for the remove rendered rows button label */
	removeRenderedRowsKey?: ReactNode;
	/** i18n translation key or React node for the remove all rows button label */
	removeAllRowsKey?: ReactNode;
}

export type HxTableSortMethod = 'asc' | 'desc';

export interface HxTableSortColumn {
	/** Key identifying this column in the sort criteria */
	key: string;
	text: ReactNode;
	/** Initial sort direction applied for this column. */
	defaultMethod?: HxTableSortMethod;
}

export type HxTableSortColumns = Array<HxTableSortColumn>;

export type HxTableFilterMethod = 'match' | 'not-match' | 'between' | 'not-between';
export type HxTableFilterWordsValue = undefined | null | string | Array<string> | Array<string | Array<string>>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type HxTableFilterSelectValue = undefined | null | any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type HxTableFilterMSelectValue = undefined | null | Array<any>;
export type HxTableFilterRangeValue =
	| undefined | null
	| [undefined, undefined] | [string, string] | [string, undefined] | [undefined, string];
export type HxTableFilterValue =
	| HxTableFilterWordsValue
	| HxTableFilterSelectValue
	| HxTableFilterMSelectValue
	| HxTableFilterRangeValue;

export type HxTableFilterColumnType = 'words' | 'select' | 'm-select' | 'range';

export interface HxTableFilterColumn {
	/** Key identifying this column in the filter criteria */
	key: string;
	text: ReactNode;
	type: HxTableFilterColumnType;
	/**
	 * Must be supplied when {@link type} is 'select' or 'm-select',
	 * otherwise {@link type} will be downgraded to 'words'
	 */
	options?: HxSelectOptions<object>;
	/**
	 * Default filter method when omitted, inferred from {@link type}:
	 * - "between" when {@link type} is 'range',
	 * - "match" when {@link type} is not 'range'.
	 */
	defaultMethod?: HxTableFilterMethod;
	/**
	 * Default filter value(s):
	 * - when {@link type} is 'range', exactly two values defining an interval:
	 *   - method "between": match when value is within [first, second],
	 *   - method "not-between": match when value is outside [first, second].
	 * - when {@link type} is not 'range', a single value compared with "match"/"not-match",
	 *   or multiple values follows fuzzy rules (split by space or comma),
	 *   or multiple values follows options.
	 */
	defaultValue?: HxTableFilterValue;
}

export type HxTableFilterColumns = Array<HxTableFilterColumn>;

export type HxTablePaginationCriteria = HxPaginationData;

export interface HxTableSortColumnCriteria {
	key: string;
	/** @see {@link HxTableSortColumn.defaultMethod} */
	method: HxTableSortMethod;
}

export type HxTableSortCriteria = Array<HxTableSortColumnCriteria>;

export interface HxTableFilterColumnCriteria {
	key: string;
	/** @see {@link HxTableFilterColumn.defaultMethod} */
	method?: HxTableFilterMethod;
	/** @see {@link HxTableFilterColumn.defaultValue} */
	value?: HxTableFilterValue;
}

export type HxTableFilterCriteria = Array<HxTableFilterColumnCriteria>;

/**
 * - string: contains,
 * - Array<string>: contains any string,
 * - Array<string | Array<string>>: satisfy any element
 */
export type HxTableFuzzyCriteria = HxTableFilterWordsValue;

export interface HxTableDataCriteria {
	type:
		| 'props-change'
		| 'page-size-change' | 'page-number-change'
		| 'sort-change' | 'filter-change' | 'clear-sort-and-filter'
		| 'fuzzy-change'
		| 'refresh-data';
	pagination?: HxTablePaginationCriteria;
	sort?: HxTableSortCriteria;
	filter?: HxTableFilterCriteria;
	fuzzy?: HxTableFuzzyCriteria;
}

/**
 * Invoked when any criteria change occurs: pagination, sort, filter, fuzzy, or a
 * declaration-props change (type 'props-change').
 * Resolve to accept the change (the table body re-renders with the new criteria);
 * reject to abort it (the change is rolled back).
 *
 * For server-side data: every write-back to $model holds one page (or less) of rows.
 * When the requested pageNumber already exceeds totalPages, write the corrected
 * pageNumber (and the fresh totals) back into the given data argument. After the
 * body renders, the table compares the criteria pagination with the pagination
 * model and silently writes the differences back, so the footer pagination bar
 * shows the corrected values — no {@link HxTableDataRenderPreparer} needed.
 * For client-side data: just resolve, nothing else to do. The actual page display
 * and the filtered totals are owned by the {@link HxTableDataRenderPreparer} function.
 *
 * A slow change may still be in flight when the user performs the next one —
 * consumers who care should guard re-entrancy in their own handler.
 */
export type HxTableOnCriteriaChanged<T extends object> = ($model: HxObject<T>, data: HxTableDataCriteria, context: HxContext) => Promise<void>;

export type HxTableCriteriaApplied = Omit<HxTableDataCriteria, 'type'>;

/**
 * Prepares the data the table body renders, by applying filter, sort, and pagination.
 * - For server-side data: after the rows are retrieved (initially or via {@link HxTableOnCriteriaChanged}),
 *   this runs during the rendering phase. It is usually not required — leave it unset on the table props —
 *   and is only for extra per-render processing.
 * - For client-side data: all rows live in memory (the model) and are never mutated by filter, sort, or
 *   pagination, so this function derives the appropriate set of rows to render from the in-memory data.
 *
 * On both sides the table additionally applies pagination from the pagination model values
 * (array length, page number, page size): it returns the rows of the requested page, or the last page
 * when the page number exceeds the data. e.g. with page size 10:
 * 1. 25 items, page 3 -> the last 5 items.
 * 2. 25 items, page 5 -> the last 5 items.
 * 3. 10 items, page 2 -> the whole 10 items.
 * 4. 10 items, page 1 -> the whole 10 items.
 *
 * This suits both scenarios:
 * - server-side: only the current page of data is in memory, filtering and sorting are usually
 *   already done on the server, so this function can simply return all the data.
 * - client-side: the whole data set is in memory, this function must apply filtering and sorting,
 *   and return the current page of data.
 *
 * This function may also fix the criteria pagination: after filtering, write the filtered
 * totals (totalItems / totalPages) and a range-valid pageNumber by MUTATING data.pagination
 * in place — never replace the object with a new one. After it returns, the table compares
 * the criteria pagination with the pagination model and silently writes back any difference,
 * then repaints the footer pagination bar. All four fields are written together, but the
 * criteria pageSize is aligned to the pagination model's current value first, so the
 * write-back never changes pageSize. Leaving data.pagination
 * untouched is equally fine — then no write-back happens.
 */
export type HxTableDataRenderPreparer<T extends object> = <E extends object>($model: HxObject<T>, data: HxTableCriteriaApplied, context: HxContext) => Array<E>;

export type ExcludedTableDataAttrNames =
	| HxOmittedDataAttributes
	| 'data-hx-table';

export type HxTableFuzzyFilterMode = 'none' | 'change' | 'enter' | 'enter+blur';

export interface HxExtTableProps<T extends object, PT extends object = T>
	extends HxStdSingleFieldProps<T>, HxCommonProps<ExcludedTableDataAttrNames, T> {
	/** show column grid line or not */
	columnGridLines?: boolean;
	/** show row grid line or not */
	rowGridLines?: boolean;
	/** show stripe row background or not */
	stripeRow?: boolean;
	/** max scroll height, footer excluded */
	scrollHeight?: number;
	/**
	 * it is recommended that headers order follows inline (horizontal) start to end, and block (vertical) start to end.
	 * otherwise the order will be auto-computed by component
	 */
	headers: HxTableHeaderCells;
	/**
	 * it is recommended that body cells order follows inline (horizontal) start to end, and block (vertical) start to end.
	 * otherwise the order will be auto-computed by component
	 */
	columns: HxTableColumnCells | HxTableColumnCellsFunc;
	/** fixed columns in start */
	fixedStartColumns?: number;
	/** fixed columns in end */
	fixedEndColumns?: number;
	/** has row index column or not */
	rowIndex?: boolean;
	/** min width in pixels of row index column */
	rowIndexMinWidth?: number;
	/** max width in pixels of row index column */
	rowIndexMaxWidth?: number;
	/**
	 * has nested row or not, if {@link columns} defined by {@link HxTableColumnCellsFunc},
	 * must identify this value to true when there is nested cell contained by returned columns.
	 */
	nestedRow?: boolean;
	/**
	 * nested row expand/collapse operator will share the row index column if could,
	 * otherwise will create an operator row as first column with this width
	 */
	nestedRowOperatorWidth?: number;
	/** render the nested row hover state or not. when false, render all standard cells when nested cell hovered */
	nestedRowHover?: boolean;
	/** render the nested row hover state independent to standard cells */
	nestedRowIndependentHover?: boolean;
	/**
	 * When in client-side mode, totalItems and totalPages of the pagination data must be provided before rendering.
	 */
	pagination?: HxTablePaginationProps<PT>;
	/**
	 * buttons (maybe other things, but normally are buttons to operate the table data) in table footer,
	 * another side to pagination
	 */
	buttons?: HxTableButtonsProps;
	/**
	 * Whether the remove queue holds rows selected for removal across pages or only the rows
	 * of the current page. Either way, the complete data set is the data set held by the model.
	 */
	acrossPagesRemoveQueue?: boolean;
	/**
	 * footer layout
	 */
	footerLayout?: HxTableFooterLayout;
	/** Whether to enable sorting; see {@link HxTableSortColumns}. */
	sortColumns?: HxTableSortColumns;
	/** Whether to enable filtering; see {@link HxTableFilterColumns}. */
	filterColumns?: HxTableFilterColumns;
	/** enable global fuzzy filter or not */
	fuzzyFilter?: HxTableFuzzyFilterMode;
	/**
	 * Called when pagination, sort, or filter criteria change — the fetch hook. Optional:
	 * the pagination bar and the sort/filter toolbar render from their declaration props
	 * alone; without this handler criteria changes stay local (client-side slicing and
	 * renderPrepare) and nothing is fetched.
	 */
	onCriteriaChanged?: HxTableOnCriteriaChanged<T>;
	/**
	 * Prepares the rows to render. See {@link HxTableDataRenderPreparer}.
	 */
	renderPrepare?: HxTableDataRenderPreparer<T>;
	/**
	 * Accept object data as a single row, to simulate form rendering;
	 * often used together with "ignoreHeaders: true".
	 * - object: rendered as a single row.
	 * - array: rendered as standard rows, except that row hover effects are disabled.
	 * - null or undefined: treated as an array (the value is assumed to be an array), so
	 *   the no-data row is shown when it is empty.
	 */
	renderAsForm?: boolean;
	/** ignore headers; the {@link headers} property is still required */
	ignoreHeaders?: boolean;
	/** Z-index base for sort popup layers */
	sortPopupZIndex?: number;
	/** Minimum spacing between the sort popup edge and viewport boundary */
	sortPopupGapToEdge?: number;
	/** Z-index base for filter popup layers */
	filterPopupZIndex?: number;
	/** Minimum spacing between the filter popup edge and viewport boundary */
	filterPopupGapToEdge?: number;
	/** i18n translation key or React node for no data row */
	noDataKey?: ReactNode;
	/** i18n translation key or React node for fuzzy input placeholder */
	fuzzyPlaceholderKey?: ReactNode;
	/** i18n translation key or React node for no sort column */
	noSortColumnKey?: ReactNode;
	/** i18n translation key or React node for add sort column label */
	addToSortKey?: ReactNode;
	/** i18n translation key or React node for no more sort column option */
	noMoreSortColumnKey?: ReactNode;
	/** i18n translation key or React node for sort popup confirm button */
	sortPopupConfirmKey?: ReactNode;
	/** i18n translation key or React node for sort popup cancel button */
	sortPopupCancelKey?: ReactNode;
	/** i18n translation key or React node for sort popup clear button */
	sortPopupClearKey?: ReactNode;
	/** i18n translation key or React node for filter match operator */
	filterMatchKey?: ReactNode;
	/** i18n translation key or React node for filter not-match operator */
	filterNotMatchKey?: ReactNode;
	/** i18n translation key or React node for filter between operator */
	filterBetweenKey?: ReactNode;
	/** i18n translation key or React node for filter not-between operator */
	filterNotBetweenKey?: ReactNode;
	/** i18n translation key or React node for no filter column */
	noFilterColumnKey?: ReactNode;
	/** i18n translation key or React node for match/not-match filter text placeholder */
	filterMatchPlaceholderKey?: ReactNode;
	/** i18n translation key or React node for add filter column label */
	addToFilterKey?: ReactNode;
	/** i18n translation key or React node for no more filter column option */
	noMoreFilterColumnKey?: ReactNode;
	/** i18n translation key or React node for filter popup confirm button */
	filterPopupConfirmKey?: ReactNode;
	/** i18n translation key or React node for filter popup cancel button */
	filterPopupCancelKey?: ReactNode;
	/** i18n translation key or React node for filter popup clear button */
	filterPopupClearKey?: ReactNode;
	/** i18n translation key or React node for clear all criteria (fuzzy not included) button */
	clearCriteriaKey?: ReactNode;
}

export type OmittedTableHTMLProps = HxOmittedAtomicAttributes | 'content';

export type HxTableProps<T extends object, PT extends object = T> =
	& HxExtTableProps<T, PT>
	& HxHtmlElementProps<HTMLDivElement, HTMLAttributes<HTMLDivElement>, OmittedTableHTMLProps, T>;

export type HxTableComputedHeaderCell =
	& WithRequired<HxTableHeaderCell, 'col' | 'cols' | 'row' | 'rows'>
	& {
	rowIndex?: true;
	assistEmpty?: true;
	nestedRowOperator?: true;

	inlineEndOfRow: boolean;
	blockEndOfRow: boolean;
};
export type HxTableComputedHeaderCells = Array<HxTableComputedHeaderCell>;

export type HxTableComputedStdBodyCell =
	& WithRequired<HxTableColumnCell, 'col' | 'cols' | 'row' | 'rows'>
	& { rowIndex?: true; assistEmpty?: true; nestedRowOperator?: true; }
	& { inlineEndOfRow: boolean; blockEndOfRow: boolean; };
export type HxTableComputedNestedBodyCell =
	& HxTableNestedCell
	& Required<Pick<HxTableColumnCell, 'col' | 'cols' | 'row' | 'rows'>>
	& { nested: true; }
	& { inlineEndOfRow: boolean; blockEndOfRow: boolean; };
export type HxTableComputedGroupBodyCell =
	& WithRequired<HxTableColumnCell, 'col' | 'cols' | 'row' | 'rows'>
	& { assistEmpty?: true; }
	& { group: true; fullLine?: boolean; }
	& { inlineEndOfRow: boolean; blockEndOfRow: boolean; };
export type HxTableComputedBodyCell =
	| HxTableComputedStdBodyCell
	| HxTableComputedNestedBodyCell
	| HxTableComputedGroupBodyCell;
/**
 * - One {@link HxTableComputedStdBodyCell} at least,
 * - More {@link HxTableComputedStdBodyCell}s following, optional,
 * - One {@link HxTableComputedNestedBodyCell} following, optional,
 * - One or more {@link HxTableComputedGroupBodyCell} following, optional.
 */
export type HxTableComputedBodyCells = Array<HxTableComputedBodyCell>;

export interface HxTableLayout {
	headers: HxTableComputedHeaderCells;
	headerColumnCount: number;
	headerRowCount: number;
	/** only computed when given "columns" is not a function */
	columns?: HxTableComputedBodyCells;
	/**
	 * only computed when given "columns" is not a function, column count for an element of array.
	 * must be same as {@link headerColumnCount}, otherwise is incorrect
	 */
	columnColumnCount?: number;
	/** only computed when given "columns" is not a function, row count for an element of array */
	columnRowCount?: number;
}

export const HxTableCriteriaChangeRequestRejected = 'HxTableCriteriaChangeRequestRejected';
