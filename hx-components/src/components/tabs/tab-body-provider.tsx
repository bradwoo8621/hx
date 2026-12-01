// @ts-expect-error import React
import React, {type MutableRefObject, type ReactNode, useContext, useEffect, useRef, useState} from 'react';
import {type HxContext, HxHierarchyProvider, type HxWithCheckSupportContext} from '../../contexts';
import {AbstractHxReactContext, createHxReactContext, type HxReactContext} from '../../utils';
import {type HxTabsContext, useHxTabs} from './tabs-provider';
import type {HxTab} from './types';

export interface HxTabBodyContext extends HxWithCheckSupportContext {
	/** get tab index */
	tabIndex(): number;

	/** get tab mark */
	tabMark(): string | undefined;

	/**
	 * Check if this tab is currently active
	 * @param callback - Callback that receives a boolean indicating if the tab is active
	 */
	checkActive(callback: (active: boolean) => void): void;

	/**
	 * Check if this tab can be activated (visible and not disabled)
	 * @param callback - Callback that receives a boolean indicating if the tab is activeable
	 */
	checkActiveable(callback: (activeable: boolean) => void): void;

	/**
	 * Request to activate a tab
	 * @param options.markOrIndex - Tab mark (string) or index (number) to activate
	 * @param options.activeCheck - Skip activation when the target is already active, default true
	 * @param options.activeableCheck - Only activate when the target is visible and not disabled, default true
	 */
	active(options: { markOrIndex: string | number; activeCheck?: boolean, activeableCheck?: boolean }): void;
}

const Context = createHxReactContext<HxTabBodyContext>('HxTabBodyContext');

interface MarkAndIndexRef {
	mark: string | undefined;
	index: number;
}

class HxTabBodyContextImpl extends AbstractHxReactContext implements HxTabBodyContext {
	private readonly tabsContext: HxTabsContext;
	private readonly markAndIndexRef: MutableRefObject<MarkAndIndexRef>;

	constructor(tabsContext: HxTabsContext, markAndIndexRef: MutableRefObject<MarkAndIndexRef>) {
		super();
		this.tabsContext = tabsContext;
		this.markAndIndexRef = markAndIndexRef;
	}

	protected tabs(): HxTabsContext {
		return this.tabsContext;
	}

	tabIndex(): number {
		return this.markAndIndexRef.current.index;
	}

	tabMark(): string | undefined {
		return this.markAndIndexRef.current.mark;
	}

	/** @inheritdoc */
	checkActive(callback: (active: boolean) => void): void {
		this.tabsContext.checkActive(this.markAndIndexRef.current.index, callback);
	}

	/** @inheritdoc */
	checkActiveable(callback: (activeable: boolean) => void): void {
		this.tabsContext.checkActiveable(this.markAndIndexRef.current.index, callback);
	}

	/** @inheritdoc */
	active(options: { markOrIndex: string | number; activeCheck?: boolean, activeableCheck?: boolean }): void {
		const {markOrIndex, activeCheck = true, activeableCheck = true} = options;

		if (activeCheck) {
			this.tabsContext.checkActive(markOrIndex, (active) => {
				if (!active) {
					if (activeableCheck) {
						this.checkActiveable((activeable) => {
							if (activeable) {
								this.tabsContext.active(markOrIndex);
							}
						});
					} else {
						this.tabsContext.active(markOrIndex);
					}
				}
			});
		} else if (activeableCheck) {
			this.tabsContext.checkActiveable(markOrIndex, (activeable) => {
				if (activeable) {
					this.tabsContext.active(markOrIndex);
				}
			});
		} else {
			this.tabsContext.active(markOrIndex);
		}
	}

	/** @inheritdoc */
	$beforeUnfold(contexts: Array<HxReactContext>): Array<HxReactContext> {
		const {kept, firstIndex, other} = contexts.reduce((rst, context, index) => {
			if (context === this || (context instanceof HxTabBodyContextImpl && context.tabsContext === this.tabsContext)) {
				if (rst.kept == null) {
					rst.kept = context as HxTabBodyContext;
					rst.firstIndex = index;
				} else if ((context as HxTabBodyContext).tabIndex() < rst.kept.tabIndex()) {
					rst.kept = context as HxTabBodyContext;
				}
			} else {
				rst.other.push(context);
			}
			return rst;
		}, {kept: (void 0), firstIndex: -1, other: []} as {
			kept?: HxTabBodyContext; firstIndex: number; other: Array<HxReactContext>
		});
		if (kept != null) {
			other.splice(firstIndex!, 0, kept);
			return other;
		} else {
			return contexts;
		}
	}

	/** @inheritdoc */
	$unfold(): void {
		this.active({markOrIndex: this.markAndIndexRef.current.index});
	}
}

export const HxTabBodyProvider = (props: {
	mark?: HxTab['mark'], index: number, children: ReactNode
}) => {
	const {mark, index, children} = props;

	const tabsContext = useHxTabs();
	const markAndIndexRef = useRef({mark, index});
	/**
	 * Initialize the tab context with an event emitter implementation
	 * Uses useState to ensure the context instance is only created once per tabs component
	 */
	const [tabBodyContext] = useState<HxTabBodyContext>(() => new HxTabBodyContextImpl(tabsContext, markAndIndexRef));
	useEffect(() => {
		markAndIndexRef.current.mark = mark;
		markAndIndexRef.current.index = index;
	}, [mark, index]);

	return <Context.Provider value={tabBodyContext}>
		<HxHierarchyProvider context={tabBodyContext} contextDisplayName="HxTabBodyContext">
			{children}
		</HxHierarchyProvider>
	</Context.Provider>;
};

/**
 * To allow components within a tab to actively initiate the action of activating this tab.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useHxTabBody = () => useContext(Context);

// eslint-disable-next-line react-refresh/only-export-components
export const findClosestHxTabBody = (context: HxContext): HxTabBodyContext | undefined => {
	// noinspection CssInvalidHtmlTagReference
	return context.hierarchy?.closest<HxTabBodyContext>('HxTabBodyContext') ?? (void 0);
};
