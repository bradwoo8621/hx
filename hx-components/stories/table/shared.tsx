import {ERO} from '@hx/data';
// @ts-expect-error import React
import React, {type MutableRefObject, type ReactNode, useEffect, useState} from 'react';
import {
	HxLabel,
	HxTableHeaderSelectToRemoveQueue,
	HxTableRowSelectToRemoveQueue,
	type HxObject,
	type HxTableButtonsProps,
	type HxTableColumnCells,
	type HxTableHeaderCells,
	type HxTableOnCriteriaChanged,
	type HxTablePaginationProps,
	type HxTableProps
} from '../../src';

export type RowOperationArgs = HxTableProps<RowModel>;

export interface Employee {
	id: string;
	name: string;
	age: number;
	department: string;
	score: number;
}

export interface PaginationState {
	pageNumber: number;
	pageSize: number;
	totalPages: number;
	totalItems: number;
}

export interface RowModel {
	rows?: Array<Employee>;
	pagination?: PaginationState;
}

const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Edsger Dijkstra', 'Margaret Hamilton'];
const departments = ['Engineering', 'Design', 'Marketing'];

// eslint-disable-next-line react-refresh/only-export-components
export const createEmployees = (count: number): Array<Employee> => {
	return Array.from({length: count}, (_, index) => {
		return {
			id: `ID-${String(index + 1).padStart(5, '0')}`,
			name: names[index % names.length],
			age: 24 + ((index * 7) % 30),
			department: departments[index % departments.length],
			score: 70 + ((index * 11) % 30)
		};
	});
};

// eslint-disable-next-line react-refresh/only-export-components
export const headers: HxTableHeaderCells = [
	{title: '', width: 48},
	{title: 'ID', width: 100},
	{title: 'Name', width: 180},
	{title: 'Age', width: 80},
	{title: 'Department', width: 160}
];

/**
 * The standard headers with a select-all checkbox in the selection column header.
 * The header checkbox covers the rows of the current page.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const headersWithSelectAll: HxTableHeaderCells = [
	{...headers[0], title: <HxTableHeaderSelectToRemoveQueue/>},
	...headers.slice(1)
];

// eslint-disable-next-line react-refresh/only-export-components
export const columns: HxTableColumnCells = [
	{content: <HxTableRowSelectToRemoveQueue/>},
	{content: <HxLabel $field="id"/>},
	{content: <HxLabel $field="name"/>},
	{content: <HxLabel $field="age"/>},
	{content: <HxLabel $field="department"/>}
];

let addedRowSequence = 0;

/**
 * Creates a clearly labeled row for the Add button, so repeated adds stay
 * distinguishable in the table and in the model preview.
 */
const createNumberedRow = (): Employee => {
	addedRowSequence += 1;
	return {
		id: `NEW-${String(addedRowSequence).padStart(5, '0')}`,
		name: `New Row ${addedRowSequence}`,
		age: 0,
		department: 'New',
		score: 0
	};
};

// eslint-disable-next-line react-refresh/only-export-components
export const allButtons: HxTableButtonsProps = {
	addInlineRow: createNumberedRow,
	removeSelectedRows: true,
	removeRenderedRows: true,
	removeAllRows: true
};

// eslint-disable-next-line react-refresh/only-export-components
export const createModel = (rows: Array<Employee>): HxObject<RowModel> => {
	return ERO.reactive<RowModel>({rows});
};

// eslint-disable-next-line react-refresh/only-export-components
export const createPaginatedModel = (rows: Array<Employee>, pageSize: number = 5): HxObject<RowModel> => {
	return ERO.reactive<RowModel>({
		rows,
		pagination: {
			pageNumber: 1, pageSize,
			totalItems: rows.length,
			totalPages: Math.max(1, Math.ceil(rows.length / pageSize))
		}
	});
};

// eslint-disable-next-line react-refresh/only-export-components
export const createPagination = (model: HxObject<RowModel>): HxTablePaginationProps<RowModel> => {
	return {$model: model, $field: 'pagination', allowedPageSizes: [5, 10]};
};

/**
 * The fake fetch hook of the server stories: reports the criteria type to the caller,
 * waits a little, then corrects the pagination totals from the model rows.
 *
 * The demo keeps every row in the model (like the existing Default story); a real
 * server-side app writes the fetched page into the model inside this hook.
 */
export interface FlightState {
	inflight: boolean;
}

// eslint-disable-next-line react-refresh/only-export-components
export const createFakeFetch = (
	model: HxObject<RowModel>,
	onCall: (type: string) => void,
	flightRef?: MutableRefObject<FlightState>
): HxTableOnCriteriaChanged<RowModel> => {
	return async (_$model, criteria) => {
		onCall(criteria.type);
		if (flightRef != null) {
			flightRef.current.inflight = true;
		}
		try {
			await new Promise(resolve => setTimeout(resolve, 400));

			const rows = ERO.getValue(model, 'rows');
			const pagination = criteria.pagination;
			if (pagination != null) {
				const pageSize = pagination.pageSize ?? 5;
				const totalItems = Array.isArray(rows) ? rows.length : 0;
				pagination.pageSize = pageSize;
				pagination.totalItems = totalItems;
				pagination.totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
				pagination.pageNumber = Math.min(pagination.pageNumber ?? 1, pagination.totalPages);
			}
		} finally {
			if (flightRef != null) {
				flightRef.current.inflight = false;
			}
		}
	};
};

/**
 * Keeps the pagination totals in sync with the model rows after a silent write.
 * A real application would do this in its own data layer.
 */
const syncPaginationTotals = (model: HxObject<RowModel>) => {
	const pagination = model.pagination;
	if (pagination == null) {
		return;
	}
	const rows = model.rows;
	const totalItems = Array.isArray(rows) ? rows.length : 0;
	const totalPages = Math.max(1, Math.ceil(totalItems / pagination.pageSize));
	if (pagination.totalItems === totalItems && pagination.totalPages === totalPages) {
		return;
	}
	ERO.setValue(model, 'pagination.totalItems', totalItems);
	ERO.setValue(model, 'pagination.totalPages', totalPages);
};

const RowList = (props: { rows?: Array<Employee> }) => {
	const {rows} = props;
	if (rows == null) {
		return <div data-hx-story-model="">model rows: undefined</div>;
	}
	return <div data-hx-story-model="">
		<div>model rows: {rows.length}</div>
		{rows.map((row, index) => {
			return <div key={`${row.id}-${index}`} style={{paddingInlineStart: '16px'}}>
				{index + 1}. {row.id} — {row.name}
			</div>;
		})}
	</div>;
};

/**
 * Renders the current model state. It polls on its own, so the table is never
 * re-rendered just to refresh the preview — a table re-render during an in-flight
 * fetch would reset the pagination bar's local model.
 */
const ModelInspector = (props: { model: HxObject<RowModel>; flightRef?: MutableRefObject<FlightState> }) => {
	const {model, flightRef} = props;
	const [, setVersion] = useState(0);
	useEffect(() => {
		const timer = window.setInterval(() => setVersion(version => version + 1), 500);
		return () => window.clearInterval(timer);
	}, []);
	useEffect(() => {
		if (flightRef?.current.inflight === true) {
			return;
		}
		syncPaginationTotals(model);
	});
	const pagination = model.pagination;

	return <div style={{
		maxWidth: '900px',
		fontSize: 'var(--hx-font-size-xs)',
		color: 'var(--hx-text-color-assistant)'
	}}>
		<RowList rows={model.rows}/>
		{pagination == null
			? null
			: <div data-hx-story-pagination="">pagination: page {pagination.pageNumber} / {pagination.totalPages}, {pagination.totalItems} items</div>}
	</div>;
};

/**
 * Story wrapper: lays out the table, then the model preview.
 */
export const StoryFrame = (props: {
	model: HxObject<RowModel>; flightRef?: MutableRefObject<FlightState>; children: ReactNode;
}) => {
	return <div style={{display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start'}}>
		{props.children}
		<ModelInspector model={props.model} flightRef={props.flightRef}/>
	</div>;
};

/**
 * Records the criteria types that reached the fake fetch hook. Keeping the state
 * inside this component avoids re-rendering the table while a fetch is in flight.
 */
export const FetchCallLog = (props: { onRegister: (register: (type: string) => void) => void }) => {
	const {onRegister} = props;
	const [calls, setCalls] = useState<Array<string>>([]);
	useEffect(() => {
		onRegister(type => setCalls(previous => [...previous, type]));
	});
	return <div data-hx-story-fetch-calls="">
		fetch hook calls: {calls.length === 0 ? 'none' : calls.join(' → ')}
	</div>;
};
