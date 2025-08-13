<template>
  <div>
    <div v-for="item in realItemGroup"
         :key="item.path">
      <h3 :style="'margin-top:0px;margin-bottom:10px;color:' + variables.menuGroupTitleTextColor">{{generateTitle(item.meta.title)}}</h3>
      <PopoverMenuItem style="margin-bottom:20px;"
                       @toPathClicked="toPathClicked"
                       v-if="item.children"
                       :basePath="realBasePath(item.path)"
                       :items="item.children" />
    </div>
  </div>
</template>

<script>
import path from 'path'
import { isExternal } from '@/utils/validate'
import variables from '@/styles/variables.scss'
import PopoverMenuItem from './PopoverMenuItem.vue'
import { generateTitle } from '@/utils/i18n'

export default {
  name: "PopoverMenu",
  components: {
    PopoverMenuItem
  },
  props: {
    itemGroup: {
      type: Array,
      required: true
    },
    colCount: {
      type: Number,
      default: 3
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
    realBasePath() {
      return function (val) {
        return this.resolvePath(val)
      }
    },
    realItemGroup() {
      return this.itemGroup.filter(t => !t.hidden)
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
    toPathClicked() {
      this.$emit("toPathClicked")
    }
  }
}
</script>

<style scoped>
</style>