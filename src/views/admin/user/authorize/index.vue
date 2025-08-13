<template>
  <el-dialog title="授权"
             :visible.sync="visiable"
             width="90%"
             top="5vh"
             class="my-el-dialog__body"
             :close-on-click-modal="false"
             append-to-body>
    <vxe-toolbar custom
                 size="mini">
      <template #buttons>
        <vxe-button circle
                    icon="el-icon-plus"
                    size="mini"
                    type="primary"
                    @click="handleAddRow()"></vxe-button>
        <vxe-button circle
                    icon="el-icon-delete"
                    size="mini"
                    type="danger"
                    @click="handleRemoveRow()"></vxe-button>
      </template>
    </vxe-toolbar>
    <vxe-table ref="xTable"
               :data="data"
               border
               highlight-current-row
               auto-resize
               show-overflow="title"
               show-footer-overflow
               :edit-config="{ trigger: 'click', mode: 'cell' }"
               size="mini">
      <vxe-table-column type="checkbox"
                        width="60"
                        align="center" />
      <vxe-table-column type="seq"
                        width="60"
                        title="序号"
                        align="center" />
      <vxe-table-column :edit-render="{}"
                        align="center"
                        width="200"
                        title="角色">
        <template v-slot='{row}'>
          <el-select size="mini"
                     v-model="row.role">
            <el-option v-for="item in curRoles"
                       :key="item.id"
                       :label="item.name"
                       :value="item.id" />
          </el-select>
        </template>
      </vxe-table-column>
    </vxe-table>

    <span slot="footer">
      <el-cancel-button @click="visiable = false">取 消</el-cancel-button>
      <el-save-button @click="handleSubmit">确 定</el-save-button>
    </span>
  </el-dialog>
</template>

<script>
import { list } from "@/api/system/role";
import { authorize } from "@/api/system/user"
export default {
  name: 'authorize',
  props: {
    userId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      visiable: false,
      orgId: null,
      data: [],
      authData: {},
      preOrgId: null,
      allRoles: [],
      curRoles: [],
    }
  },
  methods: {
    // handleOrgChange(val) {
    //   this.curRoles = []
    //   this.allRoles.forEach(t => {
    //     if (t.arrOrganizationId.indexOf(val) !== -1) {
    //       this.curRoles.push(t)
    //     }
    //   })
    //   if (this.preOrgId) {
    //     this.authData[this.preOrgId] = this.$refs.xTable.getTableData().fullData
    //   }
    //   if (this.authData[val]) {
    //     this.data = this.authData[val]
    //   } else {
    //     this.data = []
    //     this.$set(this.authData, val, [])
    //   }
    //   this.preOrgId = val
    // },
    handleAddRow() {
      this.$refs.xTable.insertAt(this.initRow(), -1)
    },
    handleRemoveRow() {
      let selectedRow = this.$refs.xTable.getCheckboxRecords()
      if (selectedRow.length > 0) {
        this.$refs.xTable.removeCheckboxRow();
      }
    },
    initRow() {
      return {
        role: null
      }
    },
    init() {
      this.orgId = null
      this.data = []
      this.authData = {}
      this.preOrgId = null
      list({ queryMode: 'list' }).then((response) => {
        this.allRoles = response.data
      });
    },
    handleSubmit() {
      this.authData[this.orgId] = this.$refs.xTable.getTableData().fullData
      let submitData = []
      for (let key in this.authData) {
        let item = {
          orgId: key,
          roles: this.authData[key].filter(a => a.role).map(t => t.role)
        }
        if (item.roles && item.roles.length > 0) {
          submitData.push(item)
        }
      }
      if (submitData.length > 0) {
        authorize(this.userId, { orgAuths: submitData }).then(res => {
          this.$message.success("授权成功！")
          this.visiable = false
        })
      } else {
        this.$message.warning("请选择角色！")
      }
    }
  }
}
</script>

<style>
</style>
