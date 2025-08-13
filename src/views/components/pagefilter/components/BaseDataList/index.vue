<template>
  <div>
    <el-dialog append-to-body
               width="90%"
               top="20vh"
               :title="baseDataListTitle"
               :visible.sync="baseDataListDialogVisiable">

      <component :is="dynComponent" />

      <!-- <el-table
        :data="list"
        highlight-current-row
        @current-change="handleCurrentChange"
      >
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column
          :key="index"
          v-for="(item, index) in field"
          :prop="item.field"
          :label="item.title"
          width="150"
        ></el-table-column>
      </el-table> -->

      <!-- <page-footer slot="footer"
                   style="text-align: left"
                   :center="true"
                   :current="page.current"
                   :size="page.size"
                   :total="page.total"
                   @change="handlePaginationChange" /> -->
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'baseDataList',
  components: {
    PageFooter: () => import('@/layout/header-aside/components/footer'),
  },
  data() {
    return {
      baseDataListDialogVisiable: false,
      list: [],
      page: {
        current: 1,
        pages: 1,
        size: 5,
        total: 0
      },
      currentRow: null,
      dynComponent: ''
    }
  },
  props: {
    baseDataListTitle: {
      type: String,
      require: true
    },
    // data: {
    //   type: Object,
    //   require: true
    // },
    // field: {
    //   type: Array,
    //   require: true
    // },
    row: {
      type: Object,
      require: true,
    },
    index: {
      type: Number,
      require: true
    },
    componentUrl: {
      type: String,
      require: true
    }
  },
  methods: {
    // 分页变化改动
    handlePaginationChange(val) {
      this.page = val
      this.$emit('handlePaginationChange', this.page, this.row, this.index)
    },
    handleCurrentChange(val) {
      this.currentRow = val;
    }
  },
  watch: {
    data: {
      handler(val) {
        this.list = val.records
        this.page = {
          current: val.current,
          pages: val.pages,
          size: val.size,
          total: val.total
        }
      },
      immediate: true
    },
    componentUrl: {
      handler(val) {
        this.dynComponent = val.substring(val.lastIndexOf('/') + 1)
        this.$options.components[this.dynComponent] = () => Promise.resolve(require(`@/views${this.componentUrl}`).default)//import(`@/views${this.componentUrl}`)
      },
      immediate: true
    }
  }
}
</script>

<style>
</style>