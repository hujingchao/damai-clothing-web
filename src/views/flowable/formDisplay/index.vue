<template>
  <div class="app-container"
       :style="heightStr">
    <el-row type="flex"
            justify="center">
      <el-col :span="16"
              style="padding-top: 30px;">
        <div v-for="(item, index) in tableData"
             :key="index"
             @click="toOpenForm(item)"
             style="float: left;width: 70px;height: 70px;cursor: pointer;margin: 10px;">
          <div>
            <img :src="item.icon"
                 style="width: 70px;height: 70px;">
          </div>
          <div style="text-align: center;font-size: 12px;width: 70px;word-break: break-all;word-wrap: break-word">
            {{item.title}}
          </div>
        </div>
      </el-col>
    </el-row>
    <tform ref="tform"></tform>
  </div>
</template>

<script>
import { getCustomFormList } from '@/api/workflow/customForm'
import tform from './module/form'
export default {
  name: "flowableFormDisplayAdd",
  data() {
    return {
      heightStr: '',
      tableData: []
    }
  },
  components: {
    tform
  },
  created() {
    this.heightStr = 'height: ' + (document.body.clientHeight - 110) + 'px;' + 'overflow-y: auto;'
    this.init()
  },
  methods: {
    toOpenForm(item) {
      this.$refs.tform.init(item)
    },
    init() {
      getCustomFormList().then(res => {
        this.tableData = res.data
      })
    }
  }
}
</script>

<style scoped>
.box-card {
  width: 98%;
  margin-top: 10px;
}
</style>
