<template>
  <el-dialog v-dialogDrag :append-to-body="true" :visible.sync="dialog" title="选择" destroy-on-close width="80%" top="50px" :close-on-click-modal="false" @open="handleOpen">

    <el-button size="mini" type="primary" plain :loading="loading" @click="handleReturnData">返回数据</el-button>

    <vxe-toolbar :refresh="{ query: handleSearch }" custom>
      <template v-slot:buttons>
        <div style="display: inline-flex; align-items: center;">
          <el-form>
            <el-row>
              
              <span style="font-weight: 600;"  v-if="!notChange" >物料类别：</span>
              <el-select v-model="materialGroupArr" placeholder="搜索物料类别" multiple clearable filterable size="mini" style="width: 140px;" v-if="!notChange" >
                <el-option v-for="item in materialGroupOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <span style="font-weight: 600;margin-left: 10px;">编码：</span>
              <el-input v-model="queryParams.number" clearable size="mini" style="width:140px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">名称：</span>
              <el-input v-model="queryParams.name" clearable size="mini" style="width:140px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">颜色/色号：</span>
              <el-input v-model="queryParams.color" clearable size="mini" style="width:140px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">规格：</span>
              <el-input v-model="queryParams.specification" clearable size="mini" style="width:140px"></el-input>

              <span style="font-weight: 600; margin-left: 10px;">数据状态：</span>
              <el-select v-model="statusArr" multiple clearable size="mini" style="width:180px">
                <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>

              <el-button type="primary" @click="handleSearch(true)" size="mini" :loading="loading" style="margin-left: 10px;">查询</el-button>
              <el-button @click="cancel" type="primary" size="mini" :loading="loading" style="margin-left: 10px;">重置</el-button>
            </el-row>
          </el-form>
        </div>
      </template>
    </vxe-toolbar>

    <vxe-table v-loading="loading" :data="tableData" border size="mini" resizable :max-height="heightNumber" show-overflow ref="xTable" highlight-hover-row highlight-current-row @cell-dblclick="dbClick" row-id="id" :checkbox-config="{ range: true, trigger: 'row', reserve: true }" @checkbox-change="checkboxChange" @checkbox-all="selectAllCheckboxChange">
      <vxe-table-column type="checkbox" align="center" width="55" v-if="!!selMultiple" />
      <vxe-table-column type="seq" align="center" width="55" title="序号" />
      <vxe-table-column field="status" title="数据状态" align="center">
        <template slot-scope="scope">
          <span style="color: #1890ff;" v-if="scope.row.status === 0">未提交</span>
          <span style="color: #E6A23C;" v-if="scope.row.status === 1">流转中</span>
          <span style="color: #67C23A;" v-if="scope.row.status === 2">已完成</span>
          <span style="color: #1890ff;" v-if="scope.row.status === 3">重新提交</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="materialGroup" title="类别" align="center">
        <template slot-scope="scope">
          <span style="color: #F56C6C;" v-if="scope.row.materialGroup == 1">辅料</span>
          <span style="color: #67C23A;" v-if="scope.row.materialGroup == 2">原材料</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="mainPic" title="主图" align="center">
        <template slot-scope="scope">
          <el-image style="width: 60px; height: 60px" :src="scope.row.mainPic.url" fit="cover" v-if="!!scope.row.mainPic" :preview-src-list="scope.row.attachUrls"></el-image>
          <span v-else></span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="number" title="编码" align="center" type="expand">
        <template #default="{ row }">
          <span style="color: #1890ff; cursor: pointer;">{{ row.number }}</span>
        </template>
        <template #content="{ row }">
          <div class="expand-wrapper">
            <el-form :model="row" :ref="'form' + row.index" size="mini" label-width="120px" style="margin: 20px 40px;">
              <el-card id="firstCard">
                <div slot="header" class="clearfix">
                  <span>基本信息</span>
                </div>

                <el-row :gutter="10">
                  <el-col :span="6">
                    <el-form-item label="编码" prop="number" size="mini">
                      <span>{{ row.number }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="名称" prop="name" size="mini">
                      <span>{{ row.name }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="数据状态" prop="status">
                      <el-tag type="primary" v-if="row.status === 0">未提交</el-tag>
                      <el-tag type="warning" v-else-if="row.status === 1">流转中</el-tag>
                      <el-tag type="success" v-else-if="row.status === 2">已完成</el-tag>
                      <el-tag type="primary" v-else-if="row.status === 3">重新审核</el-tag>
                      <el-tag v-else>暂存</el-tag>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="单位" prop="unitName" size="mini">
                      <span>{{ row.unitName }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="备注" prop="remark" size="mini">
                      <span>{{ row.remark }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="创建人" prop="creator" size="mini">
                      <span>{{ row.creator }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="创建时间" prop="createTime" size="mini">
                      <span>{{ row.createTime }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="6">
                    <el-form-item label="修改人" prop="updater" size="mini">
                      <span>{{ row.updater }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="修改时间" prop="updateTime" size="mini">
                      <span>{{ row.updateTime }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="审核人" prop="auditor" size="mini">
                      <span>{{ row.auditor }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="审核时间" prop="auditTime" size="mini">
                      <span>{{ row.auditTime }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="!!row.attaches && row.attaches.length > 0">
                  <el-form-item label="图册">
                    <el-image style="width: 100px; height: 100px" :src="item.sysFile.url" fit="cover" v-for="(item, index) in row.attaches" :key="index" :preview-src-list="row.attachUrls" :initial-index="index"></el-image>
                  </el-form-item>
                </el-row>
              </el-card>

              <el-card id="secondCard" style="margin-top: 10px;">
                <div slot="header" class="clearfix">
                  <span>规格详情</span>
                </div>

                <el-row :gutter="10">
                  <el-col :span="24">
                    <el-form label-position="top">
                      <el-form-item label="颜色/色号：" prop="color">
                        <div style="width: 100%; height: auto;">
                          <el-tag :key="tag.color" v-for="tag in row.colors" style="margin-right: 10px;">
                            {{ tag.color }}
                          </el-tag>
                        </div>
                      </el-form-item>
                    </el-form>
                  </el-col>

                  <el-col :span="24">
                    <el-form label-position="top">
                      <el-form-item label="规格：" prop="specification">
                        <div style="width: 100%; height: auto;">
                          <el-tag type="success" :key="tag.specification" v-for="tag in row.specifications" style="margin-right: 10px;">
                            {{ tag.specification }}
                          </el-tag>
                        </div>
                      </el-form-item>
                    </el-form>
                  </el-col>

                  <el-col :span="24" v-if="!!row.details && row.details.length > 0">
                    <vxe-table border show-overflow ref="detailTable" size="mini" keep-source :data="row.details">
                      <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
                      <vxe-table-column field="id" title="编码" align="center" key="20" />
                      <vxe-table-column field="color" title="颜色/色号" align="center" key="30" />
                      <vxe-table-column field="specification" title="规格" align="center" key="40" />
                    </vxe-table>
                  </el-col>
                </el-row>
              </el-card>
            </el-form>
          </div>
        </template>
      </vxe-table-column>
      <vxe-table-column field="name" title="名称" align="center" />
      <vxe-table-column field="unitName" title="单位" align="center" />
    </vxe-table>
    <vxe-pager :loading="loading" align="left" :current-page="tablePage.current" :page-size="tablePage.size" :total="tablePage.total" :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']" @page-change="handlePageChange"></vxe-pager>

  </el-dialog>
</template>

<script>
import { page } from "@/api/basedata/material";

export default {
  components: {},
  props: {
    selStatus: {
      type: String,
      default: "",
    },
    selMultiple: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      dialog: false,
      loading: false,
      statusArr: [],
      statusOptions: [
        {
          label: "未提交",
          value: 0,
        },
        {
          label: "流转中",
          value: 1,
        },
        {
          label: "已审核",
          value: 2,
        },
        {
          label: "重新审核",
          value: 3,
        },
      ],
      queryParams: {
        inMaterialGroup: null,
        number: null,
        name: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        current: 1,
        size: 50,
      },
      
      materialGroupArr: [],
      notChange:false,
      materialGroupOptions: [
        {
          label: "成品",
          value: 0,
        },
        {
          label: "辅料",
          value: 1,
        },
        {
          label: "原材料",
          value: 2,
        },
      ],
      tableData: [],
      tablePage: {
        current: 1,
        size: 50,
        total: 0,
      },
      heightNumber: 550,
      selectionRows: [],
    };
  },
  created() {
    this.heightNumber = document.body.clientHeight - 280;
  },
  methods: {
    handleOpen() {
      this.handleSearch(true);
    },
    handleReturnData(data) {
      console.log(
        "🚀 ~ file: listDialog.vue:256 ~ handleReturnData ~ data:",
        data
      );
      if (this.selMultiple) {
        let selRows = this.selectionRows;
        console.log("selRows", selRows);
        if (!!selRows && selRows.length > 0) {
          this.$emit("chooseData", selRows);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      } else {
        let selRow = this.$refs.xTable.getCurrentRecord();
        if (!!selRow) {
          this.$emit("chooseData", selRow);
        } else {
          this.$notify({
            title: "请选择返回数据",
            type: "warning",
            duration: 2500,
          });
        }
      }
    },
    cancel() {
      this.resetForm();

      this.handleSearch(true);
    },
    resetForm() {
      this.queryParams = {
        inMaterialGroup: null,
        number: null,
        name: null,
        color: null,
        specification: null,
        status: null,
        inStatus: null,
        current: 1,
        size: 50,
      };
    },
    handleSearch(isReset = false) {
      if (!!isReset) {
        this.tablePage.current = 1;
      }

      this.queryParams.inMaterialGroup = this.materialGroupArr.join(",");
      if (!!this.selMode && !!this.selStatus && this.selStatus != "") {
        this.queryParams.inStatus = this.selStatus;
      } else {
        this.queryParams.inStatus = this.statusArr.join(",");
      }

      this.queryParams.current = this.tablePage.current;
      this.queryParams.size = this.tablePage.size;
      this.loading = true;

      page(this.queryParams)
        .then((res) => {
          this.tablePage.total = res.data.total;
          this.tableData = res.data.records;

          this.loading = false;

          if (!!isReset) {
            if (!!this.$refs.xTable) {
              this.$refs.xTable.clearCheckboxReserve();
            }
            this.selectionRows = [];
          }
        })
        .catch((err) => {
          console.log(err);
          this.loading = false;
        });
    },
    dbClick(item) {
      if (item.row) {
        if (!this.selMultiple) {
          this.$emit("chooseData", item.row);
        } else {
          let selRows = this.selectionRows;
          selRows.push(item.row);
          this.$emit("chooseData", selRows);
        }
      }
    },
    handlePageChange({ currentPage, pageSize }) {
      this.tablePage.current = currentPage;
      this.tablePage.size = pageSize;
      this.handleSearch();
    },
    // 复选框事件(保留翻页选中的数据)
    checkboxChange({ checked, records, reserves, row }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      // console.log('当前选中的数据行：' + row )
      //勾选选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消选中时
        this.selectionRows = this.selectionRows.filter(
          (item) => item.id !== row.id
        );
      }
    },
    //vxe复选框当前页全选中方法(保留翻页选中的数据)：
    selectAllCheckboxChange({ checked, records, reserves }) {
      // console.log(checked ? '勾选事件' : '取消事件')
      // console.log('当前选中的数据：' + records)
      // console.log('翻页时其他页的数据：' + reserves)
      //全选中时
      if (checked) {
        //第一次选数据，还未进行翻页时
        if (reserves.length == 0) {
          this.selectionRows = records;
        } else {
          //数据集合，翻页存在已选中的数据时,拼接新选中的数据
          this.selectionRows = [...reserves, ...records];
        }
      } else {
        //取消全选时,直接将翻页数据赋值，当前页数据不用加上
        this.selectionRows = reserves;
      }
    },
  },
};
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding: 0px 20px;
}
</style>