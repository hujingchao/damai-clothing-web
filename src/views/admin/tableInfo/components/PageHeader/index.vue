<template>
  <!-- 头部 -->
  <el-form :inline="true"
           size="mini">
    <el-row>
      <el-col :span="14">
        <el-new-button :size="'medium'" type="text"
                       @click="handleCreate()" />
        <el-edit-button :size="'medium'" type="text"
                        @click="handleUpdate()" />
        <el-delete-button :size="'medium'" type="text"
                          @click="handleDelete()" />
        <el-popover width="400"
                    placement="bottom-start"
                    trigger="click">
          <el-form :model="form"
                   ref="form"
                   size="mini"
                   style="margin-bottom: -18px"
                   label-position="right"
                   label-width="150px">
            <el-form-item label="单据编码"
                          prop="number"
                          size="small">
              <el-input v-model="form.number"
                        prefix-icon="el-icon-search"
                        placeholder="输入单据编码"
                        style="width: 220px"
                        :clearable="true" />
            </el-form-item>

            <el-form-item class="center">
              <el-search-button @click="handleFormSubmit(true)" />
              <el-reset-button @click="handleFormReset(true)" />
            </el-form-item>
          </el-form>
          <!-- 查询的结束 -->
          <el-button slot="reference"
                     type="text"
                     size="medium"
                     style="margin-left: 10px"
                     icon="el-icon-more-outline"
                     class="button-reference-popover">更多查询</el-button>
        </el-popover>
        <el-reset-button :size="'medium'" type="text"
                         title="刷新"
                         style="margin-left: 10px"
                         @click="handleFormReset(true)" />
      </el-col>
      <el-col :span="10"
              class="flex-end text-small">
        创建日期：
        <el-date-picker size="mini"
                        v-model="value"
                        type="daterange"
                        align="right"
                        unlink-panels
                        value-format="yyyy-MM-dd"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                        :picker-options="pickerOptions">
        </el-date-picker>

        <el-search-button style="margin-left: 10px"
                          @click="headerHandle('search')" />
        <el-reset-button @click="headerHandle('reset')"></el-reset-button>
      </el-col>
    </el-row>
  </el-form>
</template>
<script>
import { deleteByIds } from "@/api/workflow/tableInfo";
export default {
  props: {
    mainRow: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      form: {
        number: "",
      },
      value: [],
      pickerOptions: {
        shortcuts: [
          {
            text: `最近一周`,
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: `最近一个月`,
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: `最近三个月`,
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
      },
    };
  },
  methods: {
    handleFormSubmit(isRestore = false) {
      this.$emit("submit", this.form, isRestore);
    },
    handleFormReset(isRestore = false) {
      this.form = {
        number: "",
      };
      this.handleFormSubmit(isRestore);
    },
    handleCreate() {
      this.$emit("add");
    },
    handleUpdate() {
      this.$emit("edit");
    },
    handleDelete() {
      if (this.mainRow.length === 0) {
        this.$message.warning("请选择一项进行删除");
      } else {
        let ids = [];
        this.mainRow.forEach((v) => {
          ids.push(v.id);
        });
        this.$confirm("您确定删除吗?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            deleteByIds(ids)
              .then((res) => {
                this.$message.success("删除成功");
                this.handleFormReset();
              })
              .catch(() => { });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      }
    },
  },
};
</script>
<style scoped>
.flex-end {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.text-small {
  font-size: 12px;
}
</style>
