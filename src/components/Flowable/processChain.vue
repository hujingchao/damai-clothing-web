<template>
  <el-dialog :append-to-body="true"
             :visible.sync="visible"
             title="审批流查看"
             :close-on-click-modal="false"
             width="70%"
             top="30px">
    <div style="margin-top: 10px;">
      <div class="content-line"
           style="min-height: 12px;"></div>
      <div style="margin-top: 10px;">
        <div v-if="processList.length > 0">
          <el-steps :active="currentStep"
                    finish-status="success"
                    align-center>
            <el-step :title="item.value"
                     v-for="(item, index) in processList"
                     :key="index"></el-step>
          </el-steps>
        </div>
        <div v-else>
          未提交
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { getProcessChain } from "@/api/workflow/flowable"
export default {
  name: 'processChain',
  data() {
    return {
      visible: false,
      processList: [],
      currentStep: 0,
    }
  },
  methods: {
    initProcessChain(workFlowInstantiateId, formData) {
      this.processList = []
      let statusList = []
      if (workFlowInstantiateId) {
        getProcessChain({ workFlowInstantiateId, formData }).then(res => {
          res.data.map((r, index) => {
            let pRow = {
              sortIndex: (index + 1),
              nodeId: r.id,
              label: r.nodeName,
              value: null
            }
            if (r.nodeName === '发起人') {
              pRow.value = '(发起人)' + r.initiatorName
            }
            if (r.nodeName === '审核人') {
              pRow.value = '(审核人)'
              r.nodeUserList.map(u => {
                if (pRow.value === '(审核人)') {
                  pRow.value = pRow.value + u.name
                } else {
                  pRow.value = pRow.value + ',' + u.name
                }
              })
            }
            if (r.nodeName == '抄送人') {
              pRow.value = '(抄送人)'
              r.nodeUserList.map(u => {
                if (pRow.value === '(抄送人)') {
                  pRow.value = pRow.value + u.name
                } else {
                  pRow.value = pRow.value + ',' + u.name
                }
              })
            }
            statusList.push(r.status)
            // if(r.status == 2) {
            //   this.currentStep = index
            // }
            // if(r.status == 1) {
            //   this.currentStep = index
            // }
            this.processList.push(pRow)
          })
          let flag = true
          for (let i = 0; i < statusList.length; i++) {
            if (statusList[i] == 1) {
              this.currentStep = i
              flag = false
              break;
            }
          }
          if (flag) {
            this.currentStep = statusList.length
          }
        })
      }
    }
  }
}
</script>

<style>
</style>