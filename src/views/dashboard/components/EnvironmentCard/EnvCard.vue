<template>
  <el-card shadow="never" style="border: unset">
    <el-row type="flex" justify="center" align="middle">
      <el-col :span="10">
        <div style="width: 64px;height: 64px;border-radius: 32px;" :style="{backgroundColor: dataItem.bgColor}">
          <svg-icon :icon-class="dataItem.iconName" class-name="dashboard-icon" />
        </div>
      </el-col>
      <el-col :span="10" align="center">
        <div style="height: 64px">
          <span style="font-size: 15px;font-weight: 700;">{{dataItem.title}}</span>
          <br>
          <span :class="typeof dataItem.count == 'number' ? 'number-class' : 'str-class '">{{dataItem.count}}</span>
        </div>
      </el-col>
    </el-row>
    <div style="width: 60%;border: rgba(228, 228, 228, 1) 1px solid;margin-left: 20%;margin-top: 10px"></div>
  </el-card>
</template>

<script>
export default {
  name: "EnvCard",
  props: ["dataItem"],
}
</script>

<style scoped>

/deep/ .el-card__body {
  padding: 20px 0;
}

.number-class {
  font-size: 35px;
  font-weight: 900;
}

.str-class {
  font-size: 25px;
  font-weight: 900;
}

</style>
