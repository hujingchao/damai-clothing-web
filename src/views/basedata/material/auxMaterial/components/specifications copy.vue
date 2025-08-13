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
              <el-input class="input-new-tag" v-if="tagInputVisible" v-model="tagInputValue" ref="saveTagInput" size="small" @keyup.enter.native="handleInputConfirm" @blur="handleInputConfirm">
              </el-input>
              <el-button v-else-if="dialogStatus != 'view'" class="button-new-tag" size="mini" @click="showTagInput">+ 添加</el-button>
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
              <el-input class="input-new-tag" v-if="tagInputVisible2" v-model="tagInputValue2" ref="saveTagInput2" size="small" @keyup.enter.native="handleInputConfirm2" @blur="handleInputConfirm2">
              </el-input>
              <el-button v-else-if="dialogStatus != 'view'" class="button-new-tag" size="mini" @click="showTagInput2">+ 添加</el-button>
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
  </div>
</template>

<script>
import { guid, trimString } from "@/api/guid";

export default {
  name: "specifications",
  props: {
    dialogStatus: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      colorData: [],
      specificationData: [
        {
          specification: "均码",
        },
      ],
      tagInputVisible: false,
      tagInputValue: "",
      tagInputVisible2: false,
      tagInputValue2: "",
      detailHeight: 400,
      detailData: [],
    };
  },
  methods: {
    handleTagClose(tag) {
      for (var i = 0; i < this.colorData.length; i++) {
        if (this.colorData[i].color == tag.color) {
          this.colorData.splice(i, 1);
          return;
        }
      }
    },
    handleTagClose2(tag) {
      for (var i = 0; i < this.specificationData.length; i++) {
        if (this.specificationData[i].specification == tag.specification) {
          this.specificationData.splice(i, 1);
          return;
        }
      }
    },
    handleInputConfirm() {
      let tagInputValue = this.tagInputValue;
      if (tagInputValue && trimString(tagInputValue)) {
        let tf = this.colorData.some((r) => {
          if (r.color == tagInputValue) {
            return true;
          }
        });
        if (!tf) {
          this.colorData.push({
            index: guid(),
            color: tagInputValue,
          });
        } else {
          this.$message.warning("填写的 颜色/色号 已存在");
        }
      }
      this.tagInputVisible = false;
      this.tagInputValue = "";
    },
    handleInputConfirm2() {
      let tagInputValue2 = this.tagInputValue2;
      if (tagInputValue2 && trimString(tagInputValue2)) {
        let tf = this.specificationData.some((r) => {
          if (r.specification == tagInputValue2) {
            return true;
          }
        });
        if (!tf) {
          this.specificationData.push({
            index: guid(),
            specification: tagInputValue2,
          });
        } else {
          this.$message.warning("填写的 规格 已存在");
        }
      }
      this.tagInputVisible2 = false;
      this.tagInputValue2 = "";
    },
    showTagInput() {
      this.tagInputVisible = true;
      this.$nextTick((_) => {
        this.$refs.saveTagInput.$refs.input.focus();
      });
    },
    showTagInput2() {
      this.tagInputVisible2 = true;
      this.$nextTick((_) => {
        this.$refs.saveTagInput2.$refs.input.focus();
      });
    },
  },
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}

.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}

.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
</style>