import type {Meta, StoryObj} from '@storybook/react-vite';
// @ts-expect-error import React
import React, {useRef, useState} from 'react';
import {HxTable} from '../../src';
import {
	allButtons, columns, createEmployees, createFakeFetch, createPaginatedModel, createPagination,
	FetchCallLog, type FlightState, headers, type RowOperationArgs, StoryFrame
} from './shared';

const meta: Meta<RowOperationArgs> = {
	title: 'Components/Basic/Table',
	component: HxTable,
	parameters: {layout: 'centered'},
	argTypes: {
		footerLayout: {control: 'select', options: ['page-start', 'page-end']},
		acrossPagesRemoveQueue: {control: 'boolean'}
	},
	args: {
		footerLayout: 'page-end',
		acrossPagesRemoveQueue: true
	}
};
export default meta;
type Story = StoryObj<RowOperationArgs>;

/**
 * Server-style pagination with a fetch hook.
 *
 * - Page flips go through `page-number-change` / `page-size-change` and wait for
 *   the hook, so the pagination overlay is visible.
 * - Remove Selected with rows from several pages goes through `refresh-data`.
 * - Remove All also goes through `refresh-data`.
 *
 * The demo keeps all rows in the model and only simulates the round-trip; the call
 * log under the table records every criteria type the hook receives.
 */
export const RowOperationsOnServerAndPagination: Story = {
	render: (args) => {
		const [model] = useState(() => createPaginatedModel(createEmployees(12), 5));
		const [pagination] = useState(() => createPagination(model));
		const logRef = useRef<((type: string) => void) | undefined>(undefined);
		const flightRef = useRef<FlightState>({inflight: false});
		const [onCriteriaChanged] = useState(() => createFakeFetch(model, type => logRef.current?.(type), flightRef));
		return <StoryFrame model={model} flightRef={flightRef}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
			         pagination={pagination}
			         onCriteriaChanged={onCriteriaChanged}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
			<FetchCallLog onRegister={register => {
				logRef.current = register;
			}}/>
		</StoryFrame>;
	}
};

/**
 * Current-page-only remove queue (`acrossPagesRemoveQueue: false`).
 *
 * The queue is pruned to the displayed page, so Remove Selected never contains rows
 * from another page: it stays on the interim `removeRows` path instead of going
 * through `refresh-data`. Compare the call log with the across-pages story above.
 */
export const RowOperationsOnServerAndPaginationCurrentPageOnly: Story = {
	args: {acrossPagesRemoveQueue: false},
	render: (args) => {
		const [model] = useState(() => createPaginatedModel(createEmployees(12), 5));
		const [pagination] = useState(() => createPagination(model));
		const logRef = useRef<((type: string) => void) | undefined>(undefined);
		const flightRef = useRef<FlightState>({inflight: false});
		const [onCriteriaChanged] = useState(() => createFakeFetch(model, type => logRef.current?.(type), flightRef));
		return <StoryFrame model={model} flightRef={flightRef}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
			         pagination={pagination}
			         onCriteriaChanged={onCriteriaChanged}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
			<FetchCallLog onRegister={register => {
				logRef.current = register;
			}}/>
		</StoryFrame>;
	}
};
