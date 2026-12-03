// @ts-expect-error import React
import React, {useEffect, useRef} from 'react';
import {HxConsole} from '../../utils';
import {useHxTable} from './table-provider';
import type {
	HxTableColumnCell,
	HxTableColumnCells,
	HxTableComputedBodyCell,
	HxTableComputedBodyCells,
	HxTableComputedGroupBodyCell,
	HxTableComputedHeaderCell,
	HxTableComputedHeaderCells,
	HxTableComputedNestedBodyCell,
	HxTableComputedStdBodyCell,
	HxTableGroupCells,
	HxTableGroupFullLineCell,
	HxTableHeaderCell,
	HxTableHeaderCells,
	HxTableNestedCell,
	HxTableProps,
	HxTableRtColumnCells
} from './types';

export type HxTableLayoutProps<T extends object> =
	&
	Required<Pick<HxTableProps<T>, 'rowIndex' | 'rowIndexMinWidth' | 'rowIndexMaxWidth' | 'nestedRowOperatorWidth'>>
	& Pick<HxTableProps<T>, 'headers' | 'columns' | 'nestedRow'>;

export type ComputedGridCellCount = { columnCount: number, rowCount: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ComputeHeaderCellsFuncOptions = Required<Pick<HxTableProps<any>, 'rowIndex' | 'rowIndexMinWidth' | 'rowIndexMaxWidth'>>;
type ComputedHeaderCellsResult = ComputedGridCellCount & { cells: HxTableComputedHeaderCells };
type ComputeHeaderCellsFunc = (headers: HxTableHeaderCells, options: ComputeHeaderCellsFuncOptions, container: HTMLDivElement) => ComputedHeaderCellsResult;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ComputeBodyCellsFuncOptions = Required<Pick<HxTableProps<any>, 'rowIndex'>>;
export type ComputedBodyCellsResult = ComputedGridCellCount & { cells: HxTableComputedBodyCells };
export type ComputeBodyCellsFunc = (columns: HxTableRtColumnCells, options: ComputeBodyCellsFuncOptions) => ComputedBodyCellsResult;

interface ComputedCells {
	headers: HxTableComputedHeaderCells;
	computeHeaders: ComputeHeaderCellsFunc;
	columns?: HxTableComputedBodyCells;
	computeColumns: ComputeBodyCellsFunc;
}

type ComputeCellsFuncOptions =
// eslint-disable-next-line @typescript-eslint/no-explicit-any
	& Required<Pick<HxTableProps<any>, 'rowIndex'>>
	& (
// eslint-disable-next-line @typescript-eslint/no-explicit-any
	| { computeLayout: true } & Required<Pick<HxTableProps<any>, 'rowIndexMinWidth' | 'rowIndexMaxWidth'>>
	| { computeLayout: false }
	);
const computeCells = <
	Cell extends [HxTableHeaderCell, HxTableComputedHeaderCell] | [HxTableColumnCell, HxTableComputedStdBodyCell]
>(
	cells: Array<Cell[0]>, options: ComputeCellsFuncOptions
): ComputedGridCellCount & { computed: Array<Cell[1]>; layout: Array<string>; ignored: Array<Cell[0]>; } => {
	const ignoredCells: Array<Cell[0]> = [];
	const rows: Array<Array<Cell[1] | 'hold' | 'empty'>> = [];

	cells.forEach(cell => {
		let {
			// eslint-disable-next-line prefer-const
			row: rowIndex = 1,
			col: columnIndex,
			// eslint-disable-next-line prefer-const
			rows: rowSpan = 1, cols: columnSpan = 1
		} = cell;
		// start at 1, or at first not-hold cell (not "hold" or "empty", not a header cell)
		if (columnIndex == null) {
			// get the row which cell declared
			const row = rows[rowIndex - 1];
			if (row == null) {
				// this row not created yet, at first column
				columnIndex = 1;
			} else {
				const maxCIndex = rows.reduce((c, r) => Math.max(c, r?.length ?? 0), 0) + 1;
				// scan all cells in this row to find available cell(s)
				for (let cIndexOfCurrentRow = 0, count = maxCIndex; cIndexOfCurrentRow < count; cIndexOfCurrentRow++) {
					if (row[cIndexOfCurrentRow] == null) {
						// first (top-left) cell is not hold by other
						// check the row and column span, block is available or not
						let available = true;
						// check every row
						for (let rIndex = rowIndex - 1, rEndIndex = rIndex + rowSpan - 1; rIndex <= rEndIndex; rIndex++) {
							const row = rows[rIndex];
							if (row == null) {
								// row not created yet, available
								continue;
							}
							// check every cell of this row
							for (let cIndex = cIndexOfCurrentRow, cEndIndex = cIndexOfCurrentRow + columnSpan - 1; cIndex <= cEndIndex; cIndex++) {
								if (row[cIndex] != null) {
									// cell is hold, not available, break
									available = false;
									break;
								}
							}
							if (!available) {
								// hold cell found, not available, break
								break;
							}
						}
						if (available) {
							// available block found
							columnIndex = cIndexOfCurrentRow + 1;
							break;
						}
					}
				}
				// basically column index always can be found in above, it is a guard
				if (columnIndex == null) {
					columnIndex = row.length + 1;
				}
			}
		}

		// create a temporary cells block for this header
		const tempCells: Array<Array<'hold'>> = [];
		let hold = false;
		for (let rIndex = 0, endRIndex = rowSpan - 1; rIndex <= endRIndex; rIndex++) {
			let row = tempCells[rIndex];
			if (row == null) {
				row = [];
				tempCells[rIndex] = row;
			}
			for (let cIndex = 0, endCIndex = columnSpan - 1; cIndex <= endCIndex; cIndex++) {
				// check the cell is hold or not
				if (rows[rowIndex - 1 + rIndex]?.[columnIndex - 1 + cIndex] == null) {
					row[cIndex] = 'hold';
				} else {
					hold = true;
					break;
				}
			}
			if (hold) {
				break;
			}
		}
		if (hold) {
			ignoredCells.push(cell);
		} else {
			// copy to cells
			tempCells.forEach((row, rIndex) => {
				row.forEach((cell, cIndex) => {
					if (rows[rowIndex - 1 + rIndex] == null) {
						rows[rowIndex - 1 + rIndex] = [];
					}
					rows[rowIndex - 1 + rIndex][columnIndex - 1 + cIndex] = cell;
				});
			});
			rows[rowIndex - 1][columnIndex - 1] = {
				...cell,
				row: rowIndex, rows: cell.rows ?? 1, col: columnIndex, cols: cell.cols ?? 1,
				inlineEndOfRow: false, blockEndOfRow: false
			};
		}
	});

	// fill null element with "empty"
	const maxCellsOfRow = rows.reduce((maxCellsOfRow, row) => {
		return Math.max(maxCellsOfRow, row.length);
	}, 0);
	rows.forEach(row => {
		if (row.length !== maxCellsOfRow) {
			row.length = maxCellsOfRow;
		}
		for (let cIndex = row.length - 1; cIndex >= 0; cIndex--) {
			if (row[cIndex] == null) {
				row[cIndex] = 'empty';
			}
		}
	});

	const computed: HxTableComputedHeaderCells = [];
	const layout: Array<string> = [];

	let columnOffset = 0;
	if (options.rowIndex) {
		computed.push({
			row: 1, rows: Math.max(1, rows.length), col: 1, cols: 1, rowIndex: true,
			inlineEndOfRow: false, blockEndOfRow: false
		});
		if (options.computeLayout) {
			const max = options.rowIndexMaxWidth >= options.rowIndexMinWidth
				? `${options.rowIndexMaxWidth}px`
				: 'auto';
			layout.push(`minmax(${options.rowIndexMinWidth}px, ${max})`);
		}
		columnOffset = 1;
	}

	if (rows.length > 0) {
		const columnCount = rows.reduce((c, r) => Math.max(c, r?.length ?? 0), 0);
		for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
			let cellFound: HxTableHeaderCell | undefined = (void 0);
			for (let rowIndex = 0, rowCount = rows.length; rowIndex < rowCount; rowIndex++) {
				const c = rows[rowIndex]?.[columnIndex];
				if (c === 'hold') {
					// ignore
				} else if (c == null || c === 'empty') {
					// create an empty cell
					computed.push({
						row: rowIndex + 1, rows: 1, col: columnIndex + 1 + columnOffset, cols: 1, assistEmpty: true,
						inlineEndOfRow: false, blockEndOfRow: false
					});
				} else if (c.cols != null && c.cols !== 1) {
					// a cell has column span
					c.col += columnOffset;
					computed.push(c);
				} else {
					// a cell has no column span
					c.col += columnOffset;
					computed.push(c);
					if (cellFound == null || cellFound.width == null) {
						cellFound = c;
					} else {
						const width = (c as HxTableComputedHeaderCell).width;
						if (typeof width === 'number' && typeof cellFound.width === 'number') {
							if (width > cellFound.width) {
								cellFound = c;
							}
						}
					}
				}
			}
			if (options.computeLayout) {
				const width = cellFound?.width;
				if (width == null) {
					// no width declared
					layout.push('auto');
				} else if (typeof width === 'number') {
					// width in number
					layout.push(`minmax(${width}px, auto)`);
				} else if (width.includes('(') || width.endsWith('fr') || width.includes('auto')) {
					// CSS function (minmax, fit-content, calc, ...), flexible or auto track, use it directly
					layout.push(width);
				} else {
					layout.push(`minmax(${width}, auto)`);
				}
			}
		}
	}

	// compute the cells are last of row
	const lastCell = computed.reduce((last, cell) => {
		last.columnIndex = Math.max(last.columnIndex, cell.col + cell.cols - 1);
		last.rowIndex = Math.max(last.rowIndex, cell.row + cell.rows - 1);
		return last;
	}, {columnIndex: 1, rowIndex: 1});
	computed.forEach(cell => {
		if ((cell.col + cell.cols - 1) === lastCell.columnIndex) {
			cell.inlineEndOfRow = true;
		}
		if ((cell.row + cell.rows - 1) === lastCell.rowIndex) {
			cell.blockEndOfRow = true;
		}
	});

	let columnCount = 0;
	let rowCount = 0;
	computed.some(cell => {
		if (cell.inlineEndOfRow && columnCount === 0) {
			columnCount = cell.col + cell.cols - 1;
		}
		if (cell.blockEndOfRow && rowCount === 0) {
			rowCount = cell.row + cell.rows - 1;
		}
		return columnCount !== 0 && rowCount !== 0;
	});

	return {computed, layout, ignored: ignoredCells, columnCount, rowCount};
};

const computeHeaderCells: ComputeHeaderCellsFunc = (
	headers, options, container
): ComputedHeaderCellsResult => {
	const {
		computed: cells, layout, ignored: ignoredCells, columnCount, rowCount
	} = computeCells<[HxTableHeaderCell, HxTableComputedHeaderCell]>(headers, {...options, computeLayout: true});

	if (ignoredCells.length !== 0) {
		HxConsole.error('Table headers ignored because of overlap.', ignoredCells);
	}

	container.style.setProperty('--hx-table-display-state-this', 'flex');
	(container.querySelector(':scope > div[data-hx-table-content]') as HTMLDivElement | null)
		?.style.setProperty('--hx-table-columns-layout-this', layout.join(' '));

	return {cells, columnCount, rowCount};
};

// eslint-disable-next-line react-refresh/only-export-components
export const computeBodyCells: ComputeBodyCellsFunc = (
	columns, options
): ComputedBodyCellsResult => {
	// assume it has no
	let stdColumns: HxTableColumnCells;
	let nestedCell: HxTableNestedCell | undefined = (void 0);
	let groupColumns: HxTableGroupCells | undefined = (void 0);
	const couldBeGroupCellsOrNestedCell = columns[columns.length - 1];
	// compute if there are group cells
	// check the last element is group columns or not
	const hasGroupColumns = Array.isArray(couldBeGroupCellsOrNestedCell);
	if (hasGroupColumns) {
		// group cells following standard grid layout
		groupColumns = couldBeGroupCellsOrNestedCell as [HxTableColumnCell, ...Array<HxTableColumnCell>];
	}
	// compute if there is nested cell
	const couldBeNestedCell = hasGroupColumns ? columns[columns.length - 2] : couldBeGroupCellsOrNestedCell;
	// noinspection PointlessBooleanExpressionJS
	const hasNestedCell = (couldBeNestedCell as HxTableNestedCell).nested === true;
	if (hasGroupColumns && hasNestedCell) {
		// ignore the nested cell and group columns
		stdColumns = columns.slice(0, -2) as HxTableColumnCells;
		nestedCell = couldBeNestedCell as HxTableNestedCell;
	} else if (hasNestedCell) {
		// ignore the nested cell
		stdColumns = columns.slice(0, -1) as HxTableColumnCells;
		nestedCell = couldBeNestedCell as HxTableNestedCell;
	} else if (hasGroupColumns) {
		// ignore the group cells
		stdColumns = columns.slice(0, -1) as HxTableColumnCells;
	} else {
		// only standard columns
		stdColumns = columns as HxTableColumnCells;
	}

	let cells: Array<HxTableComputedBodyCell>;
	// compute the standard cells
	let {
		// eslint-disable-next-line prefer-const
		computed: computedStdCells, ignored: ignoredCells,
		columnCount, rowCount
	} = computeCells<[HxTableColumnCell, HxTableComputedStdBodyCell]>(stdColumns, {
		...options, computeLayout: false
	});

	// assign by computed standard cells
	cells = computedStdCells;
	// check nested cell
	if (nestedCell != null) {
		const [firstStdCell, ...restStdCells] = computedStdCells;
		if (firstStdCell.rowIndex === true) {
			// nested row operator shares the row index column
			cells = [
				// align the first cell to be nested row operator
				{...firstStdCell, nestedRowOperator: true, rows: rowCount + 1},
				...restStdCells,
				{
					...nestedCell,
					col: 2, cols: columnCount - 1, row: rowCount + 1, rows: 1,
					nested: true, inlineEndOfRow: true, blockEndOfRow: true
				} as HxTableComputedNestedBodyCell
			];
		} else {
			cells = [
				// prepend a nested row operator cell
				{
					col: 1, cols: 1, row: 1, rows: rowCount + 1,
					nestedRowOperator: true,
					inlineEndOfRow: false, blockEndOfRow: true
				},
				// more origin cells to its right
				...computedStdCells.map(cell => ({...cell, col: cell.col + 1})),
				{
					...nestedCell,
					col: 2, cols: columnCount, row: rowCount + 1, rows: 1,
					nested: true, inlineEndOfRow: true, blockEndOfRow: true
				} as HxTableComputedNestedBodyCell
			];
			columnCount += 1;
		}
		rowCount += 1;
	}
	// check group cells
	if (groupColumns != null) {
		// group columns, using table grid
		const enhancedGroupColumns = groupColumns.map(column => {
			// noinspection PointlessBooleanExpressionJS
			if ((column as HxTableGroupFullLineCell).fullLine === true) {
				return {...column, col: 1, cols: columnCount};
			} else {
				return column;
			}
		});
		// noinspection JSUnusedLocalSymbols
		const {
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			computed: groupCells, ignored: ignoredGroupCells, columnCount: _c, rowCount: groupRowCount
		} = computeCells<[HxTableColumnCell, HxTableComputedBodyCell]>(enhancedGroupColumns, {
			rowIndex: false, computeLayout: false
		});
		if (ignoredGroupCells.length !== 0) {
			ignoredCells.push(...ignoredGroupCells);
		}
		cells.push(...groupCells.map(cell => {
			return {
				...cell,
				row: cell.row + rowCount,
				group: true, fullLine: (cell as HxTableGroupFullLineCell).fullLine ?? false
			} as HxTableComputedGroupBodyCell;
		}));
		rowCount += groupRowCount;
	}

	if (ignoredCells.length !== 0) {
		HxConsole.error('Table columns ignored because of overlap.', ignoredCells);
	}

	return {cells, columnCount, rowCount};
};

export const HxTableLayout = <T extends object>(props: HxTableLayoutProps<T>) => {
	const {
		rowIndex, rowIndexMinWidth, rowIndexMaxWidth, nestedRow, nestedRowOperatorWidth,
		headers, columns
	} = props;

	const tableContext = useHxTable();
	const ref = useRef<HTMLDivElement>(null);
	const computedCells = useRef<ComputedCells>({
		headers: [], computeHeaders: computeHeaderCells,
		columns: [], computeColumns: computeBodyCells
	});

	useEffect(() => {
		if (ref.current == null) {
			return;
		}

		const container = ref.current.parentElement as HTMLDivElement | null;
		if (container == null) {
			return;
		}

		const hasNestedRow = (nestedRow === true)
			|| (Array.isArray(columns) && columns.some(column => {
				// noinspection PointlessBooleanExpressionJS
				return (column as HxTableNestedCell).nested === true;
			}));
		// share column by row index and nested row operator
		const needRowIndex = rowIndex || hasNestedRow;
		const minWidthOfRowIndex = (hasNestedRow && !rowIndex) ? nestedRowOperatorWidth : rowIndexMinWidth;
		const maxWidthOfRowIndex = (hasNestedRow && !rowIndex) ? nestedRowOperatorWidth : rowIndexMaxWidth;
		const {
			cells: headerCells, columnCount: headerColumnCount, rowCount: headerRowCount
		} = computedCells.current.computeHeaders(headers, {
			rowIndex: needRowIndex, rowIndexMinWidth: minWidthOfRowIndex, rowIndexMaxWidth: maxWidthOfRowIndex
		}, container);

		// compute the body columns only when it is declared as an array (which is irrelevant with data)
		// otherwise leave it be undefined.
		let bodyCells: HxTableComputedBodyCells | undefined = (void 0);
		let bodyColumnCount: number | undefined = (void 0);
		let bodyRowCount: number | undefined = (void 0);
		if (Array.isArray(columns)) {
			const {cells, columnCount, rowCount} = computedCells.current.computeColumns(columns, {rowIndex});
			bodyColumnCount = columnCount;
			bodyCells = cells;
			bodyRowCount = rowCount;
		}

		tableContext.layoutInitialized({
			headers: headerCells, headerColumnCount, headerRowCount,
			columns: bodyCells, columnColumnCount: bodyColumnCount, columnRowCount: bodyRowCount
		});
	}, [rowIndex, rowIndexMinWidth, rowIndexMaxWidth, nestedRow, nestedRowOperatorWidth, headers, columns, tableContext]);

	return <div data-hx-table-layout="" ref={ref}/>;
};
