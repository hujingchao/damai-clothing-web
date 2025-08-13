<template>
  <div class="app-container">
    <mainForm ref="mainForm" :mtrlDetailId="mtrlDetailId" :dialogStatus="dialogStatus" :isApprove="isApprove"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "finMaterialDetail",
  components: {
    mainForm,
  },
  data() {
    return {
      mtrlDetailId: null,
      dialogStatus: null,
      isApprove: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.mtrlDetailId = null;
      this.dialogStatus = null;
      this.isApprove = null;

      if (!!this.$route && !!this.$route.query) {
        if (!!this.$route.query.mtrlDetailId && this.$route.query.mtrlDetailId != "") {
          this.mtrlDetailId = this.$route.query.mtrlDetailId;
        }

        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }

        if (
          !!this.$route.query.isApprove &&
          this.$route.query.isApprove != ""
        ) {
          this.isApprove = this.$route.query.isApprove;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>
