<template>
  <el-card :body-style="{padding: '20px 0 20px 20px'}" shadow="always" style="margin-top: 5px;min-width: 260px;border-radius: 20px" >
    <el-row>
      <el-col :span="16">
        <h4 style="font-size: 16px; font-weight: bold;">{{ dataSource.name }}</h4>
        <h3 style="font-size: 20px; font-weight: bold;"><count-to :start-val="0" :end-val="dataSource.count" :duration="2000" class="card-panel-num" :decimals="dataSource.precision"/><span>{{ dataSource.unitName }}</span></h3>
      </el-col>
      <el-col :offset="1" :span="2">
        <div class="my-icon-class" :class="[dataSource.bgClass]"></div>
      </el-col>
    </el-row>
    <div class="my-bg-class" :class="dataSource.myBgClass" style="margin-top: 10px;"></div>
  </el-card>
</template>

<script>
export default {
  name: "index",
  components: {
    CountTo: () => import('vue-count-to')
  },
  props: ["dataSource", "iconColor"],
  data() {
    return {
      styleObject: {
        fontSize: '40px',
        marginRight: '10px'
      }
    }
  }
}
</script>

<style scoped>

.my-icon-class {
  width: 65px;
  height: 50px;
  margin-top: 25px;
  /*background: url("~@/assets/images/lansheguanli.png") no-repeat;*/
  background-size: cover;
}

.bg-1-1 {
  background: url("~@/assets/images/lansheguanli.png") no-repeat;
}

.bg-2-1 {
  background: url("~@/assets/images/cunlanzongliang.png") no-repeat;
}

.bg-3-1 {
  background: url("~@/assets/images/juanshemianji.png") no-repeat;
}

.bg-4-1 {
  background: url("~@/assets/images/yangzhizhonglei.png") no-repeat;
}

.my-bg-class {
  width: 95%;
  height: 25px;
  /*background: url("~@/assets/images/lansheguanli-1.png");*/
}

.bg-1-2 {
  background: url("~@/assets/images/lansheguanli-1.png");
}

.bg-2-2 {
  background: url("~@/assets/images/cunlanzongliang-1.png");
}

.bg-3-2{
  background: url("~@/assets/images/juanshemianji-1.png");
}

.bg-4-2 {
  background: url("~@/assets/images/yangzhizhonglei-1.png");
}

</style>
