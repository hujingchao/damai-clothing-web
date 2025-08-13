<template>
  <div style="margin: 10px;">
    <div style="height: 100%;width: 100%">
      <h2 style="height: 100%;border-left: rgba(26, 142, 252, 1) 5px solid">
        <span style="font-weight: bold; margin-left: 10px">生产信息</span>
      </h2>
      <el-row style="background-color: rgba(255, 255, 255, 0)"
              :gutter="20">
        <el-col :span="6"
                style="min-width: 260px"
                v-for="(item, index) in myCardData"
                :key="index">
          <transition name="el-zoom-in-top">
            <my-card :data-source="item" />
          </transition>
        </el-col>
      </el-row>
    </div>
    <el-row :gutter="20">
      <!-- <el-col :span="10">
        <div style="height: 100%;width: 100%;margin-top: 20px;">
          <chalet-info-card :data-source="noticeData" />
        </div>
      </el-col> -->
      <el-col :span="24">
        <div style="height: 100%;width: 100%;margin-top: 20px;">
          <disease-warning-card :data-source="chaletData" />
        </div>
      </el-col>
    </el-row>
    <div style="height: 100%;width: 100%;margin-top: 20px;">
      <alarm-card ref="alarmCard"
                  :data-source="prdMoCountSevenDates"
                  :filterParams="moFilterParams"
                  @searchEvent="listMoCountFunc" />
    </div>
  </div>
</template>

<script>
import { getProductionInfo, listTop10InvInfo, listMoCount } from "@/api/system/dashboard"
export default {
  components: {
    myCard: () => import("../components/MyCard"),
    myEnvironmentCard: () => import("../components/EnvironmentCard"),
    varietiesCard: () => import("../components/VarietiesCard"),
    ChaletInfoCard: () => import("../components/ChaletInfoCard"),
    AlarmCard: () => import("../components/AlarmCard"),
    DiseaseWarningCard: () => import("../components/DiseaseWarning"),
  },
  data() {
    return {
      // 顶部信息的数据
      myCardData: [
        {
          name: "日完工量",
          count: null,
          unitName: "PCS",
          bgClass: "bg-1-1",
          myBgClass: "bg-1-2",
          precision: 0,
        },
        {
          name: "在制量",
          count: null,
          unitName: "PCS",
          bgClass: "bg-2-1",
          myBgClass: "bg-2-2",
          precision: 0,
        },
        {
          name: "今日薪资",
          count: null,
          unitName: "元",
          bgClass: "bg-3-1",
          myBgClass: "bg-3-2",
          precision: 3,
        },
      ],
      // 订单数据
      myEnvironmentData: {
        prdBom: {
          title: "物料清单",
          count: 235,
          iconName: "purchase-order-white",
          bgColor: "rgba(242, 99, 123, 1)",
        },
        prdRoute: {
          title: "工艺路线",
          count: 317,
          iconName: "in-enclosure-white",
          bgColor: "rgba(59, 160, 255, 1)",
        },
        prdMo: {
          title: "生产订单",
          count: 324,
          iconName: "prd-mo-white",
          bgColor: "rgba(246, 171, 121, 1)",
        },
        prdOperPlan: {
          title: "工艺流程卡",
          count: 362,
          iconName: "sale-order-white",
          bgColor: "rgba(137, 175, 242, 1)",
        },
        prdReportWork: {
          title: "生产报工",
          count: 421,
          iconName: "prd-oper-white",
          bgColor: "rgba(250, 211, 55, 1)",
        },
        prdInstock: {
          title: "生产入库",
          count: 248,
          iconName: "prd-instock-white",
          bgColor: "rgba(54, 203, 203, 1)",
        },
        prdPickMtrl: {
          title: "生产领料",
          count: 311,
          iconName: "pick-mtrl-white",
          bgColor: "rgba(151, 95, 228, 1)",
        },
        prdReturnMtrl: {
          title: "生产退料",
          count: 14,
          iconName: "sale-out-stock-white",
          bgColor: "rgba(106, 125, 142, 1)",
        },
      },
      // 饼状图数据
      pieData: [
        {
          value: 463,
          name: "成品1",
        },
        {
          value: 395,
          name: "成品2",
        },
        {
          value: 157,
          name: "成品3",
        },
      ],
      // 公告信息数据
      noticeData: [
        // {
        //   type: "人事行政",
        //   title: "法大师傅十分",
        //   publisher: "18299999999",
        //   publishTime: "2023-03-10 15:02:37",
        // },
        // {
        //   type: "人事行政",
        //   title: "法大师傅十分",
        //   publisher: "18299999999",
        //   publishTime: "2023-03-10 15:02:37",
        // },
        // {
        //   type: "人事行政",
        //   title: "法大师傅十分",
        //   publisher: "18299999999",
        //   publishTime: "2023-03-10 15:02:37",
        // },
        // {
        //   type: "人事行政",
        //   title: "法大师傅十分",
        //   publisher: "18299999999",
        //   publishTime: "2023-03-10 15:02:37",
        // },
        // {
        //   type: "人事行政",
        //   title: "法大师傅十分",
        //   publisher: "18299999999",
        //   publishTime: "2023-03-10 15:02:37",
        // },
      ],
      moFilterParams: {
        dateType: '本周'
      },
      // 7日生产订单趋势数据
      prdMoCountSevenDates: {
        dateList: [],
        countList: [],
      },
      // 库存数据
      chaletData: [],
    };
  },
  methods: {
    init() {
      this.getProductionInfoFunc()
      this.listTop10InvInfoFunc()
      this.listMoCountFunc()
    },
    /** 查询生产信息 */
    getProductionInfoFunc() {
      getProductionInfo().then((res) => {
        this.myCardData[0].count = res.data.todayFinishedQty
        this.myCardData[1].count = res.data.inProductionQty
        this.myCardData[2].count = res.data.todaySalary
      })
    },
    /** 查询前十库存数据 */
    listTop10InvInfoFunc() {
      listTop10InvInfo().then((res) => {
        this.chaletData.splice(0)
        this.chaletData.push(...res.data)
      })
    },
    /** 查询生产订单量 */
    listMoCountFunc() {
      listMoCount(this.moFilterParams).then((res) => {
        this.prdMoCountSevenDates.dateList = res.data.dateList
        this.prdMoCountSevenDates.countList = res.data.countList
        this.$refs.alarmCard.init()
      })
    },
    pieDataJia() {
      return [
        {
          "value": 190000,
          "name": "免焊卡扣(312211-0010001)"
        },
        {
          "value": 16865,
          "name": "接地线(312101-0000025)"
        },
        {
          "value": 34000,
          "name": "扎带(320271-1040200)"
        },
        {
          "value": 10000,
          "name": "接地线(312102-0000040)"
        },
        {
          "value": 20000,
          "name": "螺母(312201-0000010)"
        },
        {
          "value": 24000,
          "name": "螺母(312201-0000012)"
        },
        {
          "value": 11250,
          "name": "通丝(312181-0000010)"
        },
        {
          "value": 14000,
          "name": "通丝(312181-0000012)"
        },
        {
          "value": 4000,
          "name": "铜鼻子(321132-0150004)"
        },
        {
          "value": 4000,
          "name": "铜鼻子(321132-0150003)"
        },
      ]
    },
  },
  mounted() {
    this.init();
  },
  computed: {},
};
</script>
