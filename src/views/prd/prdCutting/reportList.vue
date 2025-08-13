<template>
  <el-table :data="tableData"
            :max-height="heightNumber"
            border>
    <el-table-column type="selection"
                     width="55"
                     align="center"></el-table-column>
    <el-table-column label="主图"
                     align="center"
                     :width="90"
                     prop="mainPic">
      <template slot-scope="scope">
        <el-image v-if="scope.row.mainPic"
                  style="width: 80px; height: 80px"
                  :src="scope.row.mainPic"
                  fit="cover"
                  :preview-src-list="[scope.row.mainPic]"></el-image>
      </template>
    </el-table-column>
    <el-table-column label="大货款号"
                     :min-width="200"
                     prop="productName"
                     align="center"></el-table-column>
    <el-table-column label="颜色"
                     :min-width="80"
                     prop="color"
                     align="center"></el-table-column>
    <el-table-column label="规格尺码"
                     :min-width="80"
                     prop="specification"
                     align="center"></el-table-column>
    <el-table-column label="工票号"
                     :min-width="120"
                     prop="ticketNo"
                     align="center"></el-table-column>
    <el-table-column label="工序"
                     :min-width="80"
                     prop="procedureName"
                     align="center"></el-table-column>
    <el-table-column label="上数数量"
                     :min-width="80"
                     prop="reportedQty"
                     align="center"></el-table-column>
    <el-table-column label="上数人"
                     :min-width="80"
                     prop="reporter"
                     align="center"></el-table-column>
    <el-table-column label="上数时间"
                     :min-width="100"
                     prop="reportTime"
                     align="center">
      <template slot-scope="scope">
        <span>{{scope.row.reportTime|dateFilter}}</span>
      </template>
    </el-table-column>
    <el-table-column label="制单人"
                     :min-width="80"
                     prop="creator"
                     align="center"></el-table-column>
  </el-table>
</template>

<script>
import { listReportByCuttingId } from "@/api/prd/prdCutting"
export default {
  name: 'prdCuttingReportList',
  data() {
    return {
      tableData: [],
      /** 列表高度 */
      heightNumber: '550px',
    }
  },
  created() {
    this.heightNumber = (document.body.clientHeight - 100) + 'px';
    this.tableData.splice(0)
    let cuttingId = this.$route.query.cuttingId
    listReportByCuttingId({ cuttingId }).then((res) => {
      this.tableData = res.data
    }).catch((err) => {

    });
  }
}
</script>

<style>
</style>