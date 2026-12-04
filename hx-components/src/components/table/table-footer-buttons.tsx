import {ERO} from '@hx/data';
// @ts-expect-error import React
import React, {isValidElement} from 'react';
import {DOMUtils, HxConsole} from '../../utils';
import {HxButton} from '../button';
import {HxCompactButtonBar} from '../button-bar';
import {HxFlex} from '../flex';
import {HxTableDefaults} from './defaults';
import {useHxTable} from './table-provider';
import type {HxTableProps} from './types';

export type HxTableFooterButtonsProps<T extends object, PT extends object = T> =
	Pick<HxTableProps<T, PT>, | '$model' | '$field' | 'renderAsForm' | 'buttons' | 'footerLayout'>;

export const HxTableFooterButtons =
	<T extends object, PT extends object = T>(props: HxTableFooterButtonsProps<T, PT>) => {
		const {
			$model, $field, renderAsForm,
			buttons: {
				addInlineRow, addInlineRowKey = HxTableDefaults.addInlineRowKey,
				removeSelectedRows, removeSelectedRowsKey = HxTableDefaults.removeSelectedRowsKey,
				removeRenderedRows, removeRenderedRowsKey = HxTableDefaults.removeRenderedRowsKey,
				removeAllRows, removeAllRowsKey = HxTableDefaults.removeAllRowsKey,
				custom
			} = {},
			footerLayout
		} = props;

		const tableContext = useHxTable();

		const hasPredefinedButtons = [
			addInlineRow === true || typeof addInlineRow === 'function',
			removeSelectedRows, removeRenderedRows, removeAllRows
		].filter(x => x === true).length > 0;
		const hasCustomPart = custom != null && (
			(typeof custom === 'string' && custom.length !== 0)
			|| (Array.isArray(custom) && custom.length !== 0)
			|| isValidElement(custom)
		);
		const hasButtons = hasPredefinedButtons || hasCustomPart;
		if (!hasButtons) {
			return (void 0);
		}

		const onAddInlineRowClick = async () => {
			let data = ERO.getValue($model, $field);
			if (renderAsForm) {
				if (data != null && !Array.isArray(data)) {
					HxConsole.error('Cannot add inline row when render as form and data value is not an array.');
					return;
				}
			}
			const newRow = typeof addInlineRow === 'function' ? addInlineRow() : {};
			// data must be undefined/null/array
			data = data == null ? [newRow] : [...data, newRow];
			ERO.setValueSilent($model, $field, data, 'mute-all');
			// make sure data is reactive object
			data = ERO.getValue($model, $field);
			// use the reactive row object to trigger add rows event
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			tableContext.addRows([data[(data as Array<any>).length - 1]]);
		};

		const toRowMap = (
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			rows: Array<any>
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
		): Map<any, true> => {
			return rows.reduce((map, row) => {
				map.set(ERO.revoke(row), true);
				return map;
			}, new Map());
		};
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const removeRowsFromModel = (rows: Array<any>): boolean => {
			if (rows == null || rows.length === 0) {
				return false;
			}
			let data = ERO.getValue($model, $field);
			if (renderAsForm) {
				if (data != null && !Array.isArray(data)) {
					HxConsole.error('Cannot remove row when render as form and data value is not an array.');
					return false;
				}
			}
			// data must be undefined/null/array
			const toRemoveRowMap = toRowMap(rows);
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			data = data == null ? (void 0) : (data as Array<any>).filter(row => !toRemoveRowMap.has(ERO.revoke(row)));
			if (data?.length === 0) {
				data = (void 0);
			}
			ERO.setValueSilent($model, $field, data, 'mute-all');
			return true;
		};

		const onRemoveSelectedRowsClick = async () => {
			tableContext.askRenderedRows(renderedRows => {
				// selected rows might be across pages, catch the rendered rows first
				tableContext.askSelectedToRemoveRows(rows => {
					if (removeRowsFromModel(rows)) {
						// if the removed rows has any beyonds the rendered rows,
						// trigger the table body repaint.
						// otherwise first the remove rows event
						const renderedRowMap = toRowMap(renderedRows);
						if (rows.some(row => !renderedRowMap.has(ERO.revoke(row)))) {
							tableContext.refreshData((dataSynchronized, error) => {
								if (dataSynchronized && error == null) {
									tableContext.dataChanged(true);
								} else {
									// fallback to first remove rows event
									tableContext.removeRows(rows);
								}
							});
						} else {
							tableContext.removeRows(rows);
						}
					}
				});
			});
		};
		const onRemoveRenderedRowsClick = async () => {
			tableContext.askRenderedRows(rows => {
				if (removeRowsFromModel(rows)) {
					tableContext.removeRows(rows);
				}
			});
		};
		const onRemoveAllRowsClick = async () => {
			const data = ERO.getValue($model, $field);
			if (renderAsForm) {
				if (data != null && !Array.isArray(data)) {
					HxConsole.error('Cannot remove row when render as form and data value is not an array.');
					return;
				}
			}

			ERO.setValueSilent($model, $field, (void 0), 'mute-all');
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			tableContext.refreshData((_dataSynchronized, _error) => {
				// trigger anyway
				tableContext.dataChanged(true);
			});
		};

		const atEnd = footerLayout === 'page-start';
		const shouldUseButtonBar = [
			addInlineRow === true || typeof addInlineRow === 'function',
			removeSelectedRows, removeRenderedRows, removeAllRows
		].filter(x => x === true).length > 1;
		const predefinedButtons = [
			(addInlineRow === true || typeof addInlineRow === 'function')
				? <HxButton $model={$model} text={addInlineRowKey} color="primary"
				            onClick={onAddInlineRowClick} key="add-inline-row"/>
				: (void 0),
			removeSelectedRows
				? <HxButton $model={$model} text={removeSelectedRowsKey} color="danger"
				            onClick={onRemoveSelectedRowsClick} key="remove-selected-row"/>
				: (void 0),
			removeRenderedRows
				? <HxButton $model={$model} text={removeRenderedRowsKey} color="danger"
				            onClick={onRemoveRenderedRowsClick} key="remove-rendered-row"/>
				: (void 0),
			removeAllRows
				? <HxButton $model={$model} text={removeAllRowsKey} color="danger"
				            onClick={onRemoveAllRowsClick} key="remove-all-row"/>
				: (void 0)
		].filter(x => x != null);
		if (atEnd) {
			return <HxFlex $model={$model} gCol={3}>
				{DOMUtils.interposeToChildren({$model}, custom)}
				{shouldUseButtonBar
					? <HxCompactButtonBar leading={predefinedButtons.reverse()}/>
					: predefinedButtons}
			</HxFlex>;
		} else {
			return <HxFlex $model={$model} gCol={1}>
				{shouldUseButtonBar
					? <HxCompactButtonBar leading={predefinedButtons}/>
					: predefinedButtons}
				{DOMUtils.interposeToChildren({$model}, custom)}
			</HxFlex>;
		}
	};
