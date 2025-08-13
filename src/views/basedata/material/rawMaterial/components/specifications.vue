<template>
  <div>
    <el-row :gutter="10">
      <el-col :span="24">
        <el-form label-position="top">
          <el-form-item label="颜色/色号：" prop="color">
            <div style="width: 100%; height: auto;">
              <el-tag :key="tag.color" v-for="tag in colorData" :closable="dialogStatus != 'view'" :disable-transitions="false" @close="handleTagClose(tag)">
                {{ tag.color }}
              </el-tag>
              <span style="margin-left: 10px;" v-if="!!colorData && colorData.length > 0"></span>
              <el-select clearable filterable ref="colorElSel" size="mini" v-if="dialogStatus != 'view'" v-model="tagInputValue" @change="colorElSelChg" style="width: 160px;">
                <el-option v-for="item in colorOptions" :key="item.name" :label="item.name" :value="item.name">
                </el-option>
              </el-select>
              <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateColor" style="margin-left: 3px;" v-if="dialogStatus != 'view'"></el-button>
            </div>
          </el-form-item>
        </el-form>
      </el-col>
      <el-col :span="24">
        <el-form label-position="top">
          <el-form-item label="规格：" prop="specification">
            <div style="width: 100%; height: auto;">
              <el-tag type="success" :key="tag.specification" v-for="tag in specificationData" :closable="dialogStatus != 'view'" :disable-transitions="false" @close="handleTagClose2(tag)">
                {{ tag.specification }}
              </el-tag>
              <span style="margin-left: 10px;" v-if="!!specificationData && specificationData.length > 0"></span>
              <el-select clearable filterable ref="specificationElSel" size="mini" v-if="dialogStatus != 'view'" v-model="tagInputValue2" @change="specificationElSelChg" style="width: 160px;">
                <el-option v-for="item in specificationOptions" :key="item.name" :label="item.name" :value="item.name">
                </el-option>
              </el-select>
              <el-button class="addBtnCls" type="text" icon="el-icon-document-add" @click="handleCreateSpecification" style="margin-left: 3px;" v-if="dialogStatus != 'view'"></el-button>
            </div>
          </el-form-item>
        </el-form>
      </el-col>
      <el-col :span="24" v-if="dialogStatus == 'view' && !!detailData && detailData.length > 0">
        <vxe-table border show-overflow ref="detailTable" :max-height="detailHeight" size="mini" keep-source :data="detailData">
          <vxe-table-column type="seq" width="60" title="序号" align="center" key="10" />
          <vxe-table-column field="id" title="编码" align="center" key="20" />
          <vxe-table-column field="color" title="颜色/色号" align="center" key="30" />
          <vxe-table-column field="specification" title="规格" align="center" key="40" />
        </vxe-table>
      </el-col>
    </el-row>

    <color-dialog ref="colorDialog" @refreshColor="refreshColor"></color-dialog>

    <specification-dialog ref="specificationDialog" @refreshSpecification="refreshSpecification"></specification-dialog>
  </div>
</template>

<script>
import { guid } from "@/api/guid";

export default {
  name: "specifications",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  components: {
    colorDialog: () => import("@/views/basedata/color/dialog.vue"),
    specificationDialog: () =>
      import("@/views/basedata/specification/dialog.vue"),
  },
  data() {
    return {
      colorData: [],
      specificationData: [
        {
          specification: "均码",
        },
      ],
      tagInputValue: null,
      tagInputValue2: null,
      detailHeight: 400,
      detailData: [],
      colorOptions: [],
      specificationOptions: [],
    };
  },
  methods: {
    refreshColor() {
      this.$emit("handleGetColor");
    },
    handleCreateColor() {
      this.$refs.colorDialog.form.id = null;
      this.$refs.colorDialog.dialogVisible = true;
    },
    colorElSelChg() {
      if (!!this.tagInputValue && this.tagInputValue != "") {
        this.colorData.push({
          index: guid(),
          color: this.tagInputValue,
        });

        this.colorOptions = this.colorOptions.filter((r) => {
          return r.name != this.tagInputValue;
        });

        this.tagInputValue = null;
      }
    },
    handleTagClose(tag) {
      for (var i = 0; i < this.colorData.length; i++) {
        if (this.colorData[i].color == tag.color) {
          this.colorData.splice(i, 1);

          this.colorOptions.unshift({
            name: tag.color,
          });
          return;
        }
      }
    },
    refreshSpecification() {
      this.$emit("handleGetSpecification");
    },
    handleCreateSpecification() {
      this.$refs.specificationDialog.form.id = null;
      this.$refs.specificationDialog.dialogVisible = true;
    },
    specificationElSelChg() {
      if (!!this.tagInputValue2 && this.tagInputValue2 != "") {
        this.specificationData.push({
          index: guid(),
          specification: this.tagInputValue2,
        });

        this.specificationOptions = this.specificationOptions.filter((r) => {
          return r.name != this.tagInputValue2;
        });

        this.tagInputValue2 = null;
      }
    },
    handleTagClose2(tag) {
      for (var i = 0; i < this.specificationData.length; i++) {
        if (this.specificationData[i].specification == tag.specification) {
          this.specificationData.splice(i, 1);

          this.specificationOptions.unshift({
            name: tag.specification,
          });
          return;
        }
      }
    },
  },
};
</script>

<style scoped>
.addBtnCls {
  padding-top: 0px;
  padding-bottom: 0px;
  font-size: 20px;
}

.el-tag + .el-tag {
  margin-left: 10px;
}
</style>