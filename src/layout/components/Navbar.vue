<template>
  <div class="navbar">
    <!-- <hamburger id="hamburger-container"
               :is-active="sidebar.opened"
               class="hamburger-container"
               @toggleClick="toggleSideBar" /> -->
    <!-- <div>
      <img src="../../assets/images/navbar-icon.png"
           class="hamburger-container" />
    </div> -->

    <!-- <breadcrumb id="breadcrumb-container"
                class="breadcrumb-container" /> -->
    <div>
      <img src="../../assets/images/navbar-title.png"
           class="breadcrumb-container" />
    </div>

    <div class="right-menu">
      <template v-if="device !== 'mobile'">

        <!-- <el-badge :hidden="!msgCount" :value="msgCount" :max="99" class="item">
          <div class="el-icon-bell right-menu-item customer-service" @click="showMsg"></div>
        </el-badge> -->

        <msg class="right-menu-item customer-service"></msg>
        <search id="header-search"
                class="right-menu-item" />

        <!-- <error-log class="errLog-container right-menu-item hover-effect" /> -->

        <screenfull id="screenfull"
                    class="right-menu-item hover-effect" />

        <!--        <el-tooltip :content="$t('navbar.size')" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip>-->

        <!--        <lang-select class="right-menu-item hover-effect" />-->
      </template>

      <el-tooltip effect="dark"
                  style="float: right"
                  :content="$store.getters.name"
                  placement="bottom">
        <el-dropdown class="avatar-container right-menu-item hover-effect"
                     trigger="click">
          <div class="avatar-wrapper">
            <!-- <el-button type="text">{{$store.getters.name}}</el-button> -->
            <!-- onerror="this.src=`../../assets/login_images/title.png`" -->
            <img :src="avatar + '?imageView2/1/w/80/h/80'"
                 class="user-avatar"
                 :onerror="defaultImg"
                 style="width: 30px; height: 30px" />
          </div>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item>
              <el-text-button size="medium">{{$store.getters.name}}</el-text-button>
            </el-dropdown-item>
            <el-dropdown-item divided>
              <router-link to="/">
                <el-dropdown-item>
                  {{ $t("navbar.dashboard") }}
                </el-dropdown-item>
              </router-link>
              <router-link to="/profile/index">
                <el-dropdown-item>
                  {{ $t("navbar.profile") }}
                </el-dropdown-item>
              </router-link>
            </el-dropdown-item>
            <el-dropdown-item divided
                              @click.native="logout">
              <span style="display: block">{{ $t("navbar.logOut") }}</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-tooltip>

    </div>

    <!-- <msg ref="msg" /> -->
  </div>
</template>

<script>
import Cookies from "js-cookie";
import { mapGetters } from "vuex";
import Breadcrumb from "@/components/Breadcrumb";
import Hamburger from "@/components/Hamburger";
import ErrorLog from "@/components/ErrorLog";
import Screenfull from "@/components/Screenfull";
import SizeSelect from "@/components/SizeSelect";
import LangSelect from "@/components/LangSelect";
import Search from "@/components/HeaderSearch";
import msg from "@/components/msg";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    ErrorLog,
    Screenfull,
    SizeSelect,
    LangSelect,
    Search,
    msg,
  },
  computed: {
    ...mapGetters(["sidebar", "avatar", "device"]),
  },
  methods: {
    toggleSideBar() {
      this.$store.dispatch("app/toggleSideBar");
    },
    async logout() {
      this.$store.dispatch("user/logout").then((res) => {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      });
    },
    closeAllTags(view) {
      this.$store.dispatch("tagsView/delAllViews").then(({ visitedViews }) => {
        this.toLastView(visitedViews, view);
      });
    },
    toLastView(visitedViews, view) {
      const latestView = visitedViews.slice(-1)[0];
      if (latestView) {
        this.$router.push(latestView.fullPath);
      } else {
        // now the default is to redirect to the home page if there is no tags-view,
        // you can adjust it according to your needs.
        if (view.name === "Dashboard") {
          // to reload home page
          this.$router.replace({ path: "/redirect" + view.fullPath });
        } else {
          this.$router.push("/");
        }
      }
    },
    showMsg() {
      this.$refs.msg.visible = true;
    },
  },
  data() {
    return {
      queryParams: {
        name: undefined,
        status: undefined,
      },
      defaultProps: {
        children: "children",
        label: "name",
        id: "id",
      },
      defaultImg:
        'this.src="' + require("../../assets/images/navbar-icon.png") + '"',
      msgCount: 0,
    };
  },
};
</script>

<style lang="scss" scoped>
.el-button--text {
  color: #5d5d5d;
}
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  // background: #fff;
  background-color: #2046ee;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    // height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    height: 50px;
    margin-left: 20px;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;

    height: 50px;
    margin-left: 20px;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      // color: #5a5e66;
      color: #fff;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .avatar-container {
      margin-right: 30px;
      // display: flex;
      // align-items: center;

      .avatar-wrapper {
        // margin-top: 5px;
        height: 100%;
        display: flex;
        align-items: center;
        position: relative;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }

    .customer-service {
      vertical-align: 16px;
      cursor: pointer;
    }
  }
}
</style>
