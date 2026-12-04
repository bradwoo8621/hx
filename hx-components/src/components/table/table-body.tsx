import {ERO, type ModelPath} from '@hx/data';
// @ts-expect-error import React
import React, {type MouseEvent, useEffect, useRef, useState} from 'react';
import {useHxContext, useHxHierarchyBound} from '../../contexts';
import {useFuncResultRef} from '../../hooks';
import type {HxDataPath, HxObject} from '../../types';
import {random10} from '../../utils';
import {type HxPaginationData, readPaginationData, writePaginationData} from '../pagination';
import {HxPaginationDefaults} from '../pagination/defaults';
import {HxTableDefaults} from './defaults';
import {HxTableBodyNoDataRow} from './table-body-no-data-row';
import {useHxTableBody} from './table-body-provider';
import {HxTableBodyRow} from './table-body-row';
import {HxTableBodyRowProvider} from './table-body-row-provider';
import {computeBodyCells} from './table-layout';
import {useHxTable} from './table-provider';
import type {
	HxTableColumnCellsFunc,
	HxTableComputedBodyCells,
	HxTableComputedNestedBodyCell,
	HxTableComputedStdBodyCell,
	HxTableLayout,
	HxTableProps
} from './types';
import {computeCellColumnCssProperty, computeCellRowCssProperty} from './utils';

export type HxTableBodyProps<T extends object, PT extends object = T> =
	& Required<
		Pick<HxTableProps<T>,
			| 'rowIndex' | 'nestedRowHover' | 'nestedRowIndependentHover'
			| 'columnGridLines' | 'rowGridLines' | 'stripeRow'
			| 'acrossPagesRemoveQueue'
		>
	>
	& Pick<
	HxTableProps<T, PT>,
	| '$model' | '$field'
	| 'columns' | 'fixedStartColumns' | 'fixedEndColumns'
	| 'renderAsForm' | 'ignoreHeaders' | 'pagination' | 'renderPrepare'
	| 'noDataKey'
>;

interface HxTableBodyState {
	initialized: boolean;
	headerColumnCount: number;
	headerRowCount: number;
	cells?: HxTableComputedBodyCells;
	columnCount?: number;
	rowCount?: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RowData = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RevokedRowData = any;
type RowId = string;

const getAllData = <T extends object>($model: HxObject<T>, $field: ModelPath<T> | HxDataPath, renderAsForm?: boolean): Array<RowData> => {
	const data = ERO.getValue($model, $field);
	if (renderAsForm) {
		if (data != null && !Array.isArray(data)) {
			// convert data to an array when render as form.
			// in this case, never use pagination, unpredicated error occurred, no test covered.
			return [data];
		} else {
			// otherwise, treated as standard
			return data ?? [];
		}
	} else {
		return data ?? [];
	}
};

const createRowDataIdRef = () => {
	const map = new Map<RevokedRowData, RowId>();
	const ids = new Map<RowId, true>();
	const get = (rowData: RowData) => {
		const revoked = ERO.revoke(rowData);
		let id = map.get(revoked);
		if (id == null) {
			id = random10();
			while (ids.has(id)) {
				id = random10();
			}
			ids.set(id, true);
			map.set(revoked, id);
		}
		return id;
	};
	const redress = (rows: Array<RowData>) => {
		const givenRowMap = toRowMap(rows ?? []);
		for (const existsRow of map.keys()) {
			const revoked = ERO.revoke(existsRow);
			if (!givenRowMap.has(revoked)) {
				const id = map.get(revoked);
				map.delete(revoked);
				if (id != null) {
					ids.delete(id);
				}
			}
		}
	};
	return {get, redress};
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any,@typescript-eslint/no-unnecessary-type-constraint
const toRowMap = <V extends any>(
	rows: Array<RowData>,
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	value: ((row: RowData) => V) = ((_) => true as V)
): Map<RowData, V> => {
	return rows.reduce((map, row) => {
		map.set(ERO.revoke(row), value(row));
		return map;
	}, new Map());
};

class HxTableBodyInterimRef {
	/** all rows */
		// @ts-expect-error ignore check
	private allRows: Array<RowData> = [];
	/** all rows map, synchronized with {@link allRows} in anytime */
	private allRowMap: Map<RevokedRowData, RowData> = new Map();
	/** rows last rendered */
	private lastRenderedRows: Array<RowData> = [];
	/** row index offset last rendered */
	private lastRenderedRowIndexOffset: number = 0;
	/** there is interim add/remove rows or not */
	private inflight: boolean = false;
	/** interim add rows. and {@link removedRows} changes will synchronize with this */
	private addedRows: Array<RowData> = [];
	/** interim remove rows */
	private removedRows: Array<RowData> = [];
	/**
	 * to render rows map, synchronized with {@link lastRenderedRows}, @{@link addedRows} in anytime.
	 * note the {@link removedRows} may or may not be included,
	 * which means the actual render rows should be [this - removed rows].
	 */
	private toRenderRowMap: Map<RevokedRowData, true> = new Map();
	/** remove rows queue */
	private removeRowsQueue: Array<RowData> = [];
	/** remove rows queue map, synchronized with {@link removeRowsQueue} in anytime */
	private removeRowQueueMap: Map<RevokedRowData, true> = new Map();
	/** categorized rows */
	private categorizedRows: Map<string, [Array<RowData>, Map<RevokedRowData, true>]> = new Map();

	static create() {
		return new HxTableBodyInterimRef();
	}

	/**
	 * merge given {@link inRows} into {@link source}, deduplication, return new array
	 */
	private mergeRows(source: Array<RowData>, inRows: Array<RowData>): Array<RowData> {
		if (inRows == null || inRows.length === 0) {
			return source;
		}
		const map: Map<RevokedRowData, true> = new Map();
		const merged: Array<RowData> = [];
		source.forEach(row => {
			const revoked = ERO.revoke(row);
			if (!map.has(revoked)) {
				map.set(revoked, true);
				merged.push(row);
			}
		});
		inRows.forEach(row => {
			const revoked = ERO.revoke(row);
			if (!map.has(revoked)) {
				map.set(revoked, true);
				merged.push(row);
			}
		});
		return merged;
	}

	/**
	 * pick out given {@link outRows} from {@link source}, return new array
	 */
	private pickOutRows(source: Array<RowData>, outRows: Array<RowData>): Array<RowData> {
		if (outRows == null || outRows.length === 0) {
			return source;
		}
		const map = toRowMap(outRows);
		const outed: Array<RowData> = [];
		source.forEach(row => {
			const revoked = ERO.revoke(row);
			if (!map.has(revoked)) {
				map.set(revoked, true);
				outed.push(row);
			}
		});
		return outed;
	}

	setAllRows(rows: Array<RowData>) {
		this.allRows = rows;
		this.allRowMap = toRowMap(rows, row => row);
	}

	private buildToRenderRowMap() {
		const map = new Map<RevokedRowData, true>();
		this.lastRenderedRows.forEach(row => map.set(ERO.revoke(row), true));
		this.addedRows.forEach(row => map.set(ERO.revoke(row), true));
		this.toRenderRowMap = map;
	}

	setLastRendered(rows: Array<RowData>, rowIndexOffset: number) {
		this.lastRenderedRows = rows;
		this.buildToRenderRowMap();
		this.lastRenderedRowIndexOffset = rowIndexOffset;
	}

	isInflight(): boolean {
		return this.inflight;
	}

	/**
	 * add new rows, inflight status change to true
	 */
	addRows(rows: Array<RowData>) {
		if (rows == null || rows.length === 0) {
			return;
		}

		this.addedRows = this.mergeRows(this.addedRows, rows);
		this.buildToRenderRowMap();
		this.inflight = true;
	}

	/**
	 * remove existing rows (could be {@link #addedRows}), inflight status change to true
	 */
	removeRows(rows: Array<RowData>) {
		if (rows == null || rows.length === 0) {
			return;
		}

		// maybe the added rows are removed
		this.addedRows = this.pickOutRows(this.addedRows, rows);
		this.buildToRenderRowMap();
		// add to removed rows anyway
		this.removedRows = this.mergeRows(this.removedRows, rows);
		this.inflight = true;
	}

	/**
	 * force landing, clear the inflight status and added/removed rows
	 * table body will be repainted in standard mode
	 */
	clearInflightAddedAndRemoved() {
		this.inflight = false;
		this.addedRows = [];
		this.buildToRenderRowMap();
		this.removedRows = [];
	}

	getRowsOfRemoveQueue(acrossPagesRemoveQueue: boolean): Array<RevokedRowData> {
		const existsRowMap = acrossPagesRemoveQueue ? this.allRowMap : this.toRenderRowMap;
		this.removeRowsQueue = this.removeRowsQueue.filter(row => existsRowMap.has(ERO.revoke(row)));
		this.removeRowQueueMap = toRowMap(this.removeRowsQueue);
		return this.removeRowsQueue;
	}

	isRowInRemoveQueue(row: RowData, acrossPagesRemoveQueue: boolean): boolean {
		const existsRowMap = acrossPagesRemoveQueue ? this.allRowMap : this.toRenderRowMap;
		const revoked = ERO.revoke(row);
		return existsRowMap.has(revoked) && this.removeRowQueueMap.has(revoked);
	}

	addIntoRemoveQueue(rows: Array<RowData>) {
		this.removeRowsQueue = this.mergeRows(this.removeRowsQueue, rows);
		this.removeRowQueueMap = toRowMap(this.removeRowsQueue);
	}

	removeFromRemoveQueue(rows: Array<RowData>) {
		this.removeRowsQueue = this.pickOutRows(this.removeRowsQueue, rows);
		this.removeRowQueueMap = toRowMap(this.removeRowsQueue);
	}

	/**
	 * get rows by given category
	 */
	getRowsOfCategory(name: string): Array<RowData> {
		return this.categorizedRows.get(name)?.[0] ?? [];
	}

	/**
	 * check given row is in given category or not
	 */
	isRowInCategory(row: RowData, name: string): boolean {
		return this.categorizedRows.get(name)?.[1]?.has(ERO.revoke(row)) ?? false;
	}

	/**
	 * add the given rows into given category
	 */
	addIntoCategory(name: string, rows: Array<RowData>) {
		if (rows == null || rows.length === 0) {
			return;
		}

		const existsRows = this.categorizedRows.get(name);
		if (existsRows == null) {
			this.categorizedRows.set(name, [rows, toRowMap(rows)]);
		} else {
			const newRows = this.mergeRows(existsRows[0], rows);
			this.categorizedRows.set(name, [newRows, toRowMap(newRows)]);
		}
	}

	/**
	 * remove the given rows from given category
	 */
	removeFromCategory(name: string, rows: Array<RowData>) {
		if (rows == null || rows.length === 0) {
			return;
		}

		const existsRows = this.categorizedRows.get(name);
		if (existsRows != null) {
			const outedRows = this.pickOutRows(existsRows[0], rows);
			if (outedRows.length === 0) {
				this.categorizedRows.delete(name);
			} else {
				this.categorizedRows.set(name, [outedRows, toRowMap(outedRows)]);
			}
		}
	}

	/**
	 * clear categorized rows by given name.
	 * or clear all when name not given.
	 */
	clearCategory(name?: string) {
		if (name == null) {
			this.categorizedRows.clear();
		} else {
			this.categorizedRows.delete(name);
		}
	}

	/**
	 * compute the rows to render for now
	 * is [last rendered] - [removed] + [added]
	 */
	computeToRenderRows(): Array<RowData> {
		const removeRowMap = toRowMap(this.removedRows);
		return [
			...this.lastRenderedRows.filter(row => !removeRowMap.has(ERO.revoke(row))),
			...this.addedRows.map(row => {
				const revoked = ERO.revoke(row);
				if (!removeRowMap.has(revoked)) {
					return this.allRowMap.get(revoked);
				} else {
					return null;
				}
			}).filter(x => x != null)
		];
	};

	/**
	 * get last rendered row index offset
	 */
	getLastRenderedRowIndexOffset(): number {
		return this.lastRenderedRowIndexOffset;
	}
}

export const HxTableBody =
	<T extends object, PT extends object = T>(props: HxTableBodyProps<T, PT>) => {
		const {
			$model, $field,
			rowIndex, nestedRowHover, nestedRowIndependentHover,
			columnGridLines, rowGridLines, stripeRow,
			ignoreHeaders, columns,
			fixedStartColumns, fixedEndColumns,
			renderAsForm, pagination, renderPrepare, acrossPagesRemoveQueue, noDataKey
		} = props;

		const context = useHxContext();
		const tableContext = useHxTable();
		const tableBodyContext = useHxTableBody();
		const rowDataIdRef = useFuncResultRef(createRowDataIdRef);
		const bodyStartRef = useRef<HTMLDivElement>(null);
		const interimRef = useFuncResultRef(HxTableBodyInterimRef.create);
		const [state, setState] = useState<HxTableBodyState>({
			initialized: false, headerColumnCount: 0, headerRowCount: 0
		});
		useEffect(() => {
			const onLayoutInitialized = (layout: HxTableLayout) => {
				// no matter where triggers, clear the interim rows, recover to standard mode
				interimRef.current.clearInflightAddedAndRemoved();
				setState(state => {
					return {
						...state,
						initialized: true,
						headerColumnCount: layout.headerColumnCount, headerRowCount: layout.headerRowCount,
						cells: layout.columns, columnCount: layout.columnColumnCount, rowCount: layout.columnRowCount
					};
				});
			};
			const onDataChanged = (restoreScroll?: boolean) => {
				// no matter where triggers, clear the interim rows, recover to standard mode
				interimRef.current.clearInflightAddedAndRemoved();
				context.forceUpdate();
				if (restoreScroll) {
					// only page changes ask to restore the scroll position; filter / sort / fuzzy
					// do not, their result sets usually change in place and the position stays meaningful
					let times = 0;
					const restore = () => {
						if (bodyStartRef.current != null) {
							const parent = bodyStartRef.current.parentElement;
							if (parent != null) {
								// 0 is the inline-start in both directions: RTL reports scrollLeft
								// as a negative range ending at 0, so this works for LTR and RTL
								parent.scrollTop = 0;
								parent.scrollLeft = 0;
							}
						} else if (times < 5) {
							// the body start marker is mounted on every body render (data or no data),
							// so this retry only guards the event arriving before the first body render;
							// it is bounded so a missing marker never requests frames forever
							times++;
							window.requestAnimationFrame(restore);
						}
					};
					restore();
				}
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onAddRows = (rows: Array<any>) => {
				interimRef.current.setAllRows(getAllData($model, $field, renderAsForm));
				interimRef.current.addRows(rows);
				context.forceUpdate();
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onRemoveRows = (rows: Array<any>) => {
				interimRef.current.setAllRows(getAllData($model, $field, renderAsForm));
				interimRef.current.removeRows(rows);
				context.forceUpdate();
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onSelectToRemove = (rows: Array<any>, selected: boolean) => {
				if (selected) {
					interimRef.current.addIntoRemoveQueue(rows);
				} else {
					interimRef.current.removeFromRemoveQueue(rows);
				}
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onAskSelectedRemoveRows = (callback: (rows: Array<any>) => void) => {
				callback(interimRef.current.getRowsOfRemoveQueue(acrossPagesRemoveQueue));
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onAskIfRowIsSelectedToRemove = (row: any, callback: (selected: boolean) => void) => {
				callback(interimRef.current.isRowInRemoveQueue(row, acrossPagesRemoveQueue));
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onSelectToCategory = (rows: Array<any>, name: string, selected: boolean) => {
				if (selected) {
					interimRef.current.addIntoCategory(name, rows);
				} else {
					interimRef.current.removeFromCategory(name, rows);
				}
			};
			const onClearRowsOfCategory = (name?: string) => {
				interimRef.current.clearCategory(name);
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onAskSelectedRowsOfCategory = (name: string, callback: (rows: Array<any>) => void) => {
				callback(interimRef.current.getRowsOfCategory(name));
			};
			const onAskIfRowIsSelectedToCategory = (row: RowData, name: string, callback: (selected: boolean) => void) => {
				callback(interimRef.current.isRowInCategory(row, name));
			};
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const onAskRenderedRows = (callback: (rows: Array<any>) => void) => {
				callback(interimRef.current.computeToRenderRows());
			};

			tableContext.onLayoutInitialized(onLayoutInitialized);
			tableContext.onDataChanged(onDataChanged);
			tableContext.onAddRows(onAddRows);
			tableContext.onRemoveRows(onRemoveRows);
			tableContext.onSelectToRemove(onSelectToRemove);
			tableContext.onAskSelectedToRemoveRows(onAskSelectedRemoveRows);
			tableContext.onAskIfRowIsSelectedToRemove(onAskIfRowIsSelectedToRemove);
			tableContext.onSelectToCategory(onSelectToCategory);
			tableContext.onClearRowsOfCategory(onClearRowsOfCategory);
			tableContext.onAskSelectedRowsOfCategory(onAskSelectedRowsOfCategory);
			tableContext.onAskIfRowIsSelectedToCategory(onAskIfRowIsSelectedToCategory);
			tableContext.onAskRenderedRows(onAskRenderedRows);

			return () => {
				tableContext.offLayoutInitialized(onLayoutInitialized);
				tableContext.offDataChanged(onDataChanged);
				tableContext.offAddRows(onAddRows);
				tableContext.offRemoveRows(onRemoveRows);
				tableContext.offSelectToRemove(onSelectToRemove);
				tableContext.offAskSelectedToRemoveRows(onAskSelectedRemoveRows);
				tableContext.offAskIfRowIsSelectedToRemove(onAskIfRowIsSelectedToRemove);
				tableContext.offSelectToCategory(onSelectToCategory);
				tableContext.offClearRowsOfCategory(onClearRowsOfCategory);
				tableContext.offAskSelectedRowsOfCategory(onAskSelectedRowsOfCategory);
				tableContext.offAskIfRowIsSelectedToCategory(onAskIfRowIsSelectedToCategory);
				tableContext.offAskRenderedRows(onAskRenderedRows);
			};
		}, [$model, $field, renderAsForm, pagination, acrossPagesRemoveQueue, interimRef, tableContext, context]);
		useEffect(() => {
			if (!state.initialized) {
				return;
			}
			tableContext.contentLayout();
		});
		useHxHierarchyBound(bodyStartRef);

		if (!state.initialized) {
			return (void 0);
		}

		interface Rendering {
			hasData: boolean;
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			rows: Array<any>;
			rowIndexOffset: number;
		}

		const rendering: Rendering = {
			hasData: false,
			rows: [],
			rowIndexOffset: 0
		};

		const allRows: Array<RowData> = getAllData($model, $field, renderAsForm);
		interimRef.current.setAllRows(allRows);

		if (interimRef.current.isInflight()) {
			rendering.rows = interimRef.current.computeToRenderRows();
			rendering.rowIndexOffset = interimRef.current.getLastRenderedRowIndexOffset();
			rendering.hasData = rendering.rows.length !== 0;
		} else {
			rendering.rows = allRows;
			rendering.hasData = rendering.rows.length !== 0;

			if (renderPrepare != null) {
				// it is the second round rendering, so criteria monitors were registered
				// see the "state.initialized" check above, that is the first round rendering, which the criteria monitors are not registered yet.
				tableContext.askCriteria((criteria) => {
					rendering.rows = renderPrepare($model, criteria, context);
					rendering.hasData = rendering.rows.length !== 0;
				});
			}

			if (pagination != null) {
				let mightBePreparedPagination: HxPaginationData | undefined = (void 0);
				tableContext.askCriteria((criteria) => {
					mightBePreparedPagination = criteria.pagination;
				});
				// eslint-disable-next-line prefer-const
				let {pageNumber, pageSize, totalItems, totalPages} = readPaginationData({
					...pagination,
					// the $model fallback is resolved here as well, the footer does the same
					$model: pagination.$model ?? $model,
					allowedPageSizes: pagination.allowedPageSizes ?? HxPaginationDefaults.allowedPageSizes
				}, context);
				// compare with the prepared pagination data
				if (mightBePreparedPagination != null) {
					const preparedPagination = mightBePreparedPagination as HxPaginationData;
					// keep page size with model
					preparedPagination.pageSize = pageSize;
					// should write to model if any of pageNumber/totalItems/totalPages is not same
					let shouldWrite = false;
					if (preparedPagination.pageNumber != null && pageNumber != preparedPagination.pageNumber) {
						pageNumber = preparedPagination.pageNumber;
						shouldWrite = true;
					}
					if (preparedPagination.totalItems != null && totalItems != preparedPagination.totalItems) {
						// no need to sync from prepared pagination
						shouldWrite = true;
					}
					if (preparedPagination.totalPages != null && totalPages != preparedPagination.totalPages) {
						// no need to sync from prepared pagination
						shouldWrite = true;
					}
					if (shouldWrite) {
						// write to model
						writePaginationData(preparedPagination, {
							...pagination,
							// the $model fallback is resolved here as well, the footer does the same
							$model: pagination.$model ?? $model,
							allowedPageSizes: pagination.allowedPageSizes ?? HxPaginationDefaults.allowedPageSizes
						}, context);
						window.requestAnimationFrame(() => {
							tableContext.repaintPagination();
						});
					}
				}

				let startIndex = (pageNumber - 1) * pageSize;
				if (rendering.rows.length <= startIndex) {
					pageNumber = Math.ceil(rendering.rows.length / pageSize);
					startIndex = (pageNumber - 1) * pageSize;
				}
				const endIndex = startIndex + pageSize;
				rendering.rows = rendering.rows.slice(startIndex, endIndex);
				rendering.rowIndexOffset = startIndex;
			}

			interimRef.current.setLastRendered(rendering.rows, rendering.rowIndexOffset);
		}

		const onMouseEnter = (ev: MouseEvent<HTMLDivElement>) => {
			if (renderAsForm) {
				return;
			}
			const targetEl = ev.currentTarget;
			const isTargetGroupCell = targetEl.hasAttribute('data-hx-table-body-group-cell');
			const isTargetNestedCell = targetEl.hasAttribute('data-hx-table-body-nested-cell');
			// const isTargetNestedRowOperatorCell = targetEl.hasAttribute('data-hx-table-nested-row-operator');
			// nested row operator cell is standard cell as well
			// const isTargetStdCell = !isTargetNestedCell && !isTargetGroupCell;
			const targetRowNumber = targetEl.getAttribute('data-hx-table-row-number');

			const tableContentEl = targetEl.parentElement;
			const firstHoveredEl = tableContentEl?.querySelector(':scope > div[data-hx-table-body-cell][data-hx-hover]');
			const hasHoveredCells = firstHoveredEl != null;
			// const isHoveredGroupCell = firstHoveredEl?.hasAttribute('data-hx-table-body-group-cell') ?? false;
			// const isHoveredNestedCell = firstHoveredEl?.hasAttribute('data-hx-table-body-nested-cell') ?? false;
			// const isHoveredNestedRowOperatorCell = firstHoveredEl?.hasAttribute('data-hx-table-nested-row-operator') ?? false;
			// nested row operator cell is standard cell as well
			// const isHoveredStdCell = hasHoveredCells && !isHoveredGroupCell && !isHoveredNestedCell;
			const hoveredRowNumber = firstHoveredEl?.getAttribute('data-hx-table-row-number') ?? '';

			const toHoverSelectorPrefix = `:scope > div[data-hx-table-body-cell][data-hx-table-row-number="${targetRowNumber}"]`;
			let toHoverSelector: string;
			if (isTargetGroupCell) {
				// target is group cell, hover group cells only
				toHoverSelector = `${toHoverSelectorPrefix}[data-hx-table-body-group-cell]`;
			} else if (!nestedRowIndependentHover) {
				// target is standard cell or nested cell, and show their hover state together
				if (nestedRowHover) {
					// hover standard cells and nested cell, which means all cells but group cells
					toHoverSelector = `${toHoverSelectorPrefix}:not([data-hx-table-body-group-cell])`;
				} else {
					// hover standard cells only
					toHoverSelector = `${toHoverSelectorPrefix}:not([data-hx-table-body-group-cell]):not([data-hx-table-body-nested-cell])`;
				}
			} else if (isTargetNestedCell) {
				// target is nested cell
				if (nestedRowHover) {
					// hover nested row operator cell and nested cell
					toHoverSelector = `${toHoverSelectorPrefix}[data-hx-table-body-nested-cell], ${toHoverSelectorPrefix}[data-hx-table-nested-row-operator]`;
				} else {
					// hover standard cells only
					toHoverSelector = `${toHoverSelectorPrefix}:not([data-hx-table-body-group-cell]):not([data-hx-table-body-nested-cell])`;
				}
			} else {
				// target is standard cell, hover standard cells only
				toHoverSelector = `${toHoverSelectorPrefix}:not([data-hx-table-body-group-cell]):not([data-hx-table-body-nested-cell])`;
			}
			tableContentEl?.querySelectorAll(toHoverSelector).forEach(el => el.setAttribute('data-hx-hover', ''));

			const deHoverSelectorPrefix = `:scope > div[data-hx-table-body-cell][data-hx-hover][data-hx-table-row-number="${hoveredRowNumber}"]`;
			let toDeHoverSelector: string | undefined = (void 0);
			if (!hasHoveredCells) {
				// no hovered cell, do nothing
			} else if (hoveredRowNumber !== targetRowNumber) {
				toDeHoverSelector = deHoverSelectorPrefix;
			} else if (isTargetGroupCell) {
				// target is group cell, de-hover standard cells and nested cell, which means all cells but group cells
				toDeHoverSelector = `${deHoverSelectorPrefix}:not([data-hx-table-body-group-cell])`;
			} else if (!nestedRowIndependentHover) {
				// target is standard cell or nested cell, and show their hover state together,
				if (nestedRowHover) {
					// de-hover group cells only
					toDeHoverSelector = `${deHoverSelectorPrefix}[data-hx-table-body-group-cell]`;
				} else {
					// de-hover nested cell and group cells
					toDeHoverSelector = `${deHoverSelectorPrefix}[data-hx-table-body-nested-cell], ${deHoverSelectorPrefix}[data-hx-table-body-group-cell]`;
				}
			} else if (isTargetNestedCell) {
				// target is nested cell
				if (nestedRowHover) {
					// de-hover all standard cells but nested row operator cell, and de-hover group cells
					toDeHoverSelector = `${deHoverSelectorPrefix}:not([data-hx-table-body-nested-cell]):not([data-hx-table-nested-row-operator])`;
				} else {
					// de-hover nested cell and group cells
					toDeHoverSelector = `${deHoverSelectorPrefix}[data-hx-table-body-nested-cell], ${deHoverSelectorPrefix}[data-hx-table-body-group-cell]`;
				}
			} else {
				// target is standard cell, de-hover nested cell and group cells
				toDeHoverSelector = `${deHoverSelectorPrefix}[data-hx-table-body-nested-cell], ${deHoverSelectorPrefix}[data-hx-table-body-group-cell]`;
			}
			if (toDeHoverSelector != null) {
				tableContentEl?.querySelectorAll(toDeHoverSelector).forEach(el => el.removeAttribute('data-hx-hover'));
			}
		};
		const onMouseLeave = (ev: MouseEvent<HTMLDivElement>) => {
			if (renderAsForm) {
				return;
			}
			const target = ev.currentTarget;

			// clear hover status from this body row when
			// - current hovered element not exists
			// - current hovered element not within any table body cell
			// - current hovered element not in same table with this cell
			const hoveredElement = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('div[data-hx-table-body-cell]');
			if (hoveredElement == null || hoveredElement.parentElement != target.parentElement) {
				target.parentElement
					?.querySelectorAll(`:scope > div[data-hx-table-body-cell]`)
					?.forEach(cell => cell.removeAttribute('data-hx-hover'));
			}
		};

		rowDataIdRef.current.redress(rendering.rows);

		if (!rendering.hasData) {
			// clear the nested cells expanding state
			tableBodyContext.clearNestedRowExpansionState();

			const [startCol, endCol, colCss] = computeCellColumnCssProperty(1, state.headerColumnCount);
			const [startRow, endRow, rowCss] = computeCellRowCssProperty(ignoreHeaders ? 1 : (state.headerRowCount + 1), 1);

			const rowOffset = ignoreHeaders ? 0 : state.headerRowCount;

			return <>
				<div data-hx-table-body="start" ref={bodyStartRef}/>
				<HxTableBodyRowProvider data={(void 0)} hasNestedCell={false} arrayRowIndex={0}
				                        bodyStartRef={bodyStartRef}>
					<HxTableBodyNoDataRow startCol={startCol} endCol={endCol}
					                      startRow={startRow} endRow={endRow}
					                      colCss={colCss} rowCss={rowCss}
					                      paddingX={(state.cells?.[0] as HxTableComputedStdBodyCell)?.indent ?? HxTableDefaults.bodyCellIndent}
					                      columnGridLines={columnGridLines} rowGridLines={rowGridLines}
					                      stripeRow={stripeRow}
					                      onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
					                      noDataKey={noDataKey}/>
				</HxTableBodyRowProvider>
				<div data-hx-table-body="end"
				     data-hx-table-body-start-column={startCol} data-hx-table-body-end-column={endCol}
				     data-hx-table-body-start-row={rowOffset + startRow}
				     data-hx-table-body-end-row={rowOffset + endRow}/>
			</>;
		} else {
			// redress the nested cells expanding state
			tableBodyContext.redressNestedRowExpansionState(rendering.rows);

			const lastFixedColumnToLeft = fixedStartColumns ?? 0;
			const firstFixedColumnToRight = fixedEndColumns == null ? Infinity : (state.headerColumnCount - fixedEndColumns + 1);
			const startRowOffset = ignoreHeaders ? 0 : state.headerRowCount;
			let rowOffset = startRowOffset;
			let maxRow = rowOffset;
			let maxColumn = 0;

			return <>
				<div data-hx-table-body="start" ref={bodyStartRef}/>
				{rendering.rows.map((rowData, arrayRowIndex) => {
					// get cells from state, if computed already
					let cells = state.cells;
					let rowCount = state.rowCount;
					if (cells == null) {
						// or compute for each row if given "columns" is a function
						const computed = computeBodyCells((columns as HxTableColumnCellsFunc)($model, rendering.rows, rowData, arrayRowIndex), {
							rowIndex
						});
						cells = computed.cells;
						// columnCount = computed.columnCount;
						rowCount = computed.rowCount;
					}
					const currentRowOffset = rowOffset;
					rowOffset += rowCount ?? 0;
					const evenRow = arrayRowIndex % 2 === 1;
					const lastRow = arrayRowIndex === rendering.rows.length - 1;

					const cellsForRow = cells.map(cell => {
						const [startCol, endCol, colCss] = computeCellColumnCssProperty(cell.col, cell.cols);
						maxColumn = Math.max(maxColumn, endCol);
						const [startRow, endRow, rowCss] = computeCellRowCssProperty(currentRowOffset + cell.row, cell.rows);
						maxRow = Math.max(maxRow, endRow);
						return {
							cell, rowCss, colCss,
							startRow, endRow, startCol, endCol
						};
					});
					const hasNestedCell = cells.some(cell => (cell as HxTableComputedNestedBodyCell).nested);

					return <HxTableBodyRowProvider data={rowData} hasNestedCell={hasNestedCell}
					                               arrayRowIndex={arrayRowIndex} bodyStartRef={bodyStartRef}
					                               key={`${arrayRowIndex}-${rowDataIdRef.current.get(rowData)}`}>
						<HxTableBodyRow data={rowData} cells={cellsForRow}
						                arrayRowIndex={arrayRowIndex} rowIndexOffset={rendering.rowIndexOffset}
						                evenRow={evenRow} lastRow={lastRow}
						                lastFixedColumnToLeft={lastFixedColumnToLeft}
						                firstFixedColumnToRight={firstFixedColumnToRight}
						                columnGridLines={columnGridLines} rowGridLines={rowGridLines}
						                stripeRow={stripeRow}
						                onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}/>
					</HxTableBodyRowProvider>;
				})}
				<div data-hx-table-body="end"
				     data-hx-table-body-start-column={maxColumn > 0 ? 1 : 0}
				     data-hx-table-body-end-column={maxColumn}
				     data-hx-table-body-start-row={maxRow > startRowOffset ? (startRowOffset + 1) : startRowOffset}
				     data-hx-table-body-end-row={maxRow}/>
			</>;
		}
	};
