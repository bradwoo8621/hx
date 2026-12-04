import type {Meta, StoryObj} from '@storybook/react-vite';
// @ts-expect-error import React
import React, {useState} from 'react';
import {HxTable} from '../../src';
import {
	allButtons, columns, createEmployees, createPaginatedModel, createPagination, headers, headersWithSelectAll,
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
 * Client-side data with pagination: the model holds all rows and the body slices
 * the current page locally.
 *
 * - Add on a page before the last one shows the row at the end of the current page;
 *   after any repaint it moves to the end of the last page.
 * - Remove Selected while rows from several pages are queued goes through the
 *   `refresh-data` path even without a fetch hook; with `acrossPagesRemoveQueue`
 *   off the queue is pruned to the current page.
 * - Remove All clears the model and the footer falls back to an empty page.
 */
export const RowOperationsOnClientAndPagination: Story = {
	render: (args) => {
		const [model] = useState(() => createPaginatedModel(createEmployees(12), 5));
		const [pagination] = useState(() => createPagination(model));
		return <StoryFrame model={model}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
			         pagination={pagination}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
		</StoryFrame>;
	}
};

/**
 * Current-page-only remove queue (`acrossPagesRemoveQueue: false`).
 *
 * Select rows on page 1, flip to page 2 and select more; Remove Selected prunes the
 * queue to the page being displayed, so the page-1 selections are dropped and only
 * the current page's rows are deleted. With the default (across pages) queue both
 * pages' rows would be removed.
 */
export const RowOperationsOnClientAndPaginationCurrentPageOnly: Story = {
	args: {acrossPagesRemoveQueue: false},
	render: (args) => {
		const [model] = useState(() => createPaginatedModel(createEmployees(12), 5));
		const [pagination] = useState(() => createPagination(model));
		return <StoryFrame model={model}>
			<HxTable $model={model} $field="rows" headers={headers} columns={columns}
			         buttons={allButtons}
			         pagination={pagination}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
		</StoryFrame>;
	}
};

/**
 * Select-all checkbox in the header of the selection column.
 *
 * The header covers the rows of the page being displayed: checking it selects every
 * rendered row into the remove queue, unchecking it clears those selections, and it
 * re-derives its state after row selection, add/remove and page changes. Selections
 * from other pages (with the across-pages queue) are not reflected by the header.
 */
export const RowOperationsOnClientAndPaginationHeaderSelectAll: Story = {
	render: (args) => {
		const [model] = useState(() => createPaginatedModel(createEmployees(12), 5));
		const [pagination] = useState(() => createPagination(model));
		return <StoryFrame model={model}>
			<HxTable $model={model} $field="rows" headers={headersWithSelectAll} columns={columns}
			         buttons={allButtons}
			         pagination={pagination}
			         footerLayout={args.footerLayout}
			         acrossPagesRemoveQueue={args.acrossPagesRemoveQueue}
			         style={{width: '900px'}}/>
		</StoryFrame>;
	}
};
