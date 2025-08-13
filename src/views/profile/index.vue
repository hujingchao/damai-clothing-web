<template>
  <div class="app-container">
    <div v-if="user">
      <el-row :gutter="20">

        <el-col :span="5"
                :xs="24">
          <user-card :user="user" />
        </el-col>

        <el-col :span="19"
                :xs="24">
          <el-card>
            <el-tabs v-model="activeTab">
              <!-- <el-tab-pane label="Activity" name="activity">
                <activity />
              </el-tab-pane>
              <el-tab-pane label="Timeline" name="timeline">
                <timeline />
              </el-tab-pane> -->
              <el-tab-pane label="账户"
                           name="Account">
                <account :user="user" />
              </el-tab-pane>
            </el-tabs>
          </el-card>
        </el-col>

      </el-row>
    </div>
  </div>
</template>

<script>
import { getInfo } from "@/api/system/user";
import UserCard from "./components/UserCard";
import Activity from "./components/Activity";
import Timeline from "./components/Timeline";
import Account from "./components/Account";

export default {
  name: "Profile",
  components: { UserCard, Activity, Timeline, Account },
  data() {
    return {
      user: { avatar: "" },
      activeTab: "Account",
    };
  },
  computed: {
  },
  created() {
    this.getUser();
  },
  methods: {
    getUser() {
      // this.user = {
      //   name: this.name,
      //   role: this.roles.join(" | "),
      //   email: "admin@test.com",
      //   avatar: this.avatar,
      // };
      getInfo().then((res) => {
        let data = res.data;
        this.user = {
          id: data.id,
          nickname: data.nickname,
          avatar: data.avatar,
          username: data.username,
          mobile: data.mobile,
          gender: data.gender,
          email: data.email,
        };
      });
    },
  },
};
</script>
