import type {Meta, StoryObj} from '@storybook/react-vite';
// @ts-expect-error import React
import React, {useRef, useState} from 'react';
import {HxTable} from '../../src';
import {
	allButtons, columns, createEmployees, createFakeFetch, createModel, FetchCallLog, type FlightState, headers,
	type RowOperationArgs, StoryFrame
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
 * A fetch hook is present, so Remove All (and a cross-page Remove Selected, once
 * pagination is involved) goes through a `refresh-data` criteria change.
 *
 * This demo keeps every row in the model and only simulates the round-trip; the
 * call log under the table shows which criteria types reached the hook. A real
 * server-side app writes the fetched page into the model inside the hook.
 */
export const RowOperationsOnServerAndNoPagination: Story = {
	render: (args) => {
		const [model] = useState(() => createModel(createEmployees(6)));
		const logRef = useRef<((type: string) => void) | undefined>(undefined);
		const flightRef = useRef<FlightState>({inflight: false});
		const [onCriteriaChanged] = useState(() => createFakeFetch(model, type => logRef.current?.(type), flightRef));
		return <StoryFrame model={model} flightRef={flightRef}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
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
