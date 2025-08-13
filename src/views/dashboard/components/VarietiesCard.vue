<template>
  <div>
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid">
          <span style="font-weight: bold; margin-left: 10px">产品总量</span>
          <span style="font-weight: bold; margin-left: 10px; font-size: 16px;">(TOP10)</span>
        </h2>
      </div>
      <div class="echart" id="mychart" :style="myChartStyle"></div>
    </el-card>
  </div>
</template>

<script>
// 引入 ECharts 主模块
import * as echarts from "echarts";

export default {
  name: "VarietiesCard",
  props: {
    pieData: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data() {
    return {
      myChart: {},
      pieName: [],
      myChartStyle: {
        float: "left",
        width: "100%",
        height: "400px",
      }, //图表样式
    };
  },
  methods: {
    init() {
      this.initDate();
      this.initEcharts();
    },
    initDate() {
      console.log(
        "🚀 ~ file: VarietiesCard.vue:44 ~ initDate ~ this.pieData:",
        this.pieData
      );
      for (let i = 0; i < this.pieData.length; i++) {
        this.pieName[i] = this.pieData[i].name;
      }
    },
    initEcharts() {
      // 饼图
      const option = {
        legend: {
          // 图例
          type: "scroll", // 图例较多时，可上下滑动
          orient: "vertical",
          x: "right",
          data: this.pieName,
          // right: "10%",
          // top: "20%",
        },
        series: [
          {
            type: "pie",
            radius: ["40%", "80%"], //饼图半径
            avoidLabelOverlap: false,
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)",
              },
              normal: {
                label: {
                  show: true,
                  formatter: "{b} : {c} ({d}%)", //带当前图例名 + 百分比
                  // formatter: '{d}%' //只要百分比
                },
                labelLine: {
                  show: true,
                },
              },
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 3,
            },
            // 鼠标focus时数据显示在哪里
            label: {
              show: false,
              formatter: "{b} : {c} ({d}%)", // b代表名称，c代表对应值，d代表百分比
              position: "center",
              emphasis: {
                show: true,
              },
            },
            labelLine: {
              show: false,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "50",
                fontWeight: "bold",
              },
            },
            data: this.pieData,
          },
        ],
        // title: {
        //   // 设置饼图标题，位置设为顶部居中
        //   text: "",
        //   top: "0%",
        //   left: "right"
        // },
      };
      // const optionFree = {
      //   xAxis: {},
      //   yAxis: {},
      //   series: [
      //     {
      //       data: this.seriesData,
      //       type: "line",
      //       smooth: true
      //     }
      //   ]
      // };

      if (this.pieData.length > 0) {
        this.myChart = echarts.init(document.getElementById("mychart"));
        this.myChart.setOption(option);
      } else {
        let alarmChart = document.getElementById("alarmChart");
        if (!!alarmChart) {
          alarmChart.innerHTML = "-暂无相关数据-";
          alarmChart.style.cssText =
            "text-align:center; color: #999; border: none;line-height: 300px";
        }
      }

      if (this.pieData.length > 0) {
        //随着屏幕大小调节图表
        window.addEventListener("resize", () => {
          this.myChart.resize();
        });
      }
    },
  },
};
</script>

<style scoped>
.box-card {
  border-radius: 20px;
  /*margin-left: 100px;*/
  /*margin-top:  50px;*/
}
</style>
