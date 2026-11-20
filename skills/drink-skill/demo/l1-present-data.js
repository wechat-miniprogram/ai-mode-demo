/**
 * L1 模板静态 present data 用例（JS 对象）。
 * 协议见 wxapplib/src/agent-runtime/docs/ui-l1-templates.md §5
 *
 * AtomicAPI 返回 structuredContent 时可参考这些结构；
 * Workflow present.transform 产出同构 data。
 */

/** tab-section-picker — 多分类选品（复购场景） */
const TAB_SECTION_PICKER = {
  title: '为您找到这些',
  subtitle: '已为您预选推荐项，点击可取消',
  pickerMode: 'single_select',
  optionAuxLabel: '详情',
  sections: [
    {
      id: 'yuzu',
      label: '蜂蜜柚子茶',
      required: false,
      selectionMode: 'single',
      options: [
        {
          id: '315',
          title: '蜂蜜柚子茶',
          subtitle: '热饮 · 标准杯',
          description: '韩国柚子酱搭配蜂蜜，温润解腻，四季皆宜',
          extra: '¥12',
          image: 'https://coffeebar.ext.pinquest.cn/uploads/goods/20250330/174327153667e83670dc047.jpg',
          tags: ['热饮', '招牌'],
          badge: '推荐',
          recommended: true,
        },
      ],
    },
    {
      id: 'pineapple',
      label: '凤梨美式',
      required: false,
      selectionMode: 'single',
      options: [
        {
          id: '353',
          title: '凤梨美式',
          subtitle: '冰饮 · 大杯',
          description: '鲜榨凤梨汁融合美式咖啡，清爽带果香',
          extra: '¥18',
          image: 'https://coffeebar.ext.pinquest.cn/uploads/goods/20251210/17653523176939237d0eb54.jpg',
          tags: ['冰饮', '果咖'],
          recommended: true,
        },
      ],
    },
  ],
  footer: { primaryLabel: '去结算', secondaryLabel: '返回' },
}

/** single-select-list — 单一维度单选 */
const SINGLE_SELECT_LIST = {
  title: '选择凤梨美式规格',
  subtitle: '共 2 个可选项',
  selectedId: '353',
  options: [
    {
      id: '353',
      title: '凤梨美式',
      subtitle: '冰饮 · 大杯',
      extra: '¥18',
      image: 'https://coffeebar.ext.pinquest.cn/uploads/goods/20251210/17653523176939237d0eb54.jpg',
      tags: ['冰饮', '果咖'],
      recommended: true,
      auxLabel: '详情',
    },
    {
      id: '353_hot',
      title: '凤梨美式（热）',
      subtitle: '热饮 · 大杯',
      extra: '¥18',
    },
  ],
  footer: { primaryLabel: '确认下单', secondaryLabel: '返回' },
}

/** multi-select-list — 多选加购 */
const MULTI_SELECT_LIST = {
  title: '选择加购饮品',
  subtitle: '可多选，最多 2 杯',
  selectedIds: ['195'],
  maxSelect: 2,
  maxSelectHint: '本单最多加购 2 杯哦',
  options: [
    { id: '195', title: '拿铁', subtitle: '奶咖', extra: '¥18', recommended: true },
    { id: '299', title: '生椰拿铁', subtitle: '奶咖', extra: '¥20' },
    { id: '393', title: '焦糖蜂窝拿铁', subtitle: '奶咖', extra: '¥20' },
  ],
  footer: { primaryLabel: '确认加购', secondaryLabel: '返回' },
}

/** summary-confirm — 订单摘要确认 */
const SUMMARY_CONFIRM = {
  title: '请确认订单',
  subtitle: '确认后将创建订单',
  groups: [
    {
      title: '饮品',
      items: [
        { label: '蜂蜜柚子茶', value: '热饮 · 标准杯', extra: '¥12' },
        { label: '凤梨美式', value: '冰饮 · 大杯', extra: '¥18' },
      ],
    },
    {
      title: '配送',
      items: [
        { label: '取餐方式', value: '到店自取' },
        { label: '预计等待', value: '约 5 分钟' },
      ],
    },
  ],
  total: { label: '预估合计', value: '¥30' },
  primaryLabel: '确认下单',
  secondaryLabel: '返回修改',
}

/** info-detail — 订单 / 预约详情 */
const INFO_DETAIL = {
  title: '订单详情',
  status: { label: '待支付', variant: 'warning' },
  fields: [
    { label: '订单号', value: 'D20260805001' },
    { label: '预计取餐', value: '16:45' },
  ],
  sections: [
    {
      title: '商品',
      items: [
        { id: 'line_1', label: '蜂蜜柚子茶', value: '热饮 · 标准杯 ×1', extra: '¥12' },
        { id: 'line_2', label: '凤梨美式', value: '冰饮 · 大杯 ×1', extra: '¥18' },
      ],
    },
  ],
  primaryLabel: '去结算',
}

module.exports = {
  TAB_SECTION_PICKER,
  SINGLE_SELECT_LIST,
  MULTI_SELECT_LIST,
  SUMMARY_CONFIRM,
  INFO_DETAIL,
}
