# HxTable

支持多行表头、单元格合并、嵌套行、分组行与可选行号列的数据表格。渲染为 `<div>`,使用 CSS Grid 布局。

```tsx
// 基础表格:每个单元格绑定行模型的字段
const model = ERO.reactive({
    employees: [
        {id: 'A001', name: 'Alice', department: 'Engineering'},
        {id: 'A002', name: 'Bob', department: 'Marketing'}
    ]
});

<HxTable
    $model={model}
    $field="employees"
    headers={[
        {title: 'ID', width: 64},
        {title: '姓名'},
        {title: '部门'}
    ]}
    columns={[
        {content: <HxLabel $field="id"/>},
        {content: <HxLabel $field="name"/>},
        {content: <HxLabel $field="department"/>}
    ]}/>
```

```tsx
// 多行表头与合并单元格
<HxTable
    $model={model}
    $field="employees"
    headers={[
        {title: 'ID', rows: 2, width: 64},
        {title: '个人信息', cols: 3},
        {title: '成绩', rows: 2, width: 100},
        {title: '姓名', row: 2},
        {title: '年龄', row: 2},
        {title: '部门', row: 2}
    ]}
    columns={[
        {content: <HxLabel $field="id"/>},
        {content: <HxLabel $field="name"/>},
        {content: <HxLabel $field="age"/>},
        {content: <HxLabel $field="department"/>},
        {content: <HxLabel $field="score"/>}
    ]}/>
```

```tsx
// 带行号列
<HxTable $model={model} $field="employees" rowIndex rowIndexMinWidth={48}
         headers={headers} columns={columns}/>
```

## Props

| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `headers` | `HxTableHeaderCells` | — | 表头单元格;必须构成完整矩阵(见下文) |
| `columns` | `HxTableColumnCells \| HxTableColumnCellsFunc` | — | 列单元格,或按数据行返回单元格的函数 |
| `fixedStartColumns` | `number` | — | 水平滚动时固定在行首一侧的列数;`0` 视为关闭 |
| `fixedEndColumns` | `number` | — | 水平滚动时固定在行尾一侧的列数;`0` 视为关闭 |
| `rowIndex` | `boolean` | `false` | 显示行号列 |
| `rowIndexMinWidth` | `number` | `40` | 行号列最小宽度(px) |
| `rowIndexMaxWidth` | `number` | `48` | 行号列最大宽度(px);小于 `rowIndexMinWidth` 时忽略 |
| `border` | `boolean` | `true` | 显示边框 |
| `borderRadius` | `HxBorderRadius` | `'md'` | 圆角 |
| `columnGridLines` | `boolean` | `false` | 在列之间显示列网格线 |
| `rowGridLines` | `boolean` | `false` | 在数据行之间显示行网格线(见[网格线](#网格线)) |
| `stripeRow` | `boolean` | `true` | 显示交替行背景 |
| `scrollHeight` | `number` | — | 表头与表体最大高度(px);内容超出时出现垂直滚动条,滚动时表头固定不动 |
| `renderAsForm` | `boolean` | `false` | 接受单个对象作为一行,模拟表单渲染;常与 `ignoreHeaders` 配合。对象渲染为一行,数组按标准行渲染(关闭行悬停),null/undefined 按数组处理,为空时显示无数据行 |
| `nestedRow` | `boolean` | `false` | 表格是否包含嵌套单元格;当 `columns` 函数返回的单元格包含嵌套单元格时必须设为 `true`(静态 `columns` 数组会自动检测) |
| `nestedRowOperatorWidth` | `number` | `32` | 展开/收起操作列不与行号列共享时的列宽(px) |
| `nestedRowHover` | `boolean` | `false` | 嵌套行是否有自己的悬停高亮。为 `true` 时(配合 `nestedRowIndependentHover`):悬停嵌套单元格会连同操作单元格一起高亮;为 `true` 且不独立时:嵌套单元格加入标准行高亮;为 `false` 时:悬停嵌套单元格改为高亮标准单元格 |
| `nestedRowIndependentHover` | `boolean` | `true` | 嵌套行悬停是否与标准单元格互相独立(双向);分组单元格始终独立高亮 |
| `ignoreHeaders` | `boolean` | `false` | 跳过表头渲染(网格第一行为数据行) |
| `noDataKey` | `ReactNode` | `'~HxCommon.TableNoData'` | 无数据行的文本或 i18n key |
| `pagination` | `HxTablePaginationProps<PT>` | — | 在表脚渲染分页条([见下文](#分页排序与筛选)) |
| `buttons` | `HxTableButtonsProps` | — | 表脚操作按钮与自定义内容([见下文](#表脚)) |
| `footerLayout` | `HxTableFooterLayout` | `'page-end'` | 表脚布局:`'page-end'` 分页条在末尾、按钮在起始;`'page-start'` 互换 |
| `acrossPagesRemoveQueue` | `boolean` | `true` | 移除队列是否保留在其他页选中的行;`false` 时队列只保留当前页的行 |
| `sortColumns` | `HxTableSortColumns` | — | 可排序列及其初始方向([见下文](#分页排序与筛选)) |
| `filterColumns` | `HxTableFilterColumns` | — | 筛选列及其初始值([见下文](#分页排序与筛选)) |
| `fuzzyFilter` | `HxTableFuzzyFilterMode` | `'none'` | 模糊筛选触发模式:`'none'` / `'enter'` / `'enter+blur'` / `'change'`([见下文](#分页排序与筛选)) |
| `fuzzyPlaceholderKey` | `ReactNode` | `'~HxCommon.TableFuzzyPlaceholder'` | 模糊输入框的占位文本或 i18n key([见下文](#分页排序与筛选)) |
| `sortPopupZIndex` | `number` | — | 排序弹层的 z-index |
| `sortPopupGapToEdge` | `number` | — | 排序弹层与视口边缘的最小间距 |
| `filterPopupZIndex` | `number` | — | 筛选弹层的 z-index |
| `filterPopupGapToEdge` | `number` | — | 筛选弹层与视口边缘的最小间距 |
| `onCriteriaChanged` | `HxTableOnCriteriaChanged<T>` | — | 分页/排序/筛选 criteria 的变更处理器(取数钩子,可选)—— resolve 接受变更,reject 回滚([见下文](#分页排序与筛选)) |
| `renderPrepare` | `HxTableDataRenderPreparer<T>` | — | 依据模型与当前 criteria 推导要渲染的行([见下文](#分页排序与筛选)) |
| `$model` | `HxObject<T>` | — | **必填。** 响应式数据模型(自动传递给子组件) |
| `$field` | `ModelPath<T> \| HxDataPath` | — | **必填。** 数据模型字段路径 |

## HxTableHeaderCell

| 字段 | 类型 | 说明 |
|------|------|------|
| `title` | `ReactNode` | 表头标题 |
| `width` | `string \| number` | 列轨道宽度。数字生成 `minmax(<n>px, auto)`(是最小值,列可以变宽);含 CSS 函数调用(`minmax()`、`fit-content()`、`calc()` 等)、以 `fr` 结尾或含 `auto` 的字符串原样作为轨道;其余字符串作为 `minmax(<width>, auto)` 的最小值 |
| `indent` | `HxPadding` | 单元格行内内边距 |
| `row` | `number` | 行号(从 1 开始);非首行单元格必须指定 |
| `col` | `number` | 列号(从 1 开始);默认按声明顺序 |
| `rows` | `number` | 合并行数,只有 >= 2 时需要指定 |
| `cols` | `number` | 合并列数,只有 >= 2 时需要指定 |

没有 `tipTitle` / `tipContent` 字段;需要提示时把 tooltip 嵌入 `title` 节点。`minWidth` / `maxWidth` 在类型中存在,但布局**不会使用**——只有 `width` 控制尺寸。

表头必须构成矩阵。空缺位置会自动用空 assist 单元格补齐;重叠单元格会被忽略并在控制台输出错误日志。

## HxTableColumnCell

`columns` 的每个元素(或 `columns` 函数返回的元素)描述每条数据行的表体单元格:`content`(渲染时注入当前行模型)、`indent`(内联方向内边距),以及与表头单元格相同的合并字段:`row`、`col`、`rows`、`cols`。列数必须与表头列数一致,合并范围不能超出表头矩阵。

## 嵌套行与分组行

当 `columns` 是函数时,返回的单元格可以在特定数据行下方追加额外行。静态 `columns` 数组做不到这一点——分组单元格通常只用于部分数据行,而非全部。

### 嵌套单元格

在返回数组末尾追加一个 `nested: true` 的元素(类型 `HxTableNestedCell`),即可在每条数据行下增加一行可展开的嵌套行。嵌套单元格横跨除第一列(展开/收起操作单元格)外的所有列:

```tsx
const columns: HxTableColumnCells = [
    {content: <HxLabel $field="id"/>},
    {content: <HxLabel $field="name"/>},
    {content: <HxLabel $field="department"/>},
    {
        nested: true,
        content: <HxLabel $field="detail"/>
    }
];
```

- 展开/收起操作符(+/−)在开启 `rowIndex` 时与行号列共享;否则会插入一个宽度为 `nestedRowOperatorWidth` px 的操作列作为第一列。
- 操作符与行号列共享时,悬停会以操作图标替换行号;其余时间显示行号。
- 嵌套行收起时高度为零,展开后撑满所在行。当表格含嵌套单元格且未开启 `rowIndex` 时,必须将 `nestedRow` 设为 `true`(开启 `rowIndex` 或使用静态 `columns` 数组时会自动检测)。

### 分组单元格

在返回的单元格末尾再追加一个数组,即可在标准行下方增加一行分组行。数组中包含标准分组单元格(普通 `HxTableColumnCell`,遵循表格列网格,包括行号/操作列)以及可选的整行分组单元格:

- **标准分组单元格**——即普通 `HxTableColumnCell`;与普通行一样放置在列网格上,支持 `cols` / `rows` 合并与 `content`。
- **整行分组单元格**——以 `fullLine: true` 声明(类型 `HxTableGroupFullLineCell`);自动占据所有列,忽略 `col` / `cols`,且始终粘附在行首一侧(宽度被设置为整表宽度,水平滚动时保持完整)。
- 当分组单元格跨越多行(`rows >= 2` 或多个整行单元格堆叠)时,不在首行开始的单元格必须设置 `row`(从 1 开始计数,**在分组单元格内重新从 1 计数**,与标准单元格占据的行数无关)。
- 标准单元格与整行单元格可以混用:标准单元格构成分组行的第一行,此后每个整行单元格各占据一整行。
- 分组单元格追加在嵌套单元格之后(两者同时存在时);分组行只作用于产生它的那条数据行。

```tsx
// "columns" 函数在低分/高分行下方追加分组行
const columns: HxTableColumnCellsFunc = ($model, array, row, rowIndex) => {
    const score = row.score as number;
    const stdCells: HxTableColumnCells = [
        {content: <HxLabel $field="id"/>},
        {content: <HxLabel $field="name"/>},
        {content: <HxLabel $field="score"/>}
    ];
    if (score < 80) {
        // 标准分组单元格,遵循列网格
        return [...stdCells, [
            {content: '备注', cols: 2},
            {content: `低分(${score}),需要关注`, cols: 4}
        ]];
    }
    if (score >= 90) {
        // 整行分组单元格,占据所有列
        return [...stdCells, [
            {fullLine: true, content: `优秀分数(${score})`}
        ]];
    }
    return stdCells;
};
```

## 垂直滚动

设置 `scrollHeight` 后,表格内容(表头与表体)的高度上限即为该值(px);内容超出时出现垂直滚动条。滚动时表头保持可见:表头单元格会粘附在滚动容器顶部(支持多行表头,每一行表头单元格各自保持自己的粘附偏移)。当列总宽超出表格宽度时,内容还能横向溢出滚动,表头随之一起水平滚动。开启 `rowIndex` 时,行号列在水平滚动时粘附在行首一侧(其表头单元格覆盖在普通表头单元格之上,普通表头又覆盖在表体单元格之上)。`fixedStartColumns` / `fixedEndColumns` 以同样方式将前 N 列 / 后 N 列固定在行首 / 行尾一侧(按网格列测量,多行表头与合并单元格同样适用);最后一个固定列的分界线使用更深的 `--hx-border-color-fix` 边框颜色,与普通网格线区分。无数据行横跨所有列,同样粘附在行首一侧,滚动时保持完整的悬停区域。

## 网格线

`columnGridLines` 与 `rowGridLines` 在网格的内部边界上绘制细线边框:

- **列网格线**:在列之间绘制;最后一列的外侧边缘不绘制线条。
- **行网格线**(`rowGridLines`):在数据行之间绘制。最后一条数据行的下边缘不绘制线条——该边界本就是表格自身的下边缘,在此再画一条行网格线会造成重复。
- **未到达行模板块末端的单元格**(纵向合并单元格比相邻单元格跨越更多网格行)始终渲染自己的底边。这是单元格自身的边界而非网格线,不受任何开关控制;即使在最后一条数据行内也保持可见——其下边缘位于纵向合并区内部,并非表格的下边缘。

## 分页、排序与筛选

分页、排序与筛选构成同一条 **criteria 管道**:相关 props 负责声明,两个函数负责驱动。

- `pagination` / `sortColumns` / `filterColumns` —— 声明表脚分页条、可排序列与筛选列,并给出初始 criteria(分页值读自分页模型,排序方向取各列 `defaultMethod`,筛选值取各列 `defaultValue`)。
- `fuzzyFilter` —— 模糊筛选触发模式:`'none'` 不渲染输入框;`'enter'` 仅按 Enter 提交;`'enter+blur'` 另外在失焦时若有变化也提交(保证离开输入框后可见文本与已应用条件一致);`'change'` 输入即防抖提交(client-side 友好,server-side 浪费)。Enter 提交对输入法安全(确认候选词的 Enter 不触发)且有防抖,连按只触发一次变更。`'change'` 与 Enter 的防抖为 200 毫秒;`'enter+blur'` 的失焦提交立即执行,且仅当文本与上次提交值不同时触发。
- `fuzzyPlaceholderKey` —— 模糊输入框的占位文本或 i18n key,也可通过 `configHxTable` 全局设置。默认值(`~HxCommon.TableFuzzyPlaceholder`)以 "enter to search" 结尾 —— 当 `fuzzyFilter` 模式不经 Enter 提交(`'change'`)时,请通过 `configHxTable` 或该 prop 调整文案;建议全局统一措辞,不建议各处单独覆盖。
- `onCriteriaChanged` —— 变更处理器,每次 criteria 变化触发。可选:表脚分页条随 `pagination` 声明渲染,工具栏随 `sortColumns` / `filterColumns` / `fuzzyFilter` 声明渲染,与该处理器无关。缺省时不取数 —— criteria 变化仅本地生效(客户端切片与 `renderPrepare`);服务端表格请提供它。
- `renderPrepare` —— 依据模型与当前 criteria 推导要渲染的行。

`pagination` / `sortColumns` / `filterColumns` / `fuzzyFilter` 在首次渲染时为管道播种;后续渲染中改动它们是受支持的。表格会对已应用 criteria 做对账:定义仍在的条目保留,定义消失(或筛选类型变化)的条目修剪,fuzzy/pagination 随声明消失而移除,pagination 出现时自动播种。当已应用 criteria 确有变化时,会经 `onCriteriaChanged` 发出一类 `'props-change'` 变更,工具栏与表体随之重绘。条件允许仍请保持声明静态 —— 提供处理器时每次改动都要付出一次取数,内联重建的对象也会在宿主每次重渲染时触发一次(廉价的)对账。

### criteria 管道

每次变更(每页条数、页码、排序、筛选、fuzzy、声明 props 变化)产生一份 criteria 快照 `HxTableDataCriteria` —— 变更部分加上此前累积的全部内容:

```tsx
interface HxTableDataCriteria {
    type: 'props-change' | 'page-size-change' | 'page-number-change' | 'sort-change' | 'filter-change' | 'clear-sort-and-filter' | 'fuzzy-change';
    pagination?: HxPaginationData;   // { pageNumber, pageSize, totalPages, totalItems }
    sort?: HxTableSortCriteria;      // [{ key, method: 'asc' | 'desc' }]
    filter?: HxTableFilterCriteria;  // [{ key, method?, value? }]
    fuzzy?: HxTableFuzzyCriteria;    // 解析后的 words 结构:and/or 数组,见下文
}
```

快照会传给 `onCriteriaChanged($model, data, context)`:

- **快照可变** —— 处理器内的调整(如取数后重算 `totalPages`)会保留在已应用 criteria 中。
- **resolve** 表示接受:criteria 更新,表体随之重渲染。
- **reject** 表示中止:交互回滚,维持原 criteria。

渲染时,表体以当前 criteria 执行 `renderPrepare($model, data, context)`,再按分页模型值对返回的行切片 —— 页码越界时回退到最后一页(25 条、第 5 页、每页 10 条 → 渲染最后 5 条)。

翻页(页码或每页条数)还会把表格内容的滚动位置恢复到顶部与 inline-start。筛选、排序与 fuzzy 的变更保留当前位置:它们的结果集通常原地变化,只有新内容不足以撑到原位置时浏览器才会钳制。

### onCriteriaChanged

变更处理器,**每种** criteria 变更都会触发 —— 每页条数、页码、排序、筛选、fuzzy,以及声明 props 变化(`type: 'props-change'`)。resolve 表示接受;reject 表示中止并回滚(取数失败保留上一页)。快照可变,且下一次表体渲染后,表格会把 criteria 分页与分页模型比较并静默写回差异 —— 你在 `data.pagination` 上做的修正(totals、越界页码)最终会落到表脚分页条上,无需额外工作。

写法取决于数据在哪一侧:

- **服务端**(模型只持一页):把新行取回写入模型,再在快照上修正 totals —— 请求页码越界时一并修正页码。

```tsx
const onCriteriaChanged: HxTableOnCriteriaChanged<Model> = async (_, data) => {
    const {pageNumber = 1, pageSize = 10} = data.pagination!;
    const {rows, total} = await fetchApi('/api/employees', {pageNumber, pageSize});
    model.employees = rows;
    data.pagination!.totalItems = total;
    data.pagination!.totalPages = Math.ceil(total / pageSize);
    if (pageNumber > data.pagination!.totalPages) {
        data.pagination!.pageNumber = 1;
    }
};
// renderPrepare 留空 —— promise 的 resolve/reject 即全部契约
```

- **客户端**(模型持全量):通常只需 resolve —— 排序、筛选、fuzzy、页码变化不会改变数据集;每页条数变化在 `totalItems` 仍等于全量长度时自动修正(注意事项见 `renderPrepare` 一节)。真正的工作在 `renderPrepare`(见下)。
- **混合型**(行来自服务端,fuzzy/筛选/排序只作用于当前页):resolve 即可,本地工作交给 `renderPrepare`。

注意:服务端模型只有一页,切片时 `pageNumber` 被钳制为 `1`,行号列每页从 `1` 重新开始,只有客户端模式跨页连续编号;不修 totals 的处理器会让分页条停留在旧值。

### 并发

同一时刻只允许有一个 criteria 变更请求在途。criteria 快照在变更发起时取自已应用的 criteria,并在 `onCriteriaChanged` resolve 之后整体写回;remote 响应的返回顺序也不保证与发送顺序一致。因此,**在途期间到达的第二次变更会被立即拒绝**:它的 callback 收到 `false` 和一个错误,已应用的 criteria 不变,body 也不重绘。

拒绝而不是排队:排队最终仍会遇到“第一个请求成功、第二个失败”的情况,而没有可回退的最终状态——第二个请求的目标从未被应用,但发起它的控件已经显示了它。

各来源被拒绝时的表现:

- **分页** —— `HxPagination` 把页码 / 每页条数回退到本次交互之前的值,所以显示值始终与已应用 criteria 一致。它自己发起的变更在途时,分页条会被加载层盖住(`pointer-events: auto`),页码和每页条数的 select 还带 `data-hx-temporary-paralysis`,因此从 UI 上本来就发不出第二次变更。
- **排序 / 筛选** —— 弹窗保持打开,什么也不应用;本地编辑状态还在,用户可以稍后再点确认。清除排序 / 筛选同理。
- **fuzzy** —— 见下文。

`type: 'props-change'` 的声明属性变更**有意不经过这道闸门**:它属于重大变更,阻断它会让表格停留在过期 criteria 上。它可能与同一窗口内发起的用户请求重叠,这一点是接受的。

### 被拒绝时的提示浮层

每次被拒绝的变更都会显示 id 为 `HxTableCriteriaChangeRequestRejected` 的浮层,该常量从 `@hx/components` 导出。显示一个没有对应模板的浮层是静默的空操作,所以应用不接入它就没有任何成本:

```tsx
<HxRoot>
	{/* 放在根节点下任意位置 */}
	<HxToast id={HxTableCriteriaChangeRequestRejected} type="warn"
	         message="请等待当前操作完成"
	         dismissDelay={3000}/>
	<App/>
</HxRoot>
```

- 一次被拒绝的操作对应一个浮层——点一次弹窗的确认,或每 200 ms 窗口内一次被防抖合并的 fuzzy 提交。
- 浮层的 `$model` 带有 `{type}`(`'page-number-change'`、`'sort-change'`、`'fuzzy-change'` 等),模板可以按来源给不同文案。
- 请设置自动消失时间:否则被拒绝的操作会不断堆积,需要用户手动关闭。

### fuzzy 的偏差

fuzzy 是唯一无法回退的意图来源,因为意图在输入框里,属于用户的输入。输入框保存两个值:文本本身,以及 `lastCommittedValue`(尝试提交过的文本)。提交函数在调用 `fuzzyChange` **之前**就推进 `lastCommittedValue`,所以即使这次变更没有生效,它也已经前进。

于是有两种途径到达同一种屏幕状态——输入框显示 X,而已应用的 fuzzy criteria 仍是旧值:

- **被闸门拒绝** —— 请求根本没到 `onCriteriaChanged`。
- **已发出但失败** —— 请求发出后失败,body 仍保留旧 fuzzy 文本对应的数据。

两种情况都会在下一次成功的 fuzzy 提交时自行修正:修改文本(`'change'` 模式在下一次防抖时提交),或再次按 Enter。注意 `'enter+blur'` 在提交被拒绝或失败后**不会**在失焦时重试:失焦处理在文本等于 `lastCommittedValue` 时会跳过,而后者已经前进。此时需要修改文本或再次按 Enter。

这个偏差与并发无关——任何失败的 fuzzy 请求都会留下同样的状态——它是 fuzzy 触发方式本身的属性,而不是闸门带来的。

### renderPrepare

推导表体要渲染的行 —— 应用筛选、排序与分页。它在**每次表体渲染**时运行,收到的是**活** criteria 对象(非拷贝)—— 下面的分页契约正依赖于此。words 与 fuzzy 的 criteria 到达时已**解析**为 and/or 词项数组,不是输入的原文 —— 匹配语义由 `renderPrepare` 自行实现(筛选弹窗仅为了显示才把它们重新序列化为文本)。表格还会按分页模型值对返回的行切片,页码越界回退到最后一页(25 条、第 5 页、每页 10 条 → 最后 5 条)。

- **服务端**:通常不设 —— 模型里就是要显示的行;仅在对取回的行做额外逐渲染处理时才设置。
- **客户端**:在全量内存数据上完成筛选与排序,返回命中的行,并修正过滤后的分页(契约见下)。

```tsx
const model = ERO.reactive({
    employees: [...],
    pagination: {pageNumber: 1, pageSize: 5, totalPages: 2, totalItems: 8}
});

<HxTable
    $model={model}
    $field="employees"
    headers={headers}
    columns={columns}
    rowIndex
    pagination={{ $model: model, $field: 'pagination', allowedPageSizes: [5, 10] }}
    onCriteriaChanged={async () => {
        // resolve 即可 —— 过滤后的 totals 在 renderPrepare 里修正
    }}
    renderPrepare={(_, criteria) => {
        let rows = applyFilterAndSort(model.employees, criteria);
        if (criteria.pagination != null) {
            // 以「原地修改」criteria.pagination 的方式修正过滤后的分页
            criteria.pagination.totalItems = rows.length;
            criteria.pagination.totalPages = Math.max(1, Math.ceil(rows.length / (criteria.pagination.pageSize ?? 5)));
            criteria.pagination.pageNumber = Math.min(criteria.pagination.pageNumber ?? 1, criteria.pagination.totalPages);
        }
        return rows;
    }}/>
```

- **混合型**:fuzzy/筛选/排序只作用于当前页,返回处理后的行,`criteria.pagination` 不碰。

分页修正契约:过滤后以**原地修改** `criteria.pagination` 的方式写入过滤后的 totals 与越界钳制的页码 —— 切勿整体替换对象。`renderPrepare` 返回后,表格将 criteria 分页与分页模型比较,把差异静默写回并重绘表脚分页条 —— criteria 的 `pageSize` 会先与分页模型现值对齐,写回不会改变它;筛选替换行集后,分页条无需额外工作即显示修正后的页码与总数。修正必须幂等(`renderPrepare` 每次渲染都跑):只 clamp、勿 reset —— 无条件 `pageNumber = 1` 会吞掉翻页导航。另外,过滤后的 totals 进入分页模型后,组件的每页条数自动修正不再命中(`totalItems` 不再等于全量长度)—— 上例的 clamp 已覆盖该路径。

### 排序与筛选声明

- `sortColumns`:`HxTableSortColumns`(`HxTableSortColumn[]`)—— `{ key, text, defaultMethod?: 'asc' | 'desc' }`。`key` 用于在排序 criteria 中标识该列;`defaultMethod` 给出初始方向。
- `filterColumns`:`HxTableFilterColumns`(`HxTableFilterColumn[]`)—— `{ key, text, type: 'words' | 'select' | 'm-select' | 'range', options?, defaultMethod?, defaultValue? }`。`type` 决定弹窗编辑器与取值形态:`words` —— 自由文本,空格分隔备选项、逗号以"且"组合,默认值 trim、转小写,空白即无值;`select` / `m-select` —— 从 `options` 中选取(缺省 `options` 时降级为 `words`),单选或多选选项值;`range` —— 两个值构成区间(`between` = 区间内,`not-between` = 区间外);边界值 trim、空白即无值,筛选弹窗确认时两边全空的区间行会被丢弃。`defaultMethod` 缺省为 `match`(`range` 为 `between`);`defaultValue` 给出初始 criteria。
- `fuzzyFilter`:`HxTableFuzzyFilterMode`,默认 `'none'` —— 模糊筛选触发模式(`'none'` / `'enter'` / `'enter+blur'` / `'change'`,语义见上表),也可以通过 `configHxTable` 全局设置。无论哪种模式,提交的文本都按 words 语法解析(空格 = 备选,逗号 = 且)为 `HxTableFuzzyCriteria`,与其他交互一样驱动 criteria 管道。

### 工具栏

只要声明了 `sortColumns` / `filterColumns`(非空数组)之一或 `fuzzyFilter !== 'none'`,工具栏就会渲染在内容区上方;否则完全不渲染工具栏。工具栏有两行:

- **条件行** —— 模糊输入框(启用时)、排序按钮与筛选按钮。
- **已应用条件行** —— 排序或筛选条件生效时渲染:每个已排序列一个徽章(带升/降图标),每个已筛选条件一个徽章(方法标签 + 值),外加一个清除按钮。清除会移除排序与筛选条件但保留 fuzzy 文本;发出的 criteria 类型取决于当时的内容(`'clear-sort-and-filter'`、`'sort-change'` 或 `'filter-change'`)。

排序弹层编辑一个有序的列清单:每列升/降切换、上移/下移与单行清除,一个添加列的下拉,以及确认/取消/清除按钮。确认时应用一次 `'sort-change'`,并且只有在处理器 resolve 后才关闭弹层 —— `onCriteriaChanged` reject 时弹层保持打开、暂存的编辑保留。筛选弹层与之对应:添加列下拉、按列类型受限的方法下拉(`match` / `not-match` 对 `between` / `not-between`)、按类型的取值编辑器(文本输入、`HxSelect` / `HxMSelect` 或两个区间边界输入),确认时丢弃两边全空的区间行,确认/取消/清除同样是 resolve 才关闭。

### 工具栏与弹层 i18n key

| Prop | 默认值 | 用途 |
|------|--------|------|
| `noSortColumnKey` | `'~HxCommon.TableNoSortColumn'` | 排序弹层添加列下拉,无可用列 |
| `addToSortKey` | `'~HxCommon.TableAddToSort'` | 排序弹层添加列标签 |
| `noMoreSortColumnKey` | `'~HxCommon.TableNoMoreSortColumn'` | 排序弹层下拉,选项为空 |
| `sortPopupConfirmKey` / `sortPopupCancelKey` / `sortPopupClearKey` | `Apply` / `Discard` / `Clear` 对应键 | 排序弹层底部按钮 |
| `filterMatchKey` / `filterNotMatchKey` | `'~HxCommon.TableFilterMatch'` / `TableFilterNotMatch` | words/select/m-select 方法标签 |
| `filterBetweenKey` / `filterNotBetweenKey` | `'~HxCommon.TableFilterBetween'` / `TableFilterNotBetween` | 区间方法标签 |
| `noFilterColumnKey` | `'~HxCommon.TableNoFilterColumn'` | 筛选弹层添加列下拉,无可用列 |
| `filterMatchPlaceholderKey` | `'~HxCommon.TableFilterMatchPlaceholder'` | words 取值输入框占位文本 |
| `addToFilterKey` | `'~HxCommon.TableAddToFilter'` | 筛选弹层添加列标签 |
| `noMoreFilterColumnKey` | `'~HxCommon.TableNoMoreFilterColumn'` | 筛选弹层下拉,选项为空 |
| `filterPopupConfirmKey` / `filterPopupCancelKey` / `filterPopupClearKey` | `Apply` / `Discard` / `Clear` 对应键 | 筛选弹层底部按钮 |
| `clearCriteriaKey` | `'~HxCommon.TableClearCriteria'` | 已应用条件行的清除按钮 |

### 表脚

`footerLayout` 控制分页条与操作按钮分别位于表脚的哪一侧:`'page-end'`(默认)分页条在末尾、按钮在起始;`'page-start'` 互换。表脚与表头、表体一样,在表格布局初始化完成后统一开始渲染;既没有分页也没有任何表脚按钮时不渲染。

分页 props 透传给 `HxPagination`([参见 HxPagination](./cn-hx-components-Pagination)),但 `onPageNumberChange` / `onPageSizeChange` / `onPageChanged` 不被接受 —— 它们统一经由 `onCriteriaChanged` 处理。`keepPageNumberWhenSizeChange`(默认 `true`)控制客户端每页条数变化时页码的自动调整 —— `true` 保持当前页(越界时钳到最后一页),`false` 一律回到第 1 页;自动调整只在 `totalItems` 仍等于全量数据长度时适用(注意事项见 `renderPrepare` 一节)。客户端模式下行号列跨页连续编号;服务端模式下每页从 `1` 重新开始。客户端模式下,渲染前必须在分页模型中提供 `totalPages` / `totalItems`。

`buttons` 用于启用内置操作;每个按钮只在对应配置开启时渲染(两个及以上会归入一个按钮条):

| 字段 | 类型 | 说明 |
|------|------|------|
| `addInlineRow` | `boolean \| () => object` | 向模型追加一行 —— 空对象,或工厂函数返回的对象 —— 并就地渲染 |
| `removeSelectedRows` | `boolean` | 移除移除队列中的行 |
| `removeRenderedRows` | `boolean` | 移除当前渲染的行(当前页) |
| `removeAllRows` | `boolean` | 清空模型 |
| `custom` | `ReactNode` | 与内置按钮并排渲染的额外内容 |
| `addInlineRowKey` / `removeSelectedRowsKey` / `removeRenderedRowsKey` / `removeAllRowsKey` | `ReactNode` | 各按钮文案的 i18n key 或节点;全局默认值在 `HxTableDefaults` 中,可通过 `configHxTable` 配置 |

待移除的行存放在表格级的移除队列中,通过 `HxTableContext` 暴露:`selectToRemove(rows, selected)`、`askSelectedToRemoveRows(callback)`、`askIfRowIsSelectedToRemove(row, callback)` 和 `askRenderedRows(callback)`。行内容可通过 `HxTableBodyRowContext` 的 `selectToRemove(selected)`、`isSelectedToRemove(callback)`、`rowData()` 与 `remove()` 操作自身。每次查询队列时都会按当前数据集裁剪;`acrossPagesRemoveQueue` 进一步决定其他页选中的行是保留在队列中,还是只保留当前页的行。

行选择和表头选择控件以预置组件形式提供,直接放进 `columns` / `headers` 使用:

- `HxTableRowSelectToRemoveQueue` —— 行单元格里的复选框,切换该行是否在移除队列中;`HxTableRowSelectToCategory({name})` 用于指定分类。
- `HxTableHeaderSelectToRemoveQueue` —— 选择列的表头全选复选框,覆盖当前页的行;行选择、增删、翻页后会自动重新推导状态。`HxTableHeaderSelectToCategory({name})` 用于指定分类。

命名分类通过 `HxTableContext` 暴露:`selectToCategory(rows, name, selected)`、`askIfRowIsSelectedToCategory(row, name, callback)`、`askSelectedRowsOfCategory(name, callback)` 和 `clearRowsOfCategory(name?)`;`HxTableBodyRowContext` 提供作用于当前行的同名能力。

## 行悬停高亮

鼠标悬停在任意表体单元格上时,其所属的整个数据行都会高亮(跨纵向合并单元格同样保持)。在同一行内的单元格之间移动时,高亮不会中断。

存在嵌套或分组单元格时,数据行拆分为三个悬停区域,各自独立高亮:

- **标准单元格**(含行号/操作单元格)始终作为一整行一起高亮。
- **分组单元格**始终独立悬停:悬停分组单元格只高亮该行的分组单元格,不会带亮上方的标准单元格或下方的嵌套单元格。
- **嵌套单元格**:由两个悬停 prop 控制。

  | `nestedRowIndependentHover` | `nestedRowHover` | 悬停标准行 | 悬停嵌套单元格 |
  |---|---|---|---|
  | `true`(默认) | `true` | 仅标准单元格 | 嵌套单元格 + 操作单元格 |
  | `true`(默认) | `false` | 仅标准单元格 | 标准单元格(与悬停标准行相同) |
  | `false` | `true` | 标准单元格 + 嵌套单元格 | 标准单元格 + 嵌套单元格(合为一个区域) |
  | `false` | `false` | 仅标准单元格 | 标准单元格(与悬停标准行相同) |

## 表格上下文

表格接入 hierarchy context 链（见 [Hooks](./cn-hx-components-Hooks)）：`HxTableProvider`、`HxTableBodyProvider` 以及逐行 / 逐格的 `HxTableBodyRowProvider` / `HxTableBodyCellProvider` 分别注册 `HxTableContext`、`HxTableBodyContext`、`HxTableBodyRowContext`、`HxTableBodyCellContext`。表格根节点、body 起始标记和每个 body cell 都绑定了 DOM 元素，cell 内部发起的 DOM 侧检索能解析到 cell 和 table 两级 context；行与 body 两级只能经 React 链取得（行和 body 都没有自己的 DOM 节点）。

`HxTableBodyContext` 持有嵌套行展开状态，以 `ERO.revoke` 后的原始行对象为 key——同一行的代理形态与原始形态共享同一条目。`useHxTableBody` 暴露 `isNestedRowExpanded` / `setNestedRowExpansionState` / `clearNestedRowExpansionState`；行与 cell 的 context 暴露 `hasNestedRow` / `isNestedRowExpanded` / `collapseNestedRow` / `expandNestedRow`，供 cell 内渲染的内容查询、操作所在行——行号列里的展开/收起操作符委托的也是同一组方法。`findClosestHxTableBodyRow` / `findClosestHxTableBodyCell` 可从 `HxContext` 解析出这两级 context。

## 其他行为

- `fixedStartColumns` 把行号列也算作网格第 1 列。
- `renderAsForm` 会关闭行悬停。
- `pagination` 透传除三个变更回调外的全部 `HxPaginationProps`:`$model`(默认取表格模型)、`$field`、`read`、`write`、`allowedPageSizes`(默认 `[20]`)、`showPageSize`、`loading` 及 i18n 键名。
- `configHxTable` 还接受 `headerCellIndent` / `bodyCellIndent`(默认 `'sm'`)。
- 包入口导出 `HxTable`、`HxTableType`、`configHxTable`、`HxTableSettings`，`table/types.ts` 中的全部类型，以及 context 链——`HxTableProvider` / `useHxTable`、`HxTableBodyProvider` / `useHxTableBody`、`HxTableBodyRowProvider` / `useHxTableBodyRow`、`HxTableBodyCellProvider` / `useHxTableBodyCell` 及其定义的 context 与 criteria 类型。`HxTableBody`、`HxTableToolbar`、`HxTableFooter` 等内部组件没有导出。

## 原生 DOM 事件

通过 `HxHtmlElementProps` 转发所有标准 `<div>` 事件。

## 全局配置

```ts
import { configHxTable } from '@hx/components';
configHxTable({ rowIndex: true, rowIndexMinWidth: 48, nestedRowOperatorWidth: 32, borderRadius: 'sm', footerLayout: 'page-end' });
```
