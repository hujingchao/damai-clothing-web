<template>
  <div style="height: 100%">
    <el-card class="box-card" style="height: 100%">
      <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid">
        <span style="font-weight: bold; margin-left: 10px">库存数据</span>
        <span style="font-weight: bold; margin-left: 10px; font-size: 16px;">(TOP10)</span>
      </h2>
      <el-table
        :data="dataSource"
        stripe
        style="width: 100%;">
        <el-table-column prop="repositoryCode" align="center" label="仓库编码" width="100" />
        <el-table-column prop="repositoryName" align="center" label="仓库名称" width="100" />
        <el-table-column prop="productSn" align="center" label="产品编码" min-width="180" />
        <el-table-column prop="productName" align="center" label="产品名称" min-width="220" />
        <el-table-column prop="sjNumber" align="center" label="商家编码" width="100" />
        <el-table-column prop="color" align="center" label="颜色" width="180" />
        <el-table-column prop="specification" align="center" label="规格" width="180" />
        <el-table-column prop="qty" align="center" label="数量" width="120" />
        <el-table-column prop="piQty" align="center" label="匹数" width="120" />
      </el-table>
    </el-card>
  </div>
</template>

<script>
export default {
  name: "DiseaseWarning",
  props: {
    dataSource: {
      type: Array,
      default: []
    }
  }
}
</script>

<style scoped>

.box-card {
  border-radius: 20px
}

</style>
