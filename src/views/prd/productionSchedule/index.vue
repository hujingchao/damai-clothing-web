<template>
  <container :headerNeedBottomBorder="false">
    <inventory-header slot="header"
                      ref="header"
                      @search="search"
                      @exportExcel="exportExcel"
                      :loading="loading"></inventory-header>
    <inventory-main ref="main"
                    :tableData="tableData"
                    :tableLoading="loading"
                    :procedures="procedures"></inventory-main>
    <page-footer slot="footer"
                 :current="page.current"
                 :loading="loading"
                 :size="page.size"
                 :total="page.total"
                 @change="handlePaginationChange" />
  </container>
</template>

<script>
import { pageProductionSchedule } from '@/api/prd/prdCutting'
export default {
  name: "productionSchedule",
  components: {
    inventoryHeader: () => import("./header"),
    PageFooter: () => import("@/layout/components/Footer"),
    inventoryMain: () => import("./main"),
  },
  data() {
    return {
      page: {
        current: 1,
        size: 25,
        total: 0,
      },
      loading: false,
      tableData: [],
      organizationOption: [],
      drawer: true,
      filterData: {
      },
      procedures: []
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      let no = vm.$route.params.no
      if (no) {
        vm.$nextTick(() => {
          vm.$refs.header.form.no = no
          vm.$refs.header.search()
        })
      }
    })
  },
  methods: {
    handlePaginationChange(val) {
      this.page = val;
      this.$nextTick(() => {
        this.$refs.header.search(false);
      });
    },
    search(data, isReset = false) {
      if (isReset) {
        this.page.current = 1;
      }
      this.loading = true;
      this.filterData = { ...data };
      this.filterData.current = this.page.current;
      this.filterData.size = this.page.size;
      pageProductionSchedule(this.filterData)
        .then((res) => {
          this.tableData = res.data.records;
          this.page.total = Number.parseInt(res.data.total);
          this.procedures = res.data.procedures
          this.loading = false;
        })
        .catch((err) => {
          this.$message.error("查询失败！");
          this.loading = false;
        });
    },
    exportExcel(data) {
      this.loading = true;
      this.filterData = { ...data };
      exportAgingSchedule(this.page, this.filterData)
        .then((res) => {
          this.loading = false;
          if (res) {
            const blob = new Blob([res.data], {
              type: "application/vnd.ms-excel",
            }); // 处理文档流
            const fileName = "应付账龄分析表.xlsx";
            const elink = document.createElement("a");
            elink.download = fileName;
            elink.style.display = "none";
            elink.href = URL.createObjectURL(blob);
            document.body.appendChild(elink);
            elink.click();
            URL.revokeObjectURL(elink.href); // 释放URL 对象
            document.body.removeChild(elink);
            this.$message.success("操作成功");
          } else {
            this.$message.success("操作失败");
          }
        })
        .catch((err) => {
          this.$message.error("导出失败！");
          this.loading = false;
        });
    },
    getOrganizationOption() {
      getAll().then((res) => {
        this.organizationOption = res.data;
      });
    },
  },
};
</script>