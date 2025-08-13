<template>
  <div>
    <el-card class="box-card">
      <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid">
        <span style="font-weight: bold; margin-left: 10px">公告信息</span>
        <span style="font-size: 14px;"> (展示最近10条)</span>
      </h2>
      <el-table
        :data="dataSource"
        stripe
        style="width: 100%; font-size: 14px;"
        height="250">
        <el-table-column prop="type" label="公告类型" width="120" />
        <el-table-column prop="title" label="公告标题" width="180" />
        <el-table-column prop="publisher" label="发布人" width="160" />
        <el-table-column prop="publishTime" label="发布时间" width="160" />
      </el-table>
    </el-card>
  </div>
</template>

<script>

export default {
  name: "ChaletInfoCard",
  props: ['dataSource'],
  data() {
    return {
    }
  },
  methods: {
  },
  mounted() {
  }
}
</script>

<style scoped>

.box-card {
  border-radius: 20px
}

</style>
