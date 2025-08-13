<template>
  <div>
    <el-dialog v-dialogDrag append-to-body :visible.sync="visible" title="打印包号" top="1vh" width="90%"
      @opened="openEvent">
      <el-table :data="packages" max-height="500px" @selection-change="handleSelectionChange" border>
        <el-table-column type="selection" width="55" align="center"></el-table-column>
        <el-table-column label="包号" :min-width="80" prop="packageNo" align="center"></el-table-column>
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
    <print-view ref="PrintView" id="PrintView" style="display: none" :lotList="lotList" />
  </div>
</template>

<script>
import { getMaterialsByLots } from '@/api/inv/invInventory'
import printView from './print.vue'
import QRCode from 'qrcode'
export default {
  components: {
    printView
  },
  name: 'printPackageNo',
  props: {
    packages: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      multipleSelection: [],
      visible: false,
      materialDTOS: [],
      lotList: [
        {
          key:"1"
        }
      ]
    }
  },
  methods: {
    openEvent() {
      this.multipleSelection.splice(0)
      this.$nextTick(() => {
        this.packages.forEach((p, index) => {
          let text = p.packageNo
          QRCode.toDataURL(text, { width: 4 }).then((url) => {
            this.$set(p, 'url', url)
          })
        })
      })
    },
    confirmEvent() {
      let lots = []
      if(!this.multipleSelection || this.multipleSelection.length == 0) {
        this.packages.map(va => {
          lots.push(va.packageNo)
        })
      } else {
        this.multipleSelection.map(va => {
          lots.push(va.packageNo)
        })
      }
      getMaterialsByLots(lots).then(res => {
        this.materialDTOS = res.data
        let arr = this.classifyArrayGroupBySameFieldVBeta(this.materialDTOS, 'lot')
        if (arr.length > 0) {
          arr.map(va => {
            let text = va.key
            QRCode.toDataURL(text, { width: 4 }).then((url) => {
              this.$set(va, 'url', url)
            })
          })
          this.lotList = arr
          console.log("🚀 ~ getMaterialsByLots ~  this.lotList:",  this.lotList)
        }
        this.$refs.PrintView.dialogVisible = true;
      })
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    // arr 目标对象数组
    // filed 分组字段
    classifyArrayGroupBySameFieldVBeta(arr, filed) {
      let temObj = {};
      let resArr = [];
      for (let i = 0; i < arr.length; i++) {
        if (!temObj[arr[i][filed]]) {
          resArr.push({
            key: arr[i][filed],
            data: [arr[i]]
          });
          temObj[arr[i][filed]] = arr[i]
        } else {
          for (let j = 0; j < resArr.length; j++) {
            if (arr[i][filed] === resArr[j].key) {
              resArr[j].data.push(arr[i]);
              break
            }
          }
        }
      }
      return resArr
    }

  }
}
</script>

<style></style>