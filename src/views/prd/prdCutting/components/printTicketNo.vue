<template>
  <div>
    <el-dialog v-dialogDrag append-to-body :visible.sync="visible" title="打印票菲" top="1vh" width="90%"
      @opened="openEvent" destory-on-close>
      <el-table :data="tickets" @selection-change="handleSelectionChange" max-height="500px" border>
        <el-table-column type="selection" width="55" align="center"></el-table-column>
        <el-table-column label="主图" width="90px" prop="mainPic">
          <template slot-scope="scope">
            <el-image v-if="scope.row.mainPic" style="width: 80px; height: 80px" :src="scope.row.mainPic" fit="cover"
              :preview-src-list="[scope.row.mainPic]"></el-image>
          </template>
        </el-table-column>
        <el-table-column label="大货款号" :min-width="150" prop="productName" align="center"></el-table-column>
        <el-table-column label="颜色" :min-width="80" prop="color" align="center"></el-table-column>
        <el-table-column label="规格尺码" :min-width="80" prop="specification" align="center"></el-table-column>
        <el-table-column label="总数量" :min-width="80" prop="qty" align="center"></el-table-column>
        <el-table-column label="已上数数量" :min-width="80" prop="reportedQty" align="center"></el-table-column>
        <el-table-column label="票据号" :min-width="80" prop="ticketNo" align="center"></el-table-column>
        <el-table-column label="条形码" :min-width="150" prop="barcode" align="center">
          <template slot-scope="scope">
            <img :src="scope.row.url" style="width: 80px;" />
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="visible = false" size="mini"
          style="background: #f2f2f2;color: #323232;border-radius: 0px;font-size: 14px;">取 消</el-button>
        <el-button type="primary" @click="confirmEvent" size="mini"
          style="background: #66b1ff;color: #FFF;border-radius: 0px;font-size: 14px;">打 印</el-button>
      </span>
    </el-dialog>
    <print-view ref="PrintView" id="PrintView" style="display: none" :multipleSelection="multipleSelection" />
  </div>
</template>

<script>
// import JsBarcode from "jsbarcode";
import QRCode from 'qrcode'
import printView from "./print";
export default {
  name: 'printTicketNo',
  components: {
    printView,
  },
  props: {
    tickets: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      visible: false,
      multipleSelection: [],
      isShow: false
    }
  },
  methods: {
    openEvent() {
      this.multipleSelection.splice(0)
      this.$nextTick(() => {
        this.tickets.forEach((ticket, index) => {
          let text = `no:${ticket.ticketNo};id:${ticket.cuttingTicketItemId}`
          QRCode.toDataURL(text, { width: 4 }).then((url) => {
            this.$set(ticket, 'url', url)
          })
          // let options = {
          //   format: "CODE128",
          //   text: text,//等同于JsBarcode第二个参数 
          //   fontSize: 10,//条形码下方文字的大小
          //   height: 100,//条形码的高度
          //   width: 2.5,//条形码 条的宽度不是总体的宽度 (宽度过小 扫描枪会扫描不出来 天坑我踩过)
          //   displayValue: false,//隐藏条形码下方文本
          // };
          // // JsBarcode第一个参数是容器ID名 第二个参数是条形码扫描后的内容(默认条形码的内容会在条形码下方展示) 第三个参数是方法的配置项(具体配置查看官网)
          // JsBarcode("#barcode-" + index, text, options);
        })
      })
    },
    confirmEvent() {
      if(!this.multipleSelection || this.multipleSelection.length == 0) {
        this.multipleSelection.push(...this.tickets)
      }
      this.$refs.PrintView.dialogVisible = true;
    },
    handleSelectionChange(val) {
      this.multipleSelection.splice(0)
      this.multipleSelection.push(...val)
    }
  }
}
</script>
