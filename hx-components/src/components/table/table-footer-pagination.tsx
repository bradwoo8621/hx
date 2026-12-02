// @ts-expect-error import React
import React, {useEffect, useRef} from 'react';
import {type HxContext, useHxContext} from '../../contexts';
import type {HxObject, WithRequired} from '../../types';
import {HxPagination, type HxPaginationData} from '../pagination';
import {HxTableDefaults} from './defaults';
import {useHxTable} from './table-provider';
import type {HxTablePaginationProps, HxTableProps} from './types';

export type HxTableFooterPaginationProps<T extends object, PT extends object = T> =
	Pick<HxTableProps<T, PT>, | '$model' | 'pagination'>;

export const HxTableFooterPagination =
	<T extends object, PT extends object = T>(props: HxTableFooterPaginationProps<T, PT>) => {
		const {$model, pagination} = props;

		const context = useHxContext();
		const tableContext = useHxTable();
		// ugly, but anyway, it is necessary
		const dataSynchronizedRef = useRef(false);
		useEffect(() => {
			const repaintPagination = () => {
				context.forceUpdate();
			};
			tableContext.onRepaintPagination(repaintPagination);

			return () => {
				tableContext.offRepaintPagination(repaintPagination);
			};
		}, [tableContext, context]);

		const hasPagination = pagination != null;
		if (!hasPagination) {
			return (void 0);
		}

		const {
			position: paginationPosition = HxTableDefaults.paginationPosition,
			...paginationProps
		} = pagination ?? ({} as HxTablePaginationProps<PT>);
		paginationProps.$model = paginationProps?.$model ?? $model;

		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const onPageSizeChange = async (_$model: HxObject<PT>, data: WithRequired<HxPaginationData, 'pageSize'>, _context: HxContext) => {
			return new Promise<void>((resolve, reject) => {
				tableContext.pageSizeChange(data, (dataSynchronized, error) => {
					if (error == null) {
						dataSynchronizedRef.current = dataSynchronized;
						resolve();
					} else {
						dataSynchronizedRef.current = false;
						reject(error);
					}
				});
			});
		};
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const onPageNumberChange = async (_$model: HxObject<PT>, data: HxPaginationData, _context: HxContext) => {
			return new Promise<void>((resolve, reject) => {
				tableContext.pageNumberChange(data, (dataSynchronized, error) => {
					if (error == null) {
						dataSynchronizedRef.current = dataSynchronized;
						resolve();
					} else {
						dataSynchronizedRef.current = false;
						reject(error);
					}
				});
			});
		};
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const onPageChanged = async (_$model: HxObject<PT>, _data: HxPaginationData, _context: HxContext) => {
			if (dataSynchronizedRef.current) {
				dataSynchronizedRef.current = false;
				tableContext.dataChanged(true);
			}
		};

		return <HxPagination {...paginationProps}
		                     onPageSizeChange={onPageSizeChange}
		                     onPageNumberChange={onPageNumberChange}
		                     onPageChanged={onPageChanged}
		                     gCol={paginationPosition === 'start' ? 1 : 3}/>;
	};
