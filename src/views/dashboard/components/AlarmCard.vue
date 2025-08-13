<template>
  <div>
    <el-card class="box-card">
      <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid; display: flex;justify-content: space-between;">
        <span style="font-weight: bold; margin-left: 10px">生产订单量</span>
        <el-select v-model="filterParams.dateType"
                   @change="searchEvent"
                   size="mini">
          <el-option v-for="item in dateTypeOptions"
                     :key="item.value"
                     :value="item.value"
                     :label="item.label"></el-option>
        </el-select>
      </h2>
      <div class="echart"
           id="alarmChart"
           ref="alarmChart" />
    </el-card>
  </div>
</template>

<script>
// 引入 ECharts 主模块
import * as echarts from 'echarts'

export default {
  name: "AlarmCard",
  props: [
    "dataSource", "filterParams"
  ],
  data() {
    return {
      myChart: {},
      weekList: [],
      dateTypeOptions: [
        { value: '本周', label: '本周' },
        { value: '本月', label: '本月' },
        { value: '本季度', label: '本季度' },
        { value: '本年', label: '本年' },
      ]
    }
  },
  methods: {
    getWeekDataList() {
      //根据日期获取本周周一~周日的年-月-日
      let weekList = [];
      let date = new Date();
      //判断本日期是否为周日，获取本周一日期
      if (date.getDay() == "0") {
        date.setDate(date.getDate() - 6);
      } else {
        date.setDate(date.getDate() - date.getDay() + 1);
      }
      let myDate = date.getDate();
      let myMonth = date.getMonth() + 1;
      if (date.getDate() < 10) {
        myDate = '0' + myDate;
      }
      if (date.getMonth() + 1 < 10) {
        myMonth = '0' + myMonth;
      }
      weekList.push(myMonth + "-" + myDate);
      // 获取周二以后日期
      for (let i = 0; i < 6; i++) {
        date.setDate(date.getDate() - 1);
        myDate = date.getDate();
        myMonth = date.getMonth() + 1;
        if (date.getDate() < 10) {
          myDate = '0' + myDate;
        }
        if (date.getMonth() + 1 < 10) {
          myMonth = '0' + myMonth;
        }
        weekList.push(myMonth + "-" + myDate);
      }
      // console.log(weekList);
      return weekList
    },
    initDate() {
      this.weekList = this.getWeekDataList();
    },
    init() {
      this.initEcharts()
    },
    initEcharts() {
      const option = {
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: this.dataSource['dateList']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            data: this.dataSource['countList'],
            type: 'line',
            symbolSize: '10',
            areaStyle: {},
            itemStyle: {
              normal: {
                label: {
                  show: true
                }
              }
            }
          }
        ]
      };
      // this.myChart = echarts.init(document.getElementById("alarmChart"));
      this.myChart = echarts.init(this.$refs.alarmChart);
      this.myChart.setOption(option);
      //随着屏幕大小调节图表
      window.addEventListener("resize", () => {
        this.myChart.resize();
      });
    },
    searchEvent(val){
      this.$emit('searchEvent', val)
    }
  }
}
</script>

<style scoped>
.box-card {
  border-radius: 20px;
}

.echart {
  width: 100%;
  height: 290px;
}
</style>
