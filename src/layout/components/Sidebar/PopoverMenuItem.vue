<template>
  <div>
    <el-row v-for="(row, index) in rowData"
            :key="index">
      <el-col :span="8"
              style="width:150px;padding-bottom:6px;"
              v-for="col in row"
              @click.native="toPath(col.path)"
              :key="col.path">
        <PopoverMenuItemItem v-if="col.meta"
                             :icon="col.meta && col.meta.icon"
                             :title="generateTitle(col.meta.title)" />
        <!-- <span :style='"color:" + variables.menuText'>{{generateTitle(col.meta.title)}}</span> -->
      </el-col>
    </el-row>
  </div>
</template>

<script>
import path from 'path'
import { isExternal } from '@/utils/validate'
import variables from '@/styles/variables.scss'
import { generateTitle } from '@/utils/i18n'
import PopoverMenuItemItem from './PopoverMenuItemItem.vue'
export default {
  name: 'PopoverMenuItem',
  components: {
    PopoverMenuItemItem
  },
  props: {
    colCount: {
      type: Number,
      default: 3
    },
    items: {
      type: Array
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  computed: {
    variables() {
      return variables
    },
    rowData() {
      let data = []
      let temp = []
      let items = this.items.filter(item => {
        return !item.hidden
      })
      for (let i = 0; i < items.length; i++) {
        if ((i + 1) % this.colCount === 0 || i === items.length - 1) {
          temp.push(items[i])
          data.push(temp)
          temp = []
        } else {
          temp.push(items[i])
        }
      }
      return data
    }
  },
  methods: {
    generateTitle,
    resolvePath(routePath) {
      if (isExternal(routePath)) {
        return routePath
      }
      if (isExternal(this.basePath)) {
        return this.basePath
      }
      return path.resolve(this.basePath, routePath)
    },
    toPath(path) {
      let fullPath = this.resolvePath(path)
      this.$router.push(fullPath)
      this.$emit("toPathClicked")
    }
  }
}
</script>

<style>
</style>