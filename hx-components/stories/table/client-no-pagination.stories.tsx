import type {Meta, StoryObj} from '@storybook/react-vite';
// @ts-expect-error import React
import React, {useState} from 'react';
import {HxTable} from '../../src';
import {
	allButtons, columns, createEmployees, createModel, headers, type RowOperationArgs, StoryFrame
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
 * Client-side data without pagination. The model holds every row and there is no
 * fetch hook, so add/remove never leaves the table.
 *
 * - Add: appends a numbered row to the model and shows it in place.
 * - Remove Selected: removes the rows checked with the first-column checkbox.
 * - Remove Rendered: removes every row currently rendered.
 * - Remove All: clears the model.
 *
 * Every operation writes the model first, in silent mode — watch the model preview
 * below the table.
 */
export const RowOperationsOnClientAndNoPagination: Story = {
	render: (args) => {
		const [model] = useState(() => createModel(createEmployees(6)));
		return <StoryFrame model={model}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
		</StoryFrame>;
	}
};
