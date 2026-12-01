import {ERO} from '@hx/data';
// @ts-expect-error import React
import React, {
	type ChangeEvent,
	type ForwardedRef,
	forwardRef,
	type ReactElement,
	type ReactNode,
	type RefAttributes,
	useEffect,
	useRef
} from 'react';
import {useHxContext} from '../../contexts';
import {useDataMonitor, usePropsToDomExpose} from '../../hooks';
import {HxDataPropToAttrValueComputer, random10} from '../../utils';
import {HxUploadDefaults} from './defaults';
import type {HxUploadedFile, HxUploadFile, HxUploadingFile, HxUploadInnerProps} from './types';
import {UploadButton} from './upload-button';
import {UploadDnd} from './upload-dnd';
import {UploadError} from './upload-error';
import {UploadGallery} from './upload-gallery';
import {HxUploadItem} from './upload-item';
import {useHxUpload} from './upload-provider';
import {computeAccept, useAcceptCheck} from './use-accept-check';

export type HxUploadInnerType = <T extends object>(
	props: HxUploadInnerProps<T> & RefAttributes<HTMLDivElement>
) => ReactElement | null;
export const HxUploadInner =
	forwardRef(<T extends object>(props: HxUploadInnerProps<T>, ref: ForwardedRef<HTMLDivElement>) => {
		const {
			$model, $field,
			color = HxUploadDefaults.color, variant = HxUploadDefaults.variant,
			maxFileCount: givenMaxFileCount, maxFileSize: givenMaxFileSize = Infinity, accept: givenAccept, capture,
			read, write, upload, download, preview, thumbnail,
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
			$withCheck: _,
			buttonUploadKey = HxUploadDefaults.buttonUploadKey,
			galleryUploadKey = HxUploadDefaults.galleryUploadKey,
			dndUploadKey = HxUploadDefaults.dndUploadKey, dndDescKey = HxUploadDefaults.dndDescKey,
			...rest
		} = props;

		const context = useHxContext();
		const uploadContext = useHxUpload();
		const {visible, disabled} = useDataMonitor(props);
		const fileInputRef = useRef<HTMLInputElement>(null);
		const uploadingFilesRef = useRef<Array<HxUploadingFile>>([]);
		// tracks every visible file (uploaded + uploading) paired with a stable React key.
		// keys are assigned once via random id and reused across renders so React doesn't remount items.
		const allFileKeysRef = useRef<Array<[HxUploadFile, string]>>([]);
		useAcceptCheck(variant, givenAccept);
		useEffect(() => {
			const readValue = (): Array<HxUploadFile> => {
				const value = ERO.getValue($model, $field);
				return (read != null ? read?.($model, $field, value, context) : value) ?? [];
			};
			// called by HxUploadItem once upload succeeds.
			// removes the file from the uploading ref, appends it to the persisted file list,
			// and writes back via the custom `write` transform or directly to the model.
			const onUploaded = (oldDetails: HxUploadFile, newDetails: HxUploadFile) => {
				const revokedOldDetails = ERO.revoke<HxUploadFile>(oldDetails);
				const revokedNewDetails = ERO.revoke<HxUploadFile>(newDetails);

				// remove the React key first
				const keyIndex = allFileKeysRef.current.findIndex(([details]) => {
					return details === revokedOldDetails;
				});
				if (keyIndex !== -1) {
					// replace the keys ref with given file details
					allFileKeysRef.current[keyIndex][0] = revokedNewDetails;
				}
				const index = uploadingFilesRef.current.findIndex(exists => {
					const revokedExistsDetails = ERO.revoke(exists.details);
					// the tricky thing is the exists file object's details can be modified, or maybe not,
					// so have to compare both
					return revokedExistsDetails === revokedOldDetails || revokedExistsDetails === revokedNewDetails;
				});
				if (index !== -1) {
					// no need to rerender, uploading item component will hide by itself
					const file = uploadingFilesRef.current.splice(index, 1)[0];
					// it is important that replace the origin details by given one
					// the given one is returned by upload function, and typically it is not same as the old one,
					file.details = revokedNewDetails;
					// ERO wraps values in proxies; revoke each element so the written array
					// contains plain objects instead of proxied ones.
					const files = [
						...readValue().map(file => ERO.revoke(file) as HxUploadFile),
						revokedNewDetails
					];
					if (write != null) {
						write($model, $field, files, context);
					} else {
						ERO.setValue($model, $field, files);
					}
				}
			};
			// called by HxUploadItem when the user deletes a file.
			// checks both uploading and uploaded lists; removes from the appropriate one
			// and writes the updated list back to the model.
			const onDeleted = (file: HxUploadingFile | HxUploadedFile) => {
				const revokedDetails = ERO.revoke(file.details);

				let index = uploadingFilesRef.current.indexOf(file as HxUploadingFile);
				if (index !== -1) {
					// no need to rerender, uploading item component will hide by itself
					uploadingFilesRef.current.splice(index, 1);
					const keyIndex = allFileKeysRef.current.findIndex(([details]) => details === revokedDetails);
					if (keyIndex !== -1) {
						allFileKeysRef.current.splice(keyIndex, 1);
					}
					return;
				}
				// check the uploaded files
				const uploadedFiles = readValue();
				index = uploadedFiles.indexOf(file.details);
				if (index !== -1) {
					// delete it
					const revokedUploadedFiles = uploadedFiles.map(file => ERO.revoke(file) as HxUploadFile);
					revokedUploadedFiles.splice(index, 1);
					const keyIndex = allFileKeysRef.current.findIndex(([file]) => ERO.revoke(file) === revokedDetails);
					if (keyIndex !== -1) {
						allFileKeysRef.current.splice(keyIndex, 1);
					}
					// construct a new array, using the revoked elements
					const files = revokedUploadedFiles;
					if (write != null) {
						write($model, $field, files, context);
					} else {
						ERO.setValue($model, $field, files);
					}
				}
			};

			uploadContext.onFileUploaded(onUploaded);
			uploadContext.onFileDeleted(onDeleted);
			return () => {
				uploadContext.offFileUploaded(onUploaded);
				uploadContext.offFileDeleted(onDeleted);
			};
		}, [$model, $field, read, write, uploadContext, context]);

		const maxFileCount = (givenMaxFileCount == null || givenMaxFileCount <= 0) ? Infinity : givenMaxFileCount;
		const maxFileSize = givenMaxFileSize <= 0 ? Infinity : givenMaxFileSize;
		// resolve the current list of already-uploaded files.
		// uses the custom `read` transform when provided, otherwise reads directly from the model.
		const readValue = (): Array<HxUploadFile> => {
			const value = ERO.getValue($model, $field);
			return (read != null ? read?.($model, $field, value, context) : value) ?? [];
		};

		// file input change handler: validate count, call upload() to build HxUploadingFile entries,
		// push them into the uploading ref so they render immediately, then forceUpdate.
		const onFileChange = async (ev: ChangeEvent<HTMLInputElement>) => {
			const files = ev.target.files;
			if (files == null || files.length === 0) {
				return;
			}
			const uploadedFileCount = readValue().length;
			if (maxFileCount > 1) {
				// multiple files mode
				const remainFileCount = maxFileCount - uploadingFilesRef.current.length - uploadedFileCount;
				if (files.length > remainFileCount) {
					// clear the files
					ev.target.value = '';
					// report the over max file count error
					uploadContext.raiseError(HxUploadDefaults.filesOverMaxCountKey);
					return;
				}
			}

			// start uploading
			let uploading: Array<HxUploadingFile>;
			try {
				uploading = await upload(Array.from(files), $model, context);
			} catch {
				// clear the files
				ev.target.value = '';
				// report the uploading files data constructing error
				uploadContext.raiseError(HxUploadDefaults.fileReadErrorKey);
				return;
			}
			if (maxFileCount === 1) {
				// single file mode
				// clear the uploading files
				if (uploadingFilesRef.current.length > 0) {
					uploadingFilesRef.current[0].abort?.abort('Cancel, uploading file replaced manually.');
				}
				uploadingFilesRef.current = [];
				// clear the uploaded files, will trigger model change here
				if (write != null) {
					write($model, $field, [], context);
				} else {
					ERO.setValue($model, $field, []);
				}
				// clear the keys
				allFileKeysRef.current = [];
			}
			// handle the uploading result, which needs to be rendered
			uploadingFilesRef.current.push(...uploading);
			allFileKeysRef.current.push(...uploading.map(file => {
				return [ERO.revoke(file.details), random10()] as [HxUploadFile, string];
			}));
			uploadContext.clearError();
			context.forceUpdate();
			// clear the files
			ev.target.value = '';
		};

		// normalize the accept prop: join array values, trim, and treat empty string as undefined
		const accept = computeAccept(givenAccept);
		const fileInput = <input type="file"
		                         multiple={maxFileCount > 1} accept={accept} capture={capture} title=""
		                         disabled={disabled}
		                         onChange={onFileChange}
		                         data-hx-upload=""
		                         ref={fileInputRef}/>;

		const uploadedFiles = readValue().map<HxUploadedFile>(file => {
			return {details: file};
		});
		// eslint-disable-next-line react-hooks/refs
		const allFiles: Array<HxUploadedFile | HxUploadingFile> = [...uploadedFiles, ...uploadingFilesRef.current];
		// build the file keys ref based on current files
		// eslint-disable-next-line react-hooks/refs
		const keysMap = allFileKeysRef.current.reduce((map, [details, key]) => {
			map.set(ERO.revoke(details), key);
			return map;
		}, new Map<HxUploadFile, string>);
		// eslint-disable-next-line react-hooks/refs
		allFileKeysRef.current = allFiles.map(file => {
			return [
				ERO.revoke(file.details),
				keysMap.get(ERO.revoke(file.details)) ?? random10()
			];
		});
		const filesContent = <>
			{ // eslint-disable-next-line react-hooks/refs
				allFiles.map((file, index) => {
					return <HxUploadItem $model={$model} file={file} maxFileSize={maxFileSize}
					                     onDownload={download} onPreview={preview} onThumbnail={thumbnail}
					                     variant={variant} disabled={disabled}
					                     key={allFileKeysRef.current[index][1]}/>;
				})
			}
		</>;
		const uploadingError = <UploadError allProps={props} uploadingFilesRef={uploadingFilesRef}/>;

		const onUploadClick = () => {
			if (!visible || disabled || fileInputRef.current == null) {
				return;
			}
			fileInputRef.current.click();
		};
		let content: ReactNode;
		if (variant === 'dnd') {
			// drag-and-drop: bordered drop zone with file input overlaid on the trigger area
			content = <UploadDnd fileInput={fileInput} filesContent={filesContent}
			                     uploadingError={uploadingError} dndUploadKey={dndUploadKey}
			                     dndDescKey={dndDescKey}
			                     disabled={disabled}/>;
		} else if (variant === 'gallery') {
			// gallery: grid of thumbnail blocks; supports image preview via magic-byte detection
			content = <UploadGallery fileInput={fileInput} filesContent={filesContent}
			                         onUploadClick={onUploadClick}
			                         color={color}
			                         uploadingError={uploadingError} galleryUploadKey={galleryUploadKey}
			                         disabled={disabled}/>;
		} else {
			// default: button trigger + file list; variant determines button style (solid/outline/ghost)
			content = <UploadButton fileInput={fileInput} filesContent={filesContent}
			                        onUploadClick={onUploadClick}
			                        color={color} variant={variant}
			                        uploadingError={uploadingError} buttonUploadKey={buttonUploadKey}
			                        disabled={disabled}/>;
		}
		const restProps = usePropsToDomExpose(rest, $model, context, {
			key: 'HxUpload', default: {color}, visible, disabled
		});

		return <div {...restProps}
		            data-hx-upload=""
		            data-hx-upload-variant={['dnd', 'gallery'].includes(variant) ? variant : 'button'}
			// upload always with check unless it is disabled
			        data-hx-with-check={!disabled ? '' : (void 0)}
			        ref={ref}>
			{content}
		</div>;
	}) as unknown as HxUploadInnerType;
// @ts-expect-error assign component name
HxUploadInner.displayName = 'HxUploadInner';

HxDataPropToAttrValueComputer.create('HxUpload').and('color').register();
