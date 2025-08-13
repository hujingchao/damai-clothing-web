<template>
  <div class="app-container">
    <mainForm ref="mainForm" :id="id" :dialogStatus="dialogStatus" :isTemp="isTemp"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "wagesEdit",
  components: {
    mainForm,
  },
  data() {
    return {
      id: null,
      dialogStatus: null,
      isTemp: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.id = null;
      this.dialogStatus = null;
      this.isTemp = null;

      if (!!this.$route && !!this.$route.query) {
        if (!!this.$route.query.id && this.$route.query.id != "") {
          this.id = this.$route.query.id;
        }

        if (
          !!this.$route.query.dialogStatus &&
          this.$route.query.dialogStatus != ""
        ) {
          this.dialogStatus = this.$route.query.dialogStatus;
        }

        if (
          this.$route.query.isTemp != undefined &&
          this.$route.query.isTemp != null
        ) {
          this.isTemp = this.$route.query.isTemp;
        }
      }
    },
  },
};
</script>

<style scoped>
</style>