<template>
  <el-dialog :append-to-body="true"
             :visible.sync="dialog"
             :title="'表单详情'"
             width="760px"
             top="50px">
    <h3 style="text-align: center;">{{title}}</h3>
    <div style="max-height: 1000px;">
      <el-form label-width="140px"
               size="mini">
        <el-row type="flex"
                justify="center">
          <el-col :span="18"
                  style="height: 700px;">
            <vue-scroll :ops="ops"
                        style="height:100%">
              <div v-for="(item, index) in jsonData"
                   :key="index">
                <div v-if="item.id !== 'generalButton' && item.id !== 'detail'">
                  <el-form-item :label="item.label"
                                :prop="item.column">
                    <span v-if="item.id == 'singleLineInputBox' || item.id == 'multilineInputBox' || item.id == 'digitalInputBox'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'singleSelectBox' || item.id == 'singleBox'">
                      <span v-for="(option) in item.options"
                            :key="option.value">
                        <span v-if="option.value == formData[item.column]">
                          {{option.label}}
                        </span>
                      </span>
                    </span>
                    <span v-if="item.id == 'checkbox'">
                      <span v-for="(option) in item.options"
                            :key="option.value">
                        <span v-for="(ch, index) in formData[item.column]"
                              :key="index">
                          <span v-if="option.value == ch">
                            {{option.label + ','}}
                          </span>
                        </span>
                      </span>
                    </span>
                    <span v-if="item.id == 'dateInput'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'dateRange'">
                      {{formData[item.column]}}
                    </span>
                    <span v-if="item.id == 'picture'">
                      <el-image style="width: 100px; height: 100px"
                                :src="formData[item.column]"
                                :fit="fit"></el-image>
                    </span>
                    <span v-if="item.id == 'switch'">
                      <span v-if="formData[item.column]">是</span>
                      <span v-else>否</span>
                    </span>
                    <span v-if="item.id == 'amountOfMoney'">
                      {{formData[item.column]}}
                    </span>
                  </el-form-item>
                </div>
                <div v-if="item.id === 'detail' && formData[item.column].length > 0"
                     style="margin-bottom: 20px;">
                  <el-card class="box-card"
                           v-for="(obj, index2 ) in formData[item.column]"
                           :key="index2">
                    <div slot="header"
                         class="clearfix">
                      <span>{{item.label + (index2+1)}}</span>
                    </div>
                    <div class="text item"
                         style="width: 100%;height: 200px;">
                      <vue-scroll :ops="ops"
                                  style="height:100%">
                        <div v-if="item.components.length > 0">
                          <div v-for="(detailItem, index1) in item.components"
                               :key="index1"
                               style="padding-right: 10px;">
                            <el-form-item :label="detailItem.label"
                                          v-if="detailItem.id !== 'generalButton' && detailItem.id !== 'detail'">
                              <span v-if="detailItem.id == 'singleLineInputBox' || detailItem.id == 'multilineInputBox' || detailItem.id == 'digitalInputBox'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'singleSelectBox' || detailItem.id == 'singleBox'">
                                <span v-for="(option) in detailItem.options"
                                      :key="option.value">
                                  <span v-if="option.value == obj[detailItem.column]">
                                    {{option.label}}
                                  </span>
                                </span>
                              </span>
                              <span v-if="detailItem.id == 'checkbox'">
                                <span v-for="(option) in detailItem.options"
                                      :key="option.value">
                                  <span v-for="(ch, index) in JSON.parse(obj[detailItem.column])"
                                        :key="index">
                                    <span v-if="option.value == ch">
                                      {{option.label + ','}}
                                    </span>
                                  </span>
                                </span>
                              </span>
                              <span v-if="detailItem.id == 'dateInput'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'dateRange'">
                                {{obj[detailItem.column]}}
                              </span>
                              <span v-if="detailItem.id == 'picture'">
                                <el-image style="width: 100px; height: 100px"
                                          :src="obj[detailItem.column]"
                                          :fit="fit"></el-image>
                              </span>
                              <span v-if="detailItem.id == 'switch'">
                                <span v-if="obj[detailItem.column]">是</span>
                                <span v-else>否</span>
                              </span>
                              <span v-if="detailItem.id == 'amountOfMoney'">
                                {{obj[detailItem.column]}}
                              </span>
                            </el-form-item>
                          </div>
                        </div>
                        <div style="padding-right: 10px;">
                          <el-form-item>
                            <el-button type="primary"
                                       icon="el-icon-plus"
                                       style="width: 100%;"
                                       @click="addDetails(item.column)"></el-button>
                          </el-form-item>
                        </div>
                      </vue-scroll>
                    </div>
                  </el-card>
                </div>
                <div v-if="item.id === 'generalButton'">
                  <el-form-item>
                    <el-button :type="item.type"
                               style="width: 100%;"
                               @click="doClick(item.action)">{{item.label}}</el-button>
                  </el-form-item>
                </div>
              </div>
            </vue-scroll>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      dialog: false,
      jsonData: null,
      title: null,
      ops: {
        vuescroll: {},
        scrollPanel: {},
        rail: {
          keepShow: false
        },
        bar: {
          hoverStyle: true,
          onlyShowBarOnScroll: false, // 是否只有滚动的时候才显示滚动条
          background: '#dddddd'
        }
      },
      formData: {}
    }
  },
  methods: {
    init(jsonData, row, title) {
      this.jsonData = jsonData
      this.formData = row
      this.title = title
      this.dialog = true
    }
  }
}
</script>
<style scoped>
</style>
