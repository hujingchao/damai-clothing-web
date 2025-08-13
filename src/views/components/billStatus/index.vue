<template>
  <div>
    <span style="color: #F56C6C;"
          v-if="billStatus === 0">未提交</span>
    <span style="color: #E6A23C;"
          v-else-if="billStatus === 1">流转中</span>
    <span style="color: #67C23A;"
          v-else-if="billStatus === 2">已完成</span>
    <span style="color: #F56C6C;"
          v-else-if="billStatus === 3">重新审核</span>
    <span style="color: #909399;"
          v-else>暂存</span>
  </div>
</template>

<script>
export default {
  props: {
    billStatus: {
      type: Number,
      required: true
    }
  }
}
</script>

<style>
</style>