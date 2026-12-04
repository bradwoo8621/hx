import {ERO, type ReactiveRoot} from '@hx/data';
// @ts-expect-error import React
import React, {type MutableRefObject, useEffect, useState} from 'react';
import {useHxContext} from '../../contexts';
import {useFuncResultRef} from '../../hooks';
import {HxCheckbox} from '../checkbox';
import {type HxTableBodyRowContext, useHxTableBodyRow} from './table-body-row-provider';
import {type HxTableContext, useHxTable} from './table-provider';

interface SelectToModelFuncs {
	checkSelected: (rowContext: HxTableBodyRowContext, callback: (selected: boolean) => void) => void;
	select: (rowContext: HxTableBodyRowContext, value: boolean) => void;
}

const useSelectToModel = (funcsRef: MutableRefObject<SelectToModelFuncs>) => {
	const context = useHxContext();
	const rowContext = useHxTableBodyRow();
	const modelRef = useFuncResultRef<ReactiveRoot & { value: boolean }>(() => ERO.reactive({value: false}));
	useEffect(() => {
		const $model = modelRef.current;
		const onValueChanged = () => {
			funcsRef.current.select(rowContext, $model.value);
		};
		ERO.on($model, 'value', onValueChanged);
		return () => {
			ERO.off($model, 'value', onValueChanged);
		};
	}, [modelRef, funcsRef, rowContext]);
	useEffect(() => {
		funcsRef.current.checkSelected(rowContext, (selected) => {
			// mute to avoid listener, to select to
			ERO.setValueSilent(modelRef.current, 'value', selected, 'mute-all');
			context.forceUpdate();
		});

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ERO.revoke(rowContext.rowData()), modelRef, funcsRef, context]);

	return {rowContext, modelRef};
};

/**
 * a checkbox to select/deselect row to remove queue
 */
export const HxTableRowSelectToRemoveQueue = () => {
	const funcsRef = useFuncResultRef<SelectToModelFuncs>(() => {
		return {
			checkSelected: (rowContext: HxTableBodyRowContext, callback: (selected: boolean) => void) => rowContext.isSelectedToRemove(callback),
			select: (rowContext: HxTableBodyRowContext, value: boolean) => rowContext.selectToRemove(value)
		};
	});
	const {modelRef} = useSelectToModel(funcsRef);

	// eslint-disable-next-line react-hooks/refs
	return <HxCheckbox $model={modelRef.current} $field="value"/>;
};

const createSelectToCategoryFuncs = (name: string) => {
	return {
		checkSelected: (rowContext: HxTableBodyRowContext, callback: (selected: boolean) => void) => rowContext.isSelectedToCategory(name, callback),
		select: (rowContext: HxTableBodyRowContext, value: boolean) => rowContext.selectToCategory(name, value)
	};
};

/**
 * a checkbox to select/deselect row to category
 */
export const HxTableRowSelectToCategory = (props: { name: string }) => {
	const {name} = props;

	const funcsRef = useFuncResultRef<SelectToModelFuncs>(() => createSelectToCategoryFuncs(name));
	// make it synchronized
	// eslint-disable-next-line react-hooks/refs
	funcsRef.current = createSelectToCategoryFuncs(name);
	const {modelRef} = useSelectToModel(funcsRef);

	// eslint-disable-next-line react-hooks/refs
	return <HxCheckbox $model={modelRef.current} $field="value"/>;
};

interface HeaderSelectToModelFuncs {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	askIfRowIsSelected: (tableContext: HxTableContext, row: any, callback: (selected: boolean) => void) => void;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	selectTo: (tableContext: HxTableContext, rows: Array<any>, selected: boolean) => void;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	askSelectedRows: (tableContext: HxTableContext, callback: (rows: Array<any>) => void) => void;
}

const useHeaderSelect = (funcsRef: MutableRefObject<HeaderSelectToModelFuncs>) => {
	const context = useHxContext();
	const tableContext = useHxTable();
	const modelRef = useFuncResultRef(() => ERO.reactive({value: false}));
	const [hasRow, setHasRow] = useState(false);

	useEffect(() => {
		const $model = modelRef.current;
		// select/deselect all
		const onValueChanged = () => {
			tableContext.askRenderedRows(rows => {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				const toSelectRows: Array<any> = [];
				const toSelect = $model.value;
				rows.map(row => {
					funcsRef.current.askIfRowIsSelected(tableContext, row, (selected) => {
						if (selected !== toSelect) {
							toSelectRows.push(row);
						}
					});
				});
				if (toSelectRows.length !== 0) {
					funcsRef.current.selectTo(tableContext, toSelectRows, toSelect);
				}
			});
		};
		ERO.on($model, 'value', onValueChanged);
		return () => {
			ERO.off($model, 'value', onValueChanged);
		};
	}, [modelRef, funcsRef, tableContext, context]);
	useEffect(() => {
		const refresh = () => context.forceUpdate();

		tableContext.onSelectToRemove(refresh);
		tableContext.onAddRows(refresh);
		tableContext.onRemoveRows(refresh);
		tableContext.onDataChanged(refresh);

		return () => {
			tableContext.offSelectToRemove(refresh);
			tableContext.offAddRows(refresh);
			tableContext.offRemoveRows(refresh);
			tableContext.offDataChanged(refresh);
		};
	}, [modelRef, tableContext, context]);
	useEffect(() => {
		// reset by other changed
		const $model = modelRef.current;
		let hasRenderedRows = false;
		tableContext.askRenderedRows(rendered => {
			hasRenderedRows = rendered.length !== 0;
			// same value will be bailed by react, don't worry
			// and will be combined to one painting if following force update invoked, since they are in same batch
			setHasRow(hasRenderedRows);
			if (!hasRenderedRows) {
				return;
			}
			funcsRef.current.askSelectedRows(tableContext, rows => {
				const selectedMap = new Set(rows.map(ERO.revoke));
				const all = rendered.every(row => selectedMap.has(ERO.revoke(row)));
				if ($model.value !== all) {
					ERO.setValueSilent($model, 'value', all, 'mute-all');
					context.forceUpdate();
				}
			});
		});
		if (!hasRenderedRows && $model.value) {
			ERO.setValueSilent($model, 'value', false, 'mute-all');
			context.forceUpdate();
		}
	});

	return {modelRef, hasRow};
};

/**
 * a checkbox to select/deselect rows in header to remove queue
 */
export const HxTableHeaderSelectToRemoveQueue = () => {
	const funcsRef = useFuncResultRef<HeaderSelectToModelFuncs>(() => {
		return {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			askIfRowIsSelected: (tableContext: HxTableContext, row: any, callback: (selected: boolean) => void) => {
				tableContext.askIfRowIsSelectedToRemove(row, callback);
			},
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			selectTo: (tableContext: HxTableContext, rows: Array<any>, selected: boolean) => {
				tableContext.selectToRemove(rows, selected);
			},
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			askSelectedRows: (tableContext: HxTableContext, callback: (rows: Array<any>) => void) => {
				tableContext.askSelectedToRemoveRows(callback);
			}
		};
	});
	const {modelRef, hasRow} = useHeaderSelect(funcsRef);

	if (!hasRow) {
		return (void 0);
	}

	// eslint-disable-next-line react-hooks/refs
	return <HxCheckbox $model={modelRef.current} $field="value"/>;
};

const createHeaderSelectToCategoryFuncs = (name: string) => {
	return {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		askIfRowIsSelected: (tableContext: HxTableContext, row: any, callback: (selected: boolean) => void) => {
			tableContext.askIfRowIsSelectedToCategory(row, name, callback);
		},
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		selectTo: (tableContext: HxTableContext, rows: Array<any>, selected: boolean) => {
			tableContext.selectToCategory(rows, name, selected);
		},
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		askSelectedRows: (tableContext: HxTableContext, callback: (rows: Array<any>) => void) => {
			tableContext.askSelectedRowsOfCategory(name, callback);
		}
	};
};

/**
 * a checkbox to select/deselect rows in header to category
 */
export const HxTableHeaderSelectToCategory = (props: { name: string }) => {
	const {name} = props;

	const funcsRef = useFuncResultRef<HeaderSelectToModelFuncs>(() => createHeaderSelectToCategoryFuncs(name));
	// make it synchronized
	// eslint-disable-next-line react-hooks/refs
	funcsRef.current = createHeaderSelectToCategoryFuncs(name);
	const {modelRef, hasRow} = useHeaderSelect(funcsRef);

	if (!hasRow) {
		return (void 0);
	}

	// eslint-disable-next-line react-hooks/refs
	return <HxCheckbox $model={modelRef.current} $field="value"/>;
};
