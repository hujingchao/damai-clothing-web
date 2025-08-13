<template>
  <container :is-back-to-top="true">
    <page-header ref="header"
                 slot="header"
                 @submit="handleSubmit"
                 :mainRow="mainRow"
                 @add="add"
                 @edit="edit" />

    <page-main ref="main"
               :table-data="table"
               :loading="loading"
               @refresh="handleRefresh"
               @resetRefresh="handleResetRefresh"
               @changeMainRow="changeMainRow" />

    <page-footer slot="footer"
                 :current="page.current"
                 :loading="loading"
                 :size="page.size"
                 :total="page.total"
                 @change="handlePaginationChange" />
  </container>
</template>

<script>
import { getAll } from "@/api/workflow/tableInfo";
export default {
  name: "sysTableInfo",
  components: {
    PageHeader: () => import("./components/PageHeader/index"),
    PageMain: () => import("./components/PageMain/index"),
    PageFooter: () => import("@/layout/components/Footer"),
  },
  data() {
    return {
      loading: true,
      table: [],
      page: {
        current: 1,
        size: 50,
        total: 0,
      },
      mainRow: [],
    };
  },
  mounted() {
    this.handleSubmit();
  },
  methods: {
    changeMainRow(val) {
      this.mainRow = val;
    },
    // 刷新列表页面
    handleRefresh(isTurning = false) {
      if (isTurning) {
        !(this.page.current - 1) || this.page.current--;
      }
      this.$nextTick(() => {
        this.$refs.header.handleFormSubmit();
      });
    },
    // 重置刷新
    handleResetRefresh() {
      this.$nextTick(() => {
        this.$refs.header.handleFormReset();
      });
    },
    // 分页变化改动
    handlePaginationChange(val) {
      this.page = val;
      this.$nextTick(() => {
        this.$refs.header.handleFormSubmit();
      });
    },
    // 提交查询请求
    handleSubmit(form, isRestore = false) {
      this.loading = true;
      let a = {
        ...form,
        current: this.page.current,
        size: this.page.size,
      };
      getAll(a).then((res) => {
        res = res.data;
        this.page.total = res.total;
        this.table = res.total > 0 ? res.records : [];
        this.loading = false;
      });
    },
    add() {
      this.$refs.main.handleCreate();
    },
    edit() {
      this.$refs.main.handleUpdate();
    },
  },
};
</script>
