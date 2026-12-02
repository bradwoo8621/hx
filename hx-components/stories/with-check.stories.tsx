import {ERO, type ValueChangedEvent} from '@hx/data';
import type {Meta, StoryObj} from '@storybook/react-vite';
// @ts-expect-error import React
import React, {useState} from 'react';
import {
	type CheckPropValue,
	HxButton,
	HxCheckMessage,
	type HxCheckResult,
	type HxContext,
	HxDiv,
	HxFlex,
	HxLabel,
	HxMRadio,
	type HxObject,
	HxPanel,
	HxTable,
	type HxTableColumnCells,
	type HxTableHeaderCells,
	type HxTableNestedCell,
	HxTabs,
	type HxTabsChildren,
	type HxUploadDownloadFileFunc,
	type HxUploadFile,
	type HxUploadUploadFilesFunc,
	type HxWCChecksInvokeCallbackOptions,
	HxWithCheckInput,
	HxWithCheckMCheckbox,
	HxWithCheckSelect,
	HxWithCheckTextarea,
	HxWithCheckUpload,
	type HxWithCheckInputType,
	useHxContext
} from '../src';

const meta: Meta<HxWithCheckInputType> = {
	title: 'Components/Basic/WithCheck',
	component: HxWithCheckInput,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered'
	}
};

export default meta;

type Story = StoryObj<HxWithCheckInputType>;

const requiredName = (): CheckPropValue<{ name: string, email: string }> => {
	return {
		handle: (_event: ValueChangedEvent, model: HxObject<{
			name: string,
			email: string
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
		}>, _context: HxContext): HxCheckResult => {
			// the input writes an empty value as undefined, so keep the null check
			return model.name == null || model.name.trim().length === 0 ? 'Name is required' : (void 0);
		}
	};
};

const atEmail = (): CheckPropValue<{ name: string, email: string }> => {
	return {
		handle: (_event: ValueChangedEvent, model: HxObject<{
			name: string,
			email: string
			// eslint-disable-next-line @typescript-eslint/no-unused-vars
		}>, _context: HxContext): HxCheckResult => {
			return model.email != null && model.email.includes('@') ? (void 0) : 'Email must contain "@"';
		}
	};
};

/**
 * One dispatch runs every registered rule. The callback is invoked once the messages are rendered,
 * and the first failed field is scrolled into view and focused.
 */
export const ManualDispatch: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive({name: '', email: ''}));
		const [$checkName] = useState(requiredName);
		const [$checkEmail] = useState(atEmail);
		const [result, setResult] = useState('Not validated yet');

		const onValidate = () => {
			context.checks.check(({hasError, errors}: HxWCChecksInvokeCallbackOptions) => {
				setResult(hasError ? `${errors?.length ?? 0} field(s) failed` : 'All checks passed');
			});
		};

		return <HxFlex direction="dir-y" gapY="sm" style={{width: 360}}>
			<HxWithCheckInput $model={model} $field="name" $check={$checkName} alwaysKeepMessageDOM/>
			<HxWithCheckInput $model={model} $field="email" $check={$checkEmail} alwaysKeepMessageDOM/>
			<HxFlex gapX="sm" alignItems="center">
				<HxButton text="Validate" onClick={onValidate}/>
				<span>{result}</span>
			</HxFlex>
		</HxFlex>;
	}
};

/**
 * A rule only runs when the dispatch names its scope, or when the dispatch names no scope at all.
 * A rule without `scopes` runs on every dispatch.
 */
export const Scopes: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive({draft: '', published: ''}));
		const [$checkDraft] = useState<CheckPropValue<typeof model>>(() => {
			return {
				scopes: ['save'],
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<typeof model>, _context: HxContext): HxCheckResult => {
					return m.draft == null || m.draft.trim().length === 0 ? 'Draft is required' : (void 0);
				}
			};
		});
		const [$checkPublished] = useState<CheckPropValue<typeof model>>(() => {
			return {
				scopes: ['publish'],
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<typeof model>, _context: HxContext): HxCheckResult => {
					return m.published == null || m.published.trim().length === 0 ? 'Published content is required' : (void 0);
				}
			};
		});
		const [result, setResult] = useState('Not validated yet');

		const onSave = () => {
			context.checks.check(({hasError}: HxWCChecksInvokeCallbackOptions) => {
				setResult(hasError ? 'save scope failed' : 'save scope passed');
			}, {scopes: 'save'});
		};
		const onPublish = () => {
			context.checks.check(({hasError}: HxWCChecksInvokeCallbackOptions) => {
				setResult(hasError ? 'publish scope failed' : 'publish scope passed');
			}, {scopes: 'publish'});
		};

		return <HxFlex direction="dir-y" gapY="sm" style={{width: 360}}>
			<HxWithCheckInput $model={model} $field="draft" $check={$checkDraft} alwaysKeepMessageDOM/>
			<HxWithCheckInput $model={model} $field="published" $check={$checkPublished} alwaysKeepMessageDOM/>
			<HxFlex gapX="sm" alignItems="center">
				<HxButton text="Save" onClick={onSave}/>
				<HxButton text="Publish" onClick={onPublish}/>
				<span>{result}</span>
			</HxFlex>
		</HxFlex>;
	}
};

/**
 * A failed field may sit in a collapsed panel, an inactive tab or a collapsed table cell.
 * The dispatch reveals those containers first, then scrolls to and focuses the first failed field.
 */
export const CollapsedPanel: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive({name: ''}));
		const [$check] = useState<CheckPropValue<typeof model>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<typeof model>, _context: HxContext): HxCheckResult => {
					return m.name == null || m.name.trim().length === 0 ? 'Name is required' : (void 0);
				}
			};
		});

		const onValidate = () => {
			// the reveal and focus are the point here, the result is not displayed
			context.checks.check(() => {
			});
		};

		return <HxFlex direction="dir-y" gapY="md" style={{width: 460}}>
			<HxLabel text="The field lives in a collapsed panel. Validate to reveal and focus it."/>
			<HxPanel title="Personal details" collapsible defaultCollapsed
			         border borderRadius="md"
			         bodyPaddingX="md" bodyPaddingT="md" bodyPaddingB="md" bodyGapY="sm">
				<HxWithCheckInput $model={model} $field="name" $check={$check} alwaysKeepMessageDOM
				                  placeholder="Enter your name"
				                  gCols={12}/>
			</HxPanel>
			<HxFlex gapX="sm" alignItems="center">
				<HxButton text="Validate and reveal" onClick={onValidate}/>
			</HxFlex>
		</HxFlex>;
	}
};

/**
 * Only the active tab is visible. A failed field on an inactive tab activates that tab first,
 * then the field is scrolled into view and focused.
 */
export const Tabs: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive({name: ''}));
		const [$check] = useState<CheckPropValue<typeof model>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<typeof model>, _context: HxContext): HxCheckResult => {
					return m.name == null || m.name.trim().length === 0 ? 'Name is required' : (void 0);
				}
			};
		});
		const [content] = useState<HxTabsChildren>(() => {
			return [
				{
					mark: 'profile',
					header: 'Profile',
					defaultActive: true,
					body: <div style={{width: 360}}>
						<HxLabel text="Nothing to validate here."/>
					</div>
				},
				{
					mark: 'details',
					header: 'Details',
					body: <div style={{width: 360}}>
						<HxWithCheckInput $model={model} $field="name" $check={$check} alwaysKeepMessageDOM
						                  placeholder="Enter your name"/>
					</div>
				}
			];
		});

		const onValidate = () => {
			// the reveal and focus are the point here, the result is not displayed
			context.checks.check(() => {
			});
		};

		return <HxFlex direction="dir-y" gapY="md" style={{width: 460}}>
			<HxTabs content={content} border/>
			<HxFlex gapX="sm" alignItems="center">
				<HxButton text="Validate and reveal" onClick={onValidate}/>
			</HxFlex>
		</HxFlex>;
	}
};

const employeeModel = ERO.reactive({
	employees: [
		{id: 'ID-00001', name: 'John Doe', department: 'Engineering'},
		{id: 'ID-00002', name: 'Jane Smith', department: 'Design'}
	]
});

const tableHeaders: HxTableHeaderCells = [
	{title: 'Name', width: 200},
	{title: 'Department', width: 200}
];

/**
 * A field inside a nested table row. The nested row expands first, then the field is focused.
 */
export const NestedTableCell: Story = {
	render: () => {
		const context = useHxContext();
		const [$check] = useState<CheckPropValue<{ name: string }>>(() => {
			return {
				handle: (_event: ValueChangedEvent, m: HxObject<{
					name: string
					// eslint-disable-next-line @typescript-eslint/no-unused-vars
				}>, _context: HxContext): HxCheckResult => {
					return m.name == null || m.name.trim().length === 0 ? 'Name is required' : (void 0);
				}
			};
		});
		const [columns] = useState<HxTableColumnCells>(() => {
			// the table interposes the row data as the model of its cell content,
			// but the HOC type still requires $model
			// @ts-expect-error $model is provided by the table row at render time
			const nestedField = <HxWithCheckInput $field="name" $check={$check} alwaysKeepMessageDOM
			                                      placeholder="Enter the employee name"/>;
			return [
				{content: <HxLabel $field="name"/>},
				{content: <HxLabel $field="department"/>},
				{
					nested: true,
					// HxDiv forwards the row model to the field, a native div would not
					content: <HxDiv style={{padding: '8px 12px'}}>{nestedField}</HxDiv>
				} as HxTableNestedCell
			];
		});

		const onValidate = () => {
			// the reveal and focus are the point here, the result is not displayed
			context.checks.check(() => {
			});
		};

		return <HxFlex direction="dir-y" gapY="md" style={{width: 640}}>
			<HxLabel text="Click a row index to expand its nested row, or validate to expand the failed one."/>
			<HxTable $model={employeeModel} $field="employees"
			         headers={tableHeaders} columns={columns}
			         border columnGridLines rowGridLines rowIndex
			         style={{width: 640}}/>
			<HxFlex gapX="sm" alignItems="center">
				<HxButton text="Validate and reveal" onClick={onValidate}/>
			</HxFlex>
		</HxFlex>;
	}
};

interface RegistrationModel {
	department?: string;
	interests?: Array<string>;
	notes?: string;
	files?: Array<HxUploadFile>;
}

const mockUpload: HxUploadUploadFilesFunc<RegistrationModel> = async (files: Array<File>) => {
	return files.map(file => {
		const details = {name: file.name, size: file.size, mimeType: file.type};
		return {
			details,
			upload: async () => details
		};
	});
};
const mockDownload: HxUploadDownloadFileFunc<RegistrationModel> = async () => {
	// the story keeps no bytes, nothing to download
};

/**
 * Every control is validated by the same registry, whatever its type: select, multi checkbox,
 * textarea and upload. One dispatch collects the failures and focuses the first one.
 */
export const MixedControls: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive<RegistrationModel>({
			department: (void 0),
			interests: [],
			notes: '',
			files: []
		}));
		const [$checkDepartment] = useState<CheckPropValue<RegistrationModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<RegistrationModel>, _context: HxContext): HxCheckResult => {
					return m.department == null || m.department.length === 0 ? 'Department is required' : (void 0);
				}
			};
		});
		const [$checkInterests] = useState<CheckPropValue<RegistrationModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<RegistrationModel>, _context: HxContext): HxCheckResult => {
					return m.interests == null || m.interests.length === 0 ? 'Pick at least one interest' : (void 0);
				}
			};
		});
		const [$checkNotes] = useState<CheckPropValue<RegistrationModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<RegistrationModel>, _context: HxContext): HxCheckResult => {
					return m.notes == null || m.notes.trim().length === 0 ? 'Notes are required' : (void 0);
				}
			};
		});
		const [$checkFiles] = useState<CheckPropValue<RegistrationModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<RegistrationModel>, _context: HxContext): HxCheckResult => {
					return m.files == null || m.files.length === 0 ? 'Upload at least one file' : (void 0);
				}
			};
		});
		const [result, setResult] = useState<Array<string>>([]);

		const onValidate = () => {
			context.checks.check(({hasError, errors}: HxWCChecksInvokeCallbackOptions) => {
				setResult(hasError
					? (errors ?? []).map(({error}) => `${error.level}: ${String(error.message)}`)
					: ['All checks passed']);
			});
		};

		return <HxFlex direction="dir-y" gapY="md" style={{width: 460}}>
			<HxWithCheckSelect $model={model} $field="department" $check={$checkDepartment}
			                   alwaysKeepMessageDOM
			                   options={[
				                   {value: 'engineering', label: 'Engineering'},
				                   {value: 'design', label: 'Design'},
				                   {value: 'marketing', label: 'Marketing'}
			                   ]}/>
			<HxWithCheckMCheckbox $model={model} $field="interests" $check={$checkInterests}
			                      alwaysKeepMessageDOM
			                      options={[
				                      {value: 'reading', label: 'Reading'},
				                      {value: 'sports', label: 'Sports'},
				                      {value: 'music', label: 'Music'}
			                      ]}/>
			<HxWithCheckTextarea $model={model} $field="notes" $check={$checkNotes}
			                     alwaysKeepMessageDOM
			                     placeholder="Anything else we should know?"/>
			<HxWithCheckUpload $model={model} $field="files" $check={$checkFiles}
			                   alwaysKeepMessageDOM
			                   upload={mockUpload} download={mockDownload}/>
			<HxFlex gapX="sm" alignItems="start">
				<HxButton text="Validate" onClick={onValidate}/>
				<HxFlex direction="dir-y" gapY="xs">
					{result.map((message, index) => <HxLabel key={index} text={message}/>)}
				</HxFlex>
			</HxFlex>
		</HxFlex>;
	}
};

interface PriorityModel {
	priority?: string;
	comment?: string;
}

/**
 * A rule can return a warn level message. Every message is reported, but `ignoreWarn` keeps the
 * dispatch from focusing a warn-only failure.
 */
export const WarnAndError: Story = {
	render: () => {
		const context = useHxContext();
		const [model] = useState(() => ERO.reactive<PriorityModel>({priority: (void 0), comment: ''}));
		const [$checkPriority] = useState<CheckPropValue<PriorityModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<PriorityModel>, _context: HxContext): HxCheckResult => {
					return m.priority == null || m.priority.length === 0 ? 'Priority is required' : (void 0);
				}
			};
		});
		const [$checkComment] = useState<CheckPropValue<PriorityModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<PriorityModel>, _context: HxContext): HxCheckResult => {
					return m.comment == null || m.comment.trim().length === 0
						? {level: 'warn', message: 'A comment helps the reviewer'}
						: (void 0);
				}
			};
		});
		const [result, setResult] = useState<Array<string>>([]);

		const onValidate = (ignoreWarn: boolean) => {
			context.checks.check(({hasError, errors}: HxWCChecksInvokeCallbackOptions) => {
				setResult(hasError
					? (errors ?? []).map(({error}) => `${error.level}: ${String(error.message)}`)
					: ['All checks passed']);
			}, {ignoreWarn});
		};

		return <HxFlex direction="dir-y" gapY="md" style={{width: 460}}>
			<HxWithCheckSelect $model={model} $field="priority" $check={$checkPriority} alwaysKeepMessageDOM
			                   options={[
				                   {value: 'low', label: 'Low'},
				                   {value: 'normal', label: 'Normal'},
				                   {value: 'high', label: 'High'}
			                   ]}/>
			<HxWithCheckTextarea $model={model} $field="comment" $check={$checkComment}
			                     alwaysKeepMessageDOM
			                     placeholder="Optional comment"/>
			<HxFlex gapX="sm" alignItems="start">
				<HxButton text="Validate" onClick={() => onValidate(false)}/>
				<HxButton text="Validate ignoring warnings" onClick={() => onValidate(true)}/>
				<HxFlex direction="dir-y" gapY="xs">
					{result.map((message, index) => <HxLabel key={index} text={message}/>)}
				</HxFlex>
			</HxFlex>
		</HxFlex>;
	}
};

interface PlanModel {
	plan?: string;
}

/**
 * HxCheckMessage works on its own: it shows the result of a cross-field rule without being tied
 * to the control it validates.
 */
export const StandaloneMessage: Story = {
	render: () => {
		const [model] = useState(() => ERO.reactive<PlanModel>({plan: 'basic'}));
		const [$check] = useState<CheckPropValue<PlanModel>>(() => {
			return {
				// eslint-disable-next-line @typescript-eslint/no-unused-vars
				handle: (_event: ValueChangedEvent, m: HxObject<PlanModel>, _context: HxContext): HxCheckResult => {
					return m.plan === 'basic' ? {level: 'warn', message: 'The basic plan has limited seats'} : (void 0);
				}
			};
		});

		return <HxFlex direction="dir-y" gapY="sm" style={{width: 460}}>
			<HxMRadio $model={model} $field="plan"
			          options={[
				          {value: 'basic', label: 'Basic'},
				          {value: 'pro', label: 'Pro'}
			          ]}/>
			<HxCheckMessage $model={model} $check={$check} $checkProps={{}} $supplyOn={() => 'plan'}
			                alwaysKeepMessageDOM/>
		</HxFlex>;
	}
};
