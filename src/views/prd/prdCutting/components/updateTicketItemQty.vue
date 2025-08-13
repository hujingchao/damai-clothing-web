<template>
  <el-dialog v-dialogDrag
             append-to-body
             :visible.sync="visible"
             title="改菲"
             top="1vh"
             @opened="openEvent"
             width="90%">
    <el-table :data="tickets"
              max-height="500px"
              border>
      <el-table-column type="selection"
                       width="55"
                       align="center"></el-table-column>
      <el-table-column label="主图"
                       width="90px"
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
                       :min-width="150"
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
      <el-table-column label="数量"
                       :min-width="80"
                       prop="saveQty"
                       align="center"></el-table-column>
      <el-table-column label="已上数数量"
                       :min-width="80"
                       prop="reportedQty"
                       align="center"></el-table-column>
      <el-table-column label="票据号"
                       :min-width="80"
                       prop="ticketNo"
                       align="center"></el-table-column>
      <el-table-column label="总数量"
                       :min-width="80"
                       prop="qty"
                       align="center">
        <template slot-scope="scope">
          <el-input-number v-model="scope.row.qty"
                           style="width: 100%;"
                           placeholder="请输入改菲后数量"></el-input-number>
        </template>
      </el-table-column>
    </el-table>

    <span slot="footer"
          class="dialog-footer">
      <el-button :loading="loading"
                 @click="visible = false"
                 size="mini"
                 style="background: #f2f2f2;color: #323232;border-radius: 0px;font-size: 14px;">取 消</el-button>
      <el-button :loading="loading"
                 type="primary"
                 @click="confirmEvent"
                 size="mini"
                 style="background: #66b1ff;color: #FFF;border-radius: 0px;font-size: 14px;">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { batchUpdateTicketItemQty } from "@/api/prd/prdCutting"
export default {
  name: 'updateTicketItemQty',
  props: {
    tickets: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      visible: false,
      loading: false,
    }
  },
  methods: {
    openEvent() {
      this.tickets.forEach(t => {
        t.oldQty = t.qty
      })
    },
    confirmEvent() {
      this.$confirm("确认改菲？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.loading = true
        let datas = []
        this.tickets.forEach(t => {
          if (t.oldQty != t.qty) {
            datas.push({
              cuttingTicketItemId: t.cuttingTicketItemId,
              qty: t.qty
            })
          }
        })
        batchUpdateTicketItemQty(datas).then((res) => {
          this.$message.success("改菲成功！")
          this.visible = false
        }).finally(() => {
          this.loading = false
        });
      });
    }
  }
}
</script>

<style>
</style>