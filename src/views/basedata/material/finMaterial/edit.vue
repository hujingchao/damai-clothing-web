<template>
  <div class="app-container">
    <mainForm ref="mainForm" :mtrlDetailId="mtrlDetailId" :dialogStatus="dialogStatus"></mainForm>
  </div>
</template>

<script>
import mainForm from "./mainForm.vue";

export default {
  name: "finMaterialEdit",
  components: {
    mainForm,
  },
  data() {
    return {
      mtrlDetailId: null,
      dialogStatus: null,
    };
  },
  created() {
    this.initForm();
  },
  methods: {
    initForm() {
      this.mtrlDetailId = null;
      this.dialogStatus = null;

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
      }
    },
  },
};
</script>

<style scoped>
</style>