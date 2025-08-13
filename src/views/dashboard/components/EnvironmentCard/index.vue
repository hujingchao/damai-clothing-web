<template>
  <el-card style="border-radius: 20px">
    <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid">
      <el-row :gutter="20">
        <el-col :span="16">
          <span style="font-weight: bold; margin-left: 10px">订单数据</span>
        </el-col>
      </el-row>

    </h2>
    <el-row :gutter="20">
      <el-col :span="12" v-for="(item, index) in environmentData" :key="index" style="padding: unset">
        <env-card :data-item="item" />
      </el-col>
    </el-row>
  </el-card>
</template>

<script>

export default {
  name: "index",
  props: ["environmentData"],
  components: {
    EnvCard: () => import('./EnvCard'),
  },
  data() {
    return {
      // 圈舍的id
      id: null
    }
  },
  methods: {
  }
}
</script>

<style scoped>

</style>
