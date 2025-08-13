<template>
  <el-dialog title="表单编辑"
             :visible.sync="dialogVisible"
             fullscreen
             append-to-body
             :before-close="handleClose">
    <div style="height: 100%;"
         class="all-content">
      <el-row class="header-content">
        <el-col :span="8"
                style="text-align: right;">
          <img class="navbar-logo"
               src="https://gtms01.alicdn.com/tps/i1/TB17dLlLXXXXXXAXVXX4e0PNFXX-336-78.png"
               alt="返回审批管理"
               data-reactid=".0.0.0.0.0"
               style="height: 60px;">
        </el-col>
        <el-col :span="8">
          <div class="header-title">
            {{formData.title}}
          </div>
        </el-col>
        <el-col :span="8">
          <div class="header-buttons">
            <el-button type="success"
                       size="mini"
                       @click="toPreview">预览</el-button>
            <el-save-button @click="doSave"></el-save-button>
          </div>
        </el-col>
      </el-row>
      <el-row style="margin-top: 10px;">
        <el-col :span="8">
          <div class="wf-panel-tab">
            <a href="javascript:;"
               class="tabitem current">控件</a>
          </div>
          <el-row type="flex"
                  justify="end"
                  style="margin-top: 10px;">
            <el-col style="width: 380px;padding-left: 20px;">
              <div class="test-left">
                <!-- 左侧按钮 -->
                <draggable dragClass="dragClass"
                           ghostClass="ghostClass"
                           chosenClass="chosenClass"
                           v-model="list1"
                           animation="100"
                           draggable=".c-item"
                           @clone="toClone"
                           v-bind="dragOptionsL"
                           :options="{sort: false, group: {name: 'field', pull:'clone',put: false}}">
                  <div v-for="(d,index) in list1"
                       :key="index"
                       class="item c-item"
                       :data-id="d.id">
                    {{d.label}}
                    <i class="widgeticon"
                       v-bind:class="d.id"></i>
                  </div>
                </draggable>
              </div>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="8">
          <el-form :inline="true"
                   label-width="90px"
                   size="mini">
            <el-row type="flex"
                    justify="center">
              <el-col class="wf-formcanvas">
                <!-- :class="list2.length == 'mepy'" -->
                <div :class="'test-right ' + (list2.length == 0 ? 'mepy' : '')">
                  <vue-scroll :ops="ops"
                              style="height:100%">
                    <draggable group="field"
                               :list="list2"
                               v-bind="dragOptionsR"
                               @change="toChange1"
                               animation="300"
                               dragClass="dragClass"
                               ghostClass="ghostClass"
                               chosenClass="chosenClass">
                      <div v-for="(d,k) in list2"
                           :key="k">
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id == 'detail'"
                             style="height: 300px !important;"
                             :data-id="d.id">
                          <div style="height: 25px;line-height: 25px;">{{d.label}}</div>
                          <div class="test-detail">
                            <draggable group="field"
                                       :list="d.components"
                                       v-bind="dragOptionsR"
                                       @change="toChange2"
                                       animation="300"
                                       dragClass="dragClass"
                                       ghostClass="ghostClass"
                                       chosenClass="chosenClass">
                              <div v-for="(t,j) in d.components"
                                   :key="j"
                                   @click="chooseThisItem(t, '2')">
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='singleLineInputBox'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <el-input style="width: 120px;margin-top: 5px;"
                                              :placeholder="d.placeholder"></el-input>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='multilineInputBox'"
                                     style="height: 60px;">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <el-input type="textarea"
                                              style="width: 120px;margin-top: 5px;"
                                              :placeholder="t.placeholder"></el-input>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='digitalInputBox'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <el-input-number style="width: 100px;margin-top: 5px;"
                                                     size="mini"
                                                     :min="1"
                                                     :max="10"
                                                     :label="t.placeholder"></el-input-number>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='singleSelectBox'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                                    <el-select placeholder="请选择"
                                               style="width: 120px;margin-top: 5px;">
                                      <el-option label="选项1"
                                                 value="1">
                                      </el-option>
                                    </el-select>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='singleBox'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                                    <div style="margin-top: 7px;">
                                      <el-radio v-model="radio"
                                                :label="1">备选项1</el-radio>
                                    </div>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='checkbox'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                                    <div style="margin-top: 7px;">
                                      <el-checkbox>备选项</el-checkbox>
                                    </div>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='dateInput'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <el-date-picker type="date"
                                                    style="width: 120px;margin-top: 5px;"
                                                    placeholder="选择日期">
                                    </el-date-picker>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='dateRange'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <el-date-picker type="daterange"
                                                    style="width: 120px;margin-top: 8px;"
                                                    range-separator="至"
                                                    start-placeholder="开始日期"
                                                    end-placeholder="结束日期"
                                                    align="right">
                                    </el-date-picker>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='picture'">
                                  <el-form-item :label="t.label"
                                                style="color: #ffffff;">
                                    <div style="text-align: center;padding-left: 20px;">
                                      <el-avatar shape="square"
                                                 :size="40"
                                                 src="https://cube.elemecdn.com/e/fd/0fc7d20532fdaf769a25683617711png.png"></el-avatar>
                                    </div>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='instructions'"
                                     style="padding-left: 0px;height: 80px;line-height: 20px;">
                                  <el-alert :title="t.label"
                                            type="info"
                                            :description="t.description">
                                  </el-alert>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;position: absolute;top: 0px;right: 0px;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == t.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='amountOfMoney'">
                                  <el-form-item :label="t.label + '（元）'"
                                                style="color: #ffffff;">
                                    <el-input style="width: 120px;margin-top: 5px;"
                                              :placeholder="t.placeholder"
                                              size="mini"></el-input>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='generalButton'">
                                  <el-form-item>
                                    <el-button :type="t.type"
                                               style="width: 280px">{{t.label}}</el-button>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                                <div :class="'dtitem c-item ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                                     v-if="t.id=='switch'">
                                  <el-form-item>
                                    <el-switch style="margin-top: 10px;"
                                               active-color="#13ce66"
                                               inactive-color="#ff4949">
                                    </el-switch>
                                  </el-form-item>
                                  <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                             type="primary"
                                             icon="el-icon-delete"
                                             @click="delList(j, 'list3', k)">
                                  </el-button>
                                </div>
                              </div>
                            </draggable>
                          </div>
                          <div style="height: 25px;position: relative;">
                            <el-button type="text"
                                       icon="el-icon-plus"
                                       style="width: 100%;"
                                       @click="chooseThisItem(d, '1')">新增一个详情(点此选中)</el-button>
                          </div>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;position: absolute;right: 0px;top: 0px;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='singleLineInputBox'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <el-input style="width: 180px;margin-top: 5px;"
                                      :placeholder="d.placeholder"
                                      size="mini"></el-input>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='multilineInputBox'"
                             style="height: 60px;"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <el-input type="textarea"
                                      style="width: 180px;margin-top: 5px;"
                                      :placeholder="d.placeholder"
                                      size="mini"></el-input>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='digitalInputBox'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <el-input-number style="width: 180px;margin-top: 5px;"
                                             size="mini"
                                             :min="1"
                                             :max="10"
                                             :label="d.placeholder"></el-input-number>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='singleSelectBox'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                            <el-select placeholder="请选择"
                                       style="width: 180px;margin-top: 5px;">
                              <el-option label="选项1"
                                         value="1">
                              </el-option>
                            </el-select>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='singleBox'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                            <div style="margin-top: 7px;">
                              <el-radio v-model="radio"
                                        :label="1">备选项1</el-radio>
                              <el-radio v-model="radio"
                                        :label="2">备选项2</el-radio>
                            </div>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='checkbox'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <!-- <el-input-number style="width: 180px;margin-top: 5px;" size="mini" :min="1" :max="10" :label="d.placeholder"></el-input-number> -->
                            <div style="margin-top: 7px;">
                              <el-checkbox>备选项1</el-checkbox>
                              <el-checkbox>备选项2</el-checkbox>
                            </div>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='dateInput'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <el-date-picker type="date"
                                            style="width: 180px;margin-top: 5px;"
                                            placeholder="选择日期">
                            </el-date-picker>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='dateRange'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <el-date-picker type="daterange"
                                            style="width: 180px;margin-top: 8px;"
                                            range-separator="至"
                                            start-placeholder="开始日期"
                                            end-placeholder="结束日期"
                                            align="right">
                            </el-date-picker>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='picture'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <div style="text-align: center;padding-left: 20px;">
                              <el-avatar shape="square"
                                         :size="40"
                                         src="https://cube.elemecdn.com/e/fd/0fc7d20532fdaf769a25683617711png.png"></el-avatar>
                            </div>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='instructions'"
                             style="padding-left: 0px;min-height: 60px;line-height: 20px;width: 335px;"
                             @click="chooseThisItem(d, '1')">
                          <el-alert :title="d.label"
                                    type="info"
                                    :description="d.description">
                          </el-alert>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;position: absolute;top: 0px;right: 0px;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='amountOfMoney'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label + '（元）'"
                                        style="color: #ffffff;">
                            <el-input style="width: 180px;margin-top: 5px;"
                                      :placeholder="d.placeholder"
                                      size="mini"></el-input>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='accessories'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <div style="width: 150px;height: 40px;line-height: 40px;text-align: right;">
                              <i class="el-icon-link"
                                 style="font-size: 26px;margin-top: 8px;"></i>
                            </div>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='generalButton'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item>
                            <el-button :type="d.type"
                                       style="width: 280px">{{d.label}}</el-button>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                        <div :class="'titem ' + (thisCompent == null ? '' : (thisCompent.uuid == d.uuid ? 'itemSelect' : ''))"
                             v-if="d.id=='switch'"
                             @click="chooseThisItem(d, '1')">
                          <el-form-item :label="d.label"
                                        style="color: #ffffff;">
                            <!-- <el-button :type="d.type" style="width: 280px">{{d.label}}</el-button> -->
                            <el-switch style="margin-top: 10px;"
                                       active-color="#13ce66"
                                       inactive-color="#ff4949">
                            </el-switch>
                          </el-form-item>
                          <el-button style="border: none;color: #ffffff;text-align: center;padding: 4px 5px;border-radius: 0px;float: right;"
                                     type="primary"
                                     icon="el-icon-delete"
                                     @click="delList(k, 'list2')">
                          </el-button>
                        </div>
                      </div>
                    </draggable>
                  </vue-scroll>
                </div>
              </el-col>
            </el-row>
          </el-form>
        </el-col>
        <el-col :span="8">
          <el-row type="flex"
                  justify="left">
            <el-col :span="16">
              <div class="wf-panel">
                <div class="wf-panel-tab"
                     style="text-align: left;">
                  <a href="javascript:;"
                     @click="clickTab"
                     data-tabname="component"
                     class="tabitem"
                     v-bind:class="[component?'current':'']"
                     id="controlSettings">控件设置</a>
                  <a href="javascript:;"
                     @click="clickTab"
                     data-tabname="form"
                     class="tabitem"
                     v-bind:class="[component?'':'current']"
                     id="approvalSettings">表单设置</a>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-row v-if="!component">
            <el-col :span="24">
              <div style="margin-top: 20px;">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">表单名称</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多20个字</span>
                </div>
                <el-input placeholder="请输入表单名称"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"
                          v-model="formData.title"></el-input>
              </div>
              <div style="margin-top: 20px;">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">表单说明</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多100个字</span>
                </div>
                <el-input type="textarea"
                          :rows="2"
                          placeholder="请输入表单说明"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"
                          maxlength="100"
                          show-word-limit
                          v-model="formData.description"></el-input>
              </div>
              <div style="margin-top: 20px;">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">表单说明</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多100个字</span>
                </div>
                <el-select v-model="formData.toSize"
                           placeholder="请选择表单尺寸"
                           size="mini"
                           style="margin-top: 10px;width: 280px;">
                  <el-option label="默认按钮"
                             value="default"></el-option>
                  <el-option label="中等按钮"
                             value="medium"></el-option>
                  <el-option label="超小按钮"
                             value="mini"></el-option>
                </el-select>
              </div>
              <div style="margin-top: 20px;width: 300px;">
                <div class="wf-field wf-setting-icon">
                  <div class="fieldname"
                       style="color: #ffffff;font-weight: 600;font-size: 14px;">
                    图标
                  </div>
                  <div class="fieldblock">
                    <div class="wf-iconselect">
                      <vue-scroll :ops="ops"
                                  style="height:100%">
                        <label @click="selectIcon"
                               :data-index="index"
                               :data-icon="item.value"
                               v-for="(item,index) in icons"
                               :key="index"
                               class="iconitem"
                               v-bind:class="index==selected?'seltected':''">
                          <i class="icon icon-checked"
                             v-if="index==selected"></i>
                          <img :src="item.value">
                        </label>
                      </vue-scroll>
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-row v-if="component">
            <el-col :span="24">
              <div style="margin-top: 20px;">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">字段名称</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多20个字</span>
                </div>
                <el-input v-model="thisCompent.label"
                          placeholder="请输入字段名称"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"></el-input>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'singleLineInputBox' || thisCompent.id == 'multilineInputBox' || thisCompent.id == 'digitalInputBox' || thisCompent.id == 'amountOfMoney'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">文字提示</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多20个字</span>
                </div>
                <el-input v-model="thisCompent.placeholder"
                          placeholder="请输入文字提示"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"></el-input>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id != 'generalButton'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">字段代码</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多20个字</span>
                </div>
                <el-input v-model="thisCompent.column"
                          placeholder="请输入字段代码"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"></el-input>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'generalButton'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">按钮动作</label>
                </div>
                <el-select v-model="thisCompent.action"
                           placeholder="请选择"
                           style="width: 280px;"
                           size="mini"
                           clearable>
                  <el-option v-for="item in actionOptions"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value">
                  </el-option>
                </el-select>
                <!-- <el-input v-model="thisCompent.code" placeholder="请输入字段代码" size="mini" style="width: 280px;background-color: transparent !important;margin-top: 10px;"></el-input> -->
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'instructions'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">描述</label>
                  <span style="margin-left: 20px;color: #f4f4f4;font-size: 13px;">最多100个字</span>
                </div>
                <el-input v-model="thisCompent.description"
                          type="textarea"
                          maxlength="100"
                          show-word-limit
                          placeholder="请输入描述"
                          size="mini"
                          style="width: 280px;background-color: transparent !important;margin-top: 10px;"></el-input>
              </div>
              <div style="margin-top: 20px;"
                   v-if="
                 thisCompent.id == 'singleLineInputBox'
               || thisCompent.id == 'multilineInputBox'
               || thisCompent.id == 'digitalInputBox'
               || thisCompent.id == 'dateInput'
               || thisCompent.id == 'amountOfMoney'
               || thisCompent.id == 'dateRange'
               || thisCompent.id == 'picture'
               || thisCompent.id == 'detail'
               ">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">验证</label>
                </div>
                <el-checkbox v-model="thisCompent.required"><span style="color: #ffffff;">必填</span></el-checkbox>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'amountOfMoney'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">大写</label>
                </div>
                <el-checkbox v-model="thisCompent.isUpperCase"><span style="color: #ffffff;">显示大写</span><span style="font-size: 12px;color: #ffffff;">（数字输入后自动显示大写）</span></el-checkbox>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'singleBox' || thisCompent.id == 'checkbox' || thisCompent.id == 'singleSelectBox'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">选项</label>
                </div>
                <div v-for="(item, index) in thisCompent.options"
                     :key="index"
                     style="margin-top: 10px;">
                  <el-input v-model="item.label"
                            placeholder="请输入名称"
                            size="mini"
                            style="width: 100px;"></el-input>
                  <el-input v-model="item.value"
                            placeholder="请输入值"
                            size="mini"
                            style="width: 100px;margin-left: 5px;"></el-input>
                  <el-button type="primary"
                             icon="el-icon-plus"
                             circle
                             size="mini"
                             style="margin-left: 5px;"
                             @click="addOption"></el-button>
                  <el-button type="info"
                             icon="el-icon-minus"
                             circle
                             size="mini"
                             @click="deleteOption(index)"
                             v-if="thisCompent.options.length > 1"></el-button>
                </div>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'singleLineInputBox'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">正则校验</label>
                </div>
                <div v-for="(item, index) in thisCompent.rules"
                     :key="index"
                     style="margin-top: 10px;">
                  <el-input v-model="item.pattern"
                            placeholder="请输入规则"
                            size="mini"
                            style="width: 100px;"></el-input>
                  <el-input v-model="item.msg"
                            placeholder="请输入提示信息"
                            size="mini"
                            style="width: 100px;margin-left: 5px;"></el-input>
                  <el-button type="primary"
                             icon="el-icon-plus"
                             circle
                             size="mini"
                             style="margin-left: 5px;"
                             @click="addRule"></el-button>
                  <el-button type="info"
                             icon="el-icon-minus"
                             circle
                             size="mini"
                             @click="deleteRule(index)"
                             v-if="thisCompent.rules.length > 1"></el-button>
                </div>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id == 'generalButton'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">组件类型</label>
                </div>
                <div style="margin-top: 10px;">
                  <el-select v-model="thisCompent.type"
                             placeholder="请选择"
                             style="width: 280px;"
                             size="mini">
                    <el-option v-for="item in typeOptions"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value">
                    </el-option>
                  </el-select>
                </div>
              </div>
              <div style="margin-top: 20px;"
                   v-if="thisCompent.id !== 'generalButton' && thisCompent.id !== 'picture' && thisCompent.id !== 'detail' && thisCompent.id !== 'instructions' && thisCompent.id !== 'accessories' && thisCompent.id !== 'switch'">
                <div style="color: #ffffff;">
                  <label style="font-size: 14px;font-weight: 600;">是否是审批条件</label>
                </div>
                <el-switch style="margin-top: 10px;"
                           v-model="thisCompent.isItAnApprovalCondition"
                           active-text="是"
                           inactive-text="否">
                </el-switch>
              </div>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
      <preview ref="preview"
               :title="formData.title"
               :toSize="formData.toSize"></preview>
    </div>
  </el-dialog>
</template>

<script>
/* eslint-disable */
import draggable from "vuedraggable";
import preview from "./preview";
import { editCustomForm } from "@/api/workflow/customForm";
export default {
  // name: 'formDesigner',
  props: {
    sup_this: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      dialogVisible: false,
      actionOptions: [
        {
          label: "提交",
          value: "submit",
        },
        {
          label: "取消",
          value: "cancel",
        },
      ],
      typeOptions: [
        {
          label: "默认按钮",
          value: "default",
        },
        {
          label: "主要按钮",
          value: "primary",
        },
        {
          label: "成功按钮",
          value: "success",
        },
        {
          label: "信息按钮",
          value: "info",
        },
        {
          label: "警告按钮",
          value: "warning",
        },
        {
          label: "危险按钮",
          value: "danger",
        },
      ],
      title: "您的表单名称",
      list1: [
        {
          id: "singleLineInputBox",
          label: "单行输入框",
          placeholder: "请输入内容",
          required: false,
          rules: [
            {
              idx: 1,
              pattern: null,
              msg: null,
            },
          ],
        },
        {
          id: "multilineInputBox",
          label: "多行输入框",
          placeholder: "请输入内容",
          required: false,
        },
        {
          id: "digitalInputBox",
          label: "数字输入框",
          placeholder: "请输入内容",
          required: false,
        },
        {
          id: "singleSelectBox",
          label: "下拉单选框",
          placeholder: "请选择",
          required: false,
          options: [
            {
              idx: 1,
              label: "选项1",
              value: null,
            },
          ],
        },
        {
          id: "singleBox",
          label: "单选框",
          options: [
            {
              idx: 1,
              label: "选项1",
              value: null,
            },
          ],
        },
        {
          id: "checkbox",
          label: "多选框",
          options: [
            {
              label: "选项2",
              value: null,
            },
          ],
        },
        {
          id: "dateInput",
          label: "日期",
          required: false,
        },
        {
          id: "dateRange",
          label: "日期区间",
          required: false,
        },
        {
          id: "picture",
          label: "图片",
          uploadUrl: "",
          dialogImageUrl: "",
          dialogVisible: false,
          fileList: [],
          required: false,
        },
        {
          id: "detail",
          label: "明细",
          components: [],
          required: false,
        },
        {
          id: "instructions",
          label: "说明",
          description: "111111111111111111111111111",
        },
        {
          id: "amountOfMoney",
          label: "金额",
          placeholder: "请输入金额",
          required: false,
          isUpperCase: false,
        },
        {
          id: "accessories",
          label: "附件",
          uploadUrl: "",
        },
        {
          id: "switch",
          label: "开关",
          required: false,
        },
        {
          id: "generalButton",
          label: "通用按钮",
          action: null,
          type: "default",
        },
      ],
      list2: [],
      ops: {
        vuescroll: {},
        scrollPanel: {},
        rail: {
          keepShow: false,
        },
        bar: {
          hoverStyle: true,
          onlyShowBarOnScroll: false, //是否只有滚动的时候才显示滚动条
          background: "#dddddd",
        },
      },
      radio: 1,
      component: false,
      icons: [
        {
          name: "common",
          value: "//gw.alicdn.com/tps/TB1zXtqOpXXXXa6XXXXXXXXXXXX-102-102.png",
        },
        {
          name: "trip",
          value: "//gw.alicdn.com/tps/TB1Ez8XOpXXXXa5XpXXXXXXXXXX-102-102.png",
        },
        {
          name: "out",
          value: "//gw.alicdn.com/tps/TB1C1XhOpXXXXaKXpXXXXXXXXXX-102-102.png",
        },
        {
          name: "goods",
          value: "//gw.alicdn.com/tps/TB1tm.TOXXXXXchaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "biz",
          value: "//gw.alicdn.com/tps/TB1Y57ZOXXXXXXwaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "leave",
          value: "//gw.alicdn.com/tps/TB1hcBoOpXXXXbPXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "message",
          value: "//gw.alicdn.com/tps/TB1TOZQOXXXXXXVaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "favorite",
          value: "//gw.alicdn.com/tps/TB1jjpoOpXXXXbHXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "datacurve",
          value: "//gw.alicdn.com/tps/TB1.vAMOXXXXXXmaFXXXXXXXXXX-102-102.png",
        },
        {
          name: "timefades",
          value: "//gw.alicdn.com/tps/TB1UEoTOXXXXXbCaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "official",
          value: "//gw.alicdn.com/tps/TB1NA.SOXXXXXbSaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "fly",
          value: "//gw.alicdn.com/tps/TB12R3NOXXXXXcwaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "house",
          value: "//gw.alicdn.com/tps/TB1ESwQOXXXXXbaaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "datapie",
          value: "//gw.alicdn.com/tps/TB1q5U5OXXXXXXPXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "tag",
          value: "//gw.alicdn.com/tps/TB1Pb4eOpXXXXcGXpXXXXXXXXXX-102-102.png",
        },
        {
          name: "love",
          value: "//gw.alicdn.com/tps/TB1GCw.OXXXXXbOXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "daily",
          value: "//gw.alicdn.com/tps/TB1J20kOpXXXXc1XpXXXXXXXXXX-102-102.png",
        },
        {
          name: "weekly",
          value: "//gw.alicdn.com/tps/TB14v8rOpXXXXXYXpXXXXXXXXXX-102-102.png",
        },
        {
          name: "monthly",
          value: "//gw.alicdn.com/tps/TB1NI0nOpXXXXX2XpXXXXXXXXXX-102-102.png",
        },
        {
          name: "promotion",
          value: "//gw.alicdn.com/tps/TB1Nb.3OXXXXXalaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "visiting",
          value: "//gw.alicdn.com/tps/TB1_Y.5OXXXXXcEXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "behavior",
          value: "//gw.alicdn.com/tps/TB15DEPOXXXXXXTaFXXXXXXXXXX-102-102.png",
        },
        {
          name: "warehouse",
          value: "//gw.alicdn.com/tps/TB13Bw.OXXXXXXQXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "schoolAttendance",
          value: "//gw.alicdn.com/tps/TB1zhc.OXXXXXa4XVXXXXXXXXXX-102-102.png",
        },
        {
          name: "schoolLog",
          value: "//gw.alicdn.com/tps/TB1i4ldOpXXXXaHXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "schoolStatement",
          value: "//gw.alicdn.com/tps/TB1Ons_OXXXXXbpXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "meeting",
          value: "//gw.alicdn.com/tps/TB1mZhiOpXXXXccXpXXXXXXXXXX-102-102.png",
        },
        {
          name: "temporaryNotice",
          value: "//gw.alicdn.com/tps/TB118RbOpXXXXahXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "dutyLog",
          value: "//gw.alicdn.com/tps/TB18D0zOpXXXXXbXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "propaganda",
          value: "//gw.alicdn.com/tps/TB1a.VeOpXXXXc1XVXXXXXXXXXX-102-102.png",
        },
        {
          name: "jobs",
          value: "//gw.alicdn.com/tps/TB1FXVmOpXXXXbGXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "recruitment",
          value: "//gw.alicdn.com/tps/TB1i7lmOpXXXXbvXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "inchapter",
          value: "//gw.alicdn.com/tps/TB1HXRxOpXXXXbbXpXXXXXXXXXX-102-102.png",
        },
        {
          name: "class",
          value: "//gw.alicdn.com/tps/TB1Tv0GOpXXXXX7XXXXXXXXXXXX-102-102.png",
        },
        {
          name: "department",
          value: "//gw.alicdn.com/tps/TB1E2NEOpXXXXaHXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "conference",
          value: "//gw.alicdn.com/tps/TB19xFfOpXXXXbBXVXXXXXXXXXX-102-102.png",
        },
        {
          name: "gas",
          value: "//gw.alicdn.com/tps/TB13G0EOpXXXXbuXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "salary",
          value: "//gw.alicdn.com/tps/TB1QWA7OXXXXXb9aXXXXXXXXXXX-102-102.png",
        },
        {
          name: "discount",
          value: "//gw.alicdn.com/tps/TB1_Lw6OXXXXXcCaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "pay",
          value: "//gw.alicdn.com/tps/TB1L8xjOpXXXXbYXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "contract",
          value: "//gw.alicdn.com/tps/TB1MLxpOpXXXXbeXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "collection",
          value: "//gw.alicdn.com/tps/TB1XQdaOpXXXXbwaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "cashier",
          value: "//gw.alicdn.com/tps/TB1z4I6OXXXXXX3apXXXXXXXXXX-102-102.png",
        },
        {
          name: "departure",
          value: "//gw.alicdn.com/tps/TB19RptOpXXXXXQXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "courier",
          value: "//gw.alicdn.com/tps/TB1k6Z0OXXXXXcyapXXXXXXXXXX-102-102.png",
        },
        {
          name: "procurement",
          value: "//gw.alicdn.com/tps/TB14X4tOpXXXXX2XFXXXXXXXXXX-102-102.png",
        },
        {
          name: "attendance_supplementary",
          value: "//gw.alicdn.com/tps/TB13Rg5OXXXXXcgaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "positive",
          value: "//gw.alicdn.com/tps/TB1Rp0eOpXXXXayaXXXXXXXXXXX-102-102.png",
        },
        {
          name: "work_instructions",
          value: "//gw.alicdn.com/tps/TB1eMBJOpXXXXXAXXXXXXXXXXXX-102-102.png",
        },
        {
          name: "repeat_order",
          value: "//gw.alicdn.com/tps/TB1GxBnOpXXXXcbXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "follow",
          value: "//gw.alicdn.com/tps/TB1fJo3OXXXXXa8apXXXXXXXXXX-102-102.png",
        },
        {
          name: "general_log",
          value: "//gw.alicdn.com/tps/TB1E9BoOpXXXXcHXFXXXXXXXXXX-102-102.png",
        },
        {
          name: "business",
          value: "//gw.alicdn.com/tps/TB13336OXXXXXcGapXXXXXXXXXX-102-102.png",
        },
      ],
      selected: 0,
      description: null,
      icon: null,
      thisCompent: null,
      saveLoading: false,
      formData: {
        id: null,
        title: null,
        description: null,
        icon: null,
        status: true,
        content: null,
        toSize: "default",
      },
    };
  },
  components: {
    draggable,
    preview,
  },
  watch: {},
  mounted() { },
  created() {
    this.heightStr =
      "height: " +
      (document.body.clientHeight - 75) +
      "px;" +
      "overflow-y: auto;";
    this.icon = this.icons[this.selected].value;
  },
  computed: {
    dragOptionsL() {
      return {
        disabled: false,
        // 注意：在左侧上下移动时，使用这个类；移动到右侧时，使用ghostR类
        ghostClass: "ghostL",
      };
    },
    dragOptionsR() {
      return {
        animation: 500,
        disabled: false,
        // 注意：在右侧上下移动时，使用这个类
        ghostClass: "ghostR",
      };
    },
  },
  methods: {
    init(obj) {
      this.formData = {
        id: obj.id,
        title: obj.title,
        description: obj.description,
        icon: obj.icon,
        status: obj.status,
        content: obj.content,
        toSize: obj.toSize,
      };
      this.list2 = JSON.parse(obj.content);
      this.dialogVisible = true;
    },
    handleClose(done) {
      done();
    },
    toPreview() {
      if (this.thisCompent != null) {
        this.list2.map((v) => {
          if (v.uuid === this.thisCompent.uuid) {
            v = this.thisCompent;
          }
        });
      }
      this.$refs.preview.init(this.list2);
    },
    addRule() {
      this.thisCompent.rules.push({
        idx: this.thisCompent.rules[this.thisCompent.rules.length - 1].idx + 1,
        pattern: null,
        msg: null,
      });
    },
    deleteRule(index) {
      this.thisCompent.rules.splice(index, 1);
    },
    addOption() {
      this.thisCompent.options.push({
        idx:
          this.thisCompent.options[this.thisCompent.options.length - 1].idx + 1,
        value: null,
        label:
          "选项" +
          (this.thisCompent.options[this.thisCompent.options.length - 1].idx +
            1),
      });
    },
    deleteOption(index) {
      this.thisCompent.options.splice(index, 1);
    },
    chooseThisItem(d, type) {
      if (this.thisCompent != null) {
        this.list2.map((v) => {
          if (v.uuid === this.thisCompent.uuid) {
            v = this.thisCompent;
          }
        });
      }
      this.thisCompent = null;
      if (type === "1") {
        this.thisCompent = d;
      } else if (type === "2") {
        this.thisCompent = d;
      }
      if (this.thisCompent !== null) {
        if (
          this.thisCompent.id === "singleLineInputBox" ||
          this.thisCompent.id === "multilineInputBox" ||
          this.thisCompent.id === "singleSelectBox" ||
          this.thisCompent.id === "singleBox" ||
          this.thisCompent.id === "checkbox" ||
          this.thisCompent.id === "dateInput" ||
          this.thisCompent.id === "dateRange" ||
          this.thisCompent.id === "picture" ||
          this.thisCompent.id === "instructions" ||
          this.thisCompent.id === "accessories"
        ) {
          // String
          this.thisCompent.columnType = "String";
        }
        if (
          this.thisCompent.id === "digitalInputBox" ||
          this.thisCompent.id === "amountOfMoney"
        ) {
          // Number
          this.thisCompent.columnType = "Number";
        }
        if (this.thisCompent.id === "switch") {
          // Boolean
          this.thisCompent.columnType = "Boolean";
        }
      }
      this.component = true;
    },
    selectIcon(e) {
      this.selected = e.currentTarget.getAttribute("data-index");
      this.icon = this.icons[this.selected].value;
    },
    clickTab(e) {
      if (e.currentTarget.getAttribute("data-tabName") === "component") {
        if (this.thisCompent != null) {
          this.component = true;
        } else {
          this.$message({
            message: "请先选择组件",
            type: "warning",
          });
          this.component = false;
        }
      } else {
        this.component = false;
      }
    },
    toClone({ to, from, item, clone, oldIndex, newIndex }) {
      // let id = item.getAttribute('data-id')
      // let uuid = this.getUUID()
      // this.list1.map((v, index) => {
      //   if (id === v.id && (v.uuid == null || v.uuid == undefined)) {
      //     v.uuid = uuid
      //   }
      // })
    },
    doSave() {
      if (this.thisCompent != null) {
        this.list2.map((v) => {
          if (v.uuid === this.thisCompent.uuid) {
            v = this.thisCompent;
          }
        });
      }
      if (this.title === null || this.title === "") {
        this.$message({
          message: "表单名称不能能为空",
          type: "warning",
        });
        return false;
      }
      if (this.icon === null || this.icon === "") {
        this.$message({
          message: "图标不能为空",
          type: "warning",
        });
        return false;
      }
      this.formData.content = JSON.stringify(this.list2);
      this.saveLoading = true;
      editCustomForm(this.formData)
        .then((res) => {
          this.$notify({
            title: "成功",
            message: "修改成功！",
            type: "success",
          });
          this.saveLoading = false;
          this.sup_this.init();
          this.dialogVisible = false;
        })
        .catch((err) => {
          this.saveLoading = false;
        });
    },
    delList(k, type, j) {
      if (type === "list2") {
        this.list2.splice(k, 1);
      }
      if (type === "list3") {
        this.list2.map((v, index) => {
          if (index == j) {
            v.components.splice(k, 1);
          }
        });
      }
    },
    toChange1(e) {
      if (e.added) {
        let uuid = this.getUUID();
        let list3 = JSON.parse(JSON.stringify(this.list2));
        list3.map((v, index) => {
          if (v.uuid == null || v.uuid == undefined) {
            v.uuid = uuid;
          }
        });
        this.list2 = list3;
      }
    },
    toChange2(e) {
      if (e.added) {
        this.list2.map((v) => {
          if (v.id == "detail") {
            if (v.components.length > 0) {
              v.components.map((t, index) => {
                if (t.id == "detail") {
                  v.components.splice(index, 1);
                }
              });
            }
          }
        });
        let uuid = this.getUUID();
        let list3 = JSON.parse(JSON.stringify(this.list2));
        list3.map((v) => {
          if (v.id == "detail") {
            if (v.components.length > 0) {
              v.components.map((t, index) => {
                if (t.uuid == null || t.uuid == undefined) {
                  t.uuid = uuid;
                }
              });
            }
          }
        });
        this.list2 = list3;
      }
    },
    getUUID() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          var r = (Math.random() * 16) | 0,
            v = c == "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }
      );
    },
  },
};
</script>

<style scoped>
@font-face {
  font-family: 'iconfont';
  src: url('//at.alicdn.com/t/font_1449632746_779643.eot');
  src: url('//at.alicdn.com/t/font_1449632746_779643.eot?#iefix')
      format('embedded-opentype'),
    url('//at.alicdn.com/t/font_1449632746_779643.woff') format('woff'),
    url('//at.alicdn.com/t/font_1449632746_779643.ttf') format('truetype'),
    url('//at.alicdn.com/t/font_1449632746_779643.svg#iconfont') format('svg');
}
.icon {
  font-family: 'iconfont' !important;
  font-size: 16px;
  font-style: normal;
  vertical-align: middle;
  -webkit-font-smoothing: antialiased;
  -webkit-text-stroke-width: 0.2px;
  -moz-osx-font-smoothing: grayscale;
}
.icon-selected:before {
  content: '\e600';
}
.icon-checked:before {
  content: '\e60b';
}
.all-content {
  background: #717171
    url('../../../../assets/img/TB1mLf6IpXXXXcQXpXXXXXXXXXX.jpg') no-repeat;
  background-attachment: fixed;
  background-position: top center;
  background-size: cover;
}
.header-content {
  margin-top: 10px;
}
.header-buttons {
  margin-top: 15px;
}
.header-title {
  text-align: center;
  margin-top: 10px;
  color: #ffffff;
}
.wf-panel-tab {
  height: 32px;
  text-align: center;
}
.wf-panel-tab .tabitem {
  display: inline-block;
  width: 99px;
  height: 28px;
  line-height: 28px;
  font-size: 15px;
  text-align: center;
  border-radius: 2px;
  color: #fff;
}
.wf-panel-tab .tabitem.current {
  position: relative;
  background: rgba(0, 0, 0, 0.5);
}
.wf-panel-tab .tabitem.current:after {
  content: '';
  display: block;
  overflow: hidden;
  position: absolute;
  height: 0;
  width: 0;
  border: 4px solid transparent;
  border-top-color: rgba(0, 0, 0, 0.5);
  bottom: -8px;
  margin-left: -4px;
  left: 50%;
}
a {
  text-decoration: none;
  cursor: pointer;
}
a:active,
a:hover {
  outline: 0;
}
.test-right {
  width: 339px;
  border: 1px dashed #dddddd;
  margin-top: 100px;
  margin-left: 40px;
  height: 576px;
  overflow-y: auto;
  overflow-x: hidden;
}
.test-right > div {
  background-color: #2a8cdd2f;
  height: 576px; /*为了防止右侧开始没有内容时不可以拖动*/
}
.mepy {
  background: url('//img.alicdn.com/tps/TB1FRPmHVXXXXb.XFXXXXXXXXXX-249-145.png')
    no-repeat center;
}
.item {
  border: 1px dashed rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.1);
  margin: 0 15px 15px 0;
  width: 148px;
  height: 42px;
  float: left;
  font-size: 12px;
  line-height: 42px;
  text-align: left;
  padding-left: 15px;
  cursor: move;
  color: #fff;
  position: relative;
  overflow: hidden;
}

.ghostL {
  opacity: 0.5;
  width: 230px;
}
.ghostR {
  opacity: 0;
  width: 230px;
}
.wf-formcanvas {
  height: 800px;
  width: 402px;
  background: url(//img.alicdn.com/tps/TB1LeMSIpXXXXcYXpXXXXXXXXXX.png)
    no-repeat;
  background-size: cover;
}
.titem {
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: #89bbe944;
  margin-bottom: 15px;
  width: 320px;
  height: 42px;
  float: left;
  font-size: 12px;
  line-height: 42px;
  text-align: left;
  cursor: move;
  color: #ffffff;
  position: relative;
  overflow: hidden;
  padding-left: 15px;
}
.ghostClass {
  background-color: blue !important;
}

.chosenClass {
  background-color: red !important;
  opacity: 1 !important;
}

.dragClass {
  background-color: blueviolet !important;
  opacity: 1 !important;
  box-shadow: none !important;
  outline: none !important;
  background-image: none !important;
}
.dtitem {
  background: #1b60c7c2;
  margin-bottom: 15px;
  width: 244px;
  height: 42px;
  float: left;
  font-size: 12px;
  line-height: 42px;
  text-align: left;
  cursor: move;
  color: #ffffff;
  position: relative;
  overflow: hidden;
  padding-left: 15px;
}
.test-detail {
  width: 280px;
  margin-top: 10px;
  margin-left: 10px;
  height: 220px;
  overflow-y: auto;
  overflow-x: hidden;
}
.test-detail > div {
  background-color: #92b3c744;
  height: 220px; /*为了防止右侧开始没有内容时不可以拖动*/
}
.widgeticon {
  background: url('//gw.alicdn.com/tps/TB17MD0LFXXXXXFXFXXXXXXXXXX-24-300.png')
    no-repeat;
  height: 24px;
  width: 24px;
  display: inline-block;
  position: absolute;
  right: 10px;
  top: 10px;
}
.widgeticon.singleLineInputBox {
  background-position: 0 -24px;
}
.widgeticon.multilineInputBox {
  background-position: 0 0;
}
.widgeticon.singleBox {
  background-position: 0 -48px;
}
.widgeticon.dateInput {
  background-position: 0 -72px;
}
.widgeticon.dateRange {
  background-position: 0 -96px;
}
.widgeticon.digitalInputBox {
  background-position: 0 -120px;
}
.widgeticon.picture {
  background-position: 0 -144px;
}
.widgeticon.detail {
  background-position: 0 -168px;
}
.widgeticon.externalcontactfield {
  background: url('https://gw.alicdn.com/tps/TB13a6_PpXXXXaOXFXXXXXXXXXX-24-24.png');
}
.widgeticon.accessories {
  background-position: 0 -192px;
}
.widgeticon.instructions {
  background-position: 0 -216px;
}
.widgeticon.amountOfMoney {
  background-position: 0 -240px;
}
.widgeticon.checkbox {
  background-position: 0 -264px;
}

.widgeticon.generalButton {
  background: url('../../../../assets/img/button.png');
  background-size: 25px 25px;
}
.widgeticon.singleSelectBox {
  background: url('../../../../assets/img/select.png');
  background-size: 25px 25px;
}

.wf-field {
  display: block;
  margin: 5px 0 30px;
}
.wf-field .fieldname {
  display: block;
  font-weight: bold;
  font-size: 12px;
  color: #666;
  margin-bottom: 12px;
  padding-left: 2px;
}
.wf-field .fieldname span {
  font-size: 12px;
}
.wf-field .fieldinfo {
  color: #ccc;
  font-size: 12px !important;
  margin-left: 8px;
  font-weight: normal;
  opacity: 0.9;
}
.wf-field .fieldblock {
  display: block;
  margin: 5px 0;
  line-height: normal;
}
.wf-iconselect {
  overflow: auto;
  height: 300px;
}
.wf-iconselect .iconitem {
  width: 50px;
  height: 50px;
  display: block;
  float: left;
  margin: 5px;
  border-radius: 5px;
  cursor: pointer;
  border: 1px solid transparent;
  overflow: hidden;
  position: relative;
}
.wf-iconselect .iconitem.selected {
  border-color: #3f9af9;
}
.wf-iconselect .iconitem img {
  max-width: 28px;
  max-height: 28px;
  padding: 10px;
  background: #fff;
  border-radius: 30%;
}
.wf-iconselect .iconitem .icon {
  position: absolute;
  display: block;
  border-radius: 50%;
  bottom: 1px;
  right: 1px;
  color: #fff;
  padding: 3px 2px 2px 3px;
  font-size: 14px;
  background: #3f9af9;
}
.itemSelect {
  border: 1px solid red;
}
</style>
