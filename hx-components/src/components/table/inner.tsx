import {ERO} from '@hx/data';
// @ts-expect-error import React
import React, {type ForwardedRef, forwardRef} from 'react';
import {useHxContext, useHxHierarchyBound} from '../../contexts';
import {useDataMonitor, useDualRef, usePropsToDomExpose} from '../../hooks';
import {HxDataPropToAttrValueComputer} from '../../utils';
import {HxTableDefaults} from './defaults';
import {HxTableBody, type HxTableBodyProps} from './table-body';
import {HxTableBodyProvider} from './table-body-provider';
import {HxTableContentLayout} from './table-content-layout';
import {HxTableCriteriaGuard, type HxTableCriteriaGuardProps} from './table-criteria-guard';
import {HxTableDataProcessor, type HxTableDataProcessorProps} from './table-data-processor';
import {HxTableFooter, type HxTableFooterProps} from './table-footer';
import {HxTableHeader, type HxTableHeaderProps} from './table-header';
import {HxTableLayout, type HxTableLayoutProps} from './table-layout';
import {HxTableToolbar, type HxTableToolbarProps} from './table-toolbar';
import type {HxTableProps} from './types';

export const HxTableInner =
	forwardRef(<T extends object, PT extends object = T>(props: HxTableProps<T, PT>, ref: ForwardedRef<HTMLDivElement>) => {
		const {
			$model, $field,
			columnGridLines = HxTableDefaults.columnGridLines,
			rowGridLines = HxTableDefaults.rowGridLines,
			stripeRow = HxTableDefaults.stripeRow,
			scrollHeight,
			rowIndex = HxTableDefaults.rowIndex,
			rowIndexMinWidth = Math.max(0, HxTableDefaults.rowIndexMinWidth),
			rowIndexMaxWidth = Math.max(0, HxTableDefaults.rowIndexMaxWidth),
			nestedRow,
			nestedRowOperatorWidth = Math.max(0, HxTableDefaults.nestedRowOperatorWidth),
			nestedRowHover = HxTableDefaults.nestedRowHover,
			nestedRowIndependentHover = HxTableDefaults.nestedRowIndependentHover,

			headers, columns, fixedStartColumns, fixedEndColumns,
			pagination, buttons, footerLayout = HxTableDefaults.footerLayout,
			sortColumns, filterColumns, fuzzyFilter,
			onCriteriaChanged, renderPrepare,
			renderAsForm, ignoreHeaders, acrossPagesRemoveQueue = HxTableDefaults.acrossPagesRemoveQueue,

			sortPopupZIndex, sortPopupGapToEdge, filterPopupZIndex, filterPopupGapToEdge,

			noDataKey = HxTableDefaults.noDataKey,
			fuzzyPlaceholderKey = HxTableDefaults.fuzzyPlaceholderKey,
			noSortColumnKey = HxTableDefaults.noSortColumnKey,
			addToSortKey = HxTableDefaults.addToSortKey,
			noMoreSortColumnKey = HxTableDefaults.noMoreSortColumnKey,
			sortPopupConfirmKey = HxTableDefaults.sortPopupConfirmKey,
			sortPopupCancelKey = HxTableDefaults.sortPopupCancelKey,
			sortPopupClearKey = HxTableDefaults.sortPopupClearKey,
			filterMatchKey = HxTableDefaults.filterMatchKey, filterNotMatchKey = HxTableDefaults.filterNotMatchKey,
			filterBetweenKey = HxTableDefaults.filterBetweenKey,
			filterNotBetweenKey = HxTableDefaults.filterNotBetweenKey,
			noFilterColumnKey = HxTableDefaults.noFilterColumnKey,
			filterMatchPlaceholderKey = HxTableDefaults.filterMatchPlaceholderKey,
			addToFilterKey = HxTableDefaults.addToFilterKey,
			noMoreFilterColumnKey = HxTableDefaults.noMoreFilterColumnKey,
			filterPopupConfirmKey = HxTableDefaults.filterPopupConfirmKey,
			filterPopupCancelKey = HxTableDefaults.filterPopupCancelKey,
			filterPopupClearKey = HxTableDefaults.filterPopupClearKey,
			clearCriteriaKey = HxTableDefaults.clearCriteriaKey,

			...rest
		} = props;

		const context = useHxContext();
		const {visible} = useDataMonitor(props);
		const containerRef = useDualRef(ref);
		useHxHierarchyBound(containerRef);

		let scrollable = false;
		let contentMaxHeight: string | undefined = (void 0);
		if (scrollHeight != null && scrollHeight > 0) {
			scrollable = true;
			contentMaxHeight = `${scrollHeight}px`;
		}
		const dataProcessorProps: HxTableDataProcessorProps<T, PT> = {
			$model, $field,
			pagination, sortColumns, filterColumns, fuzzyFilter, onCriteriaChanged
		};
		const toolbarProps: HxTableToolbarProps<T, PT> = {
			sortColumns, filterColumns, fuzzyFilter,
			sortPopupZIndex, sortPopupGapToEdge, filterPopupZIndex, filterPopupGapToEdge,
			fuzzyPlaceholderKey,
			noSortColumnKey, addToSortKey, noMoreSortColumnKey,
			sortPopupConfirmKey, sortPopupCancelKey, sortPopupClearKey,
			filterMatchKey, filterNotMatchKey, filterBetweenKey, filterNotBetweenKey,
			noFilterColumnKey, filterMatchPlaceholderKey, addToFilterKey, noMoreFilterColumnKey,
			filterPopupConfirmKey, filterPopupCancelKey, filterPopupClearKey,
			clearCriteriaKey
		};
		const layoutProps: HxTableLayoutProps<T> = {
			rowIndex, rowIndexMinWidth, rowIndexMaxWidth, nestedRow, nestedRowOperatorWidth,
			headers, columns
		};
		const headerProps: HxTableHeaderProps<T> = {
			columnGridLines,
			headers, fixedStartColumns, fixedEndColumns, ignoreHeaders, scrollable
		};
		const bodyProps: HxTableBodyProps<T, PT> = {
			$model, $field,
			rowIndex, nestedRowHover, nestedRowIndependentHover, columnGridLines, rowGridLines, stripeRow,
			columns, fixedStartColumns, fixedEndColumns, renderAsForm, ignoreHeaders,
			noDataKey,
			pagination, renderPrepare, acrossPagesRemoveQueue
		};
		const footerProps: HxTableFooterProps<T, PT> = {
			$model, $field, renderAsForm, pagination, buttons, footerLayout
		};
		const criteriaGuardProps: HxTableCriteriaGuardProps<T, PT> = {
			$model, $field,
			pagination, sortColumns, filterColumns, fuzzyFilter
		};

		// const $modelToChild = HxDataUtils.resolveChildModel($model, $field);
		const restProps = usePropsToDomExpose(rest, $model, context, {
			key: 'HxTable', default: HxTableDefaults, visible
		});
		const hasStickyCell = rowIndex || scrollable
			|| (fixedStartColumns != null && fixedStartColumns > 0)
			|| (fixedEndColumns != null && fixedEndColumns > 0);

		return <div {...restProps}
		            data-hx-table=""
		            data-hx-model-path={ERO.loosePathOf($model, $field)}
		            ref={containerRef}>
			{/* renders first: it registers the criteria listeners in its effect, every criteria consumer below asks on mount */}
			<HxTableDataProcessor {...dataProcessorProps}/>
			<HxTableToolbar {...toolbarProps}/>
			<div data-hx-table-content=""
			     data-hx-table-content-sticky={hasStickyCell ? '' : (void 0)}
			     data-hx-table-content-v-scroll={scrollable ? '' : (void 0)}
			     style={{maxHeight: contentMaxHeight}}>
				<HxTableContentLayout/>
				<HxTableHeader {...headerProps}/>
				<HxTableBodyProvider>
					<HxTableBody {...bodyProps}/>
				</HxTableBodyProvider>
			</div>
			<HxTableFooter {...footerProps}/>
			{/* must render after the data processor: it asks for criteria and defs on mount; its order against the layout does not matter */}
			<HxTableCriteriaGuard {...criteriaGuardProps}/>
			{/* must at bottom, will compute layout and notify others */}
			<HxTableLayout {...layoutProps}/>
		</div>;
	});
HxTableInner.displayName = 'HxTableInner';

HxDataPropToAttrValueComputer.create('HxTable').and('color').register();
