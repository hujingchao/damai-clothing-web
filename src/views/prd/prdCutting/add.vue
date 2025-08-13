<template>
  <div class="app-container">
    <mainForm ref="mainForm" :dialogStatus="dialogStatus" :srcId="srcId" :tags="tags"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "prdCuttingAdd",
  components: {
    mainForm,
  },
  data() {
    return {
      dialogStatus: null,
      srcId: null,
      tags:null
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.dialogStatus = null;
      this.srcId = null;

      if (!!this.$route && !!this.$route.query) {
        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }

        if (!!this.$route.query.srcId && this.$route.query.srcId != "") {
          this.srcId = this.$route.query.srcId;
        }

        if (!!this.$route.query.tags && this.$route.query.tags != "") {
          this.tags = this.$route.query.tags;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>