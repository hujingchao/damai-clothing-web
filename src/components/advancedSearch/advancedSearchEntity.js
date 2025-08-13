let field = {
  key : null, // 字段对应后台的值，必录
  value : null, //字段的值，必录
  label : null, //字段的标题（显示的文本），必录
  type : null, //字段类型：String、List、date、datetime、daterange、datetimerange、amountRange。默认String
  options :[], //type为List时必录，代表List的下拉选项
  format :{ value: 'value', label: 'label' },
  placeholder : null
}

// daterange、datetimerange、amountRange 数据类型是数组，['',''],['',''],[null,null]

export default function getAdvancedSearchFieldItem() {
  return this.field
}
