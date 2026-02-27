<template>
  <div style="background-color: #222222">
    <div class="card" style="height: 93.9vh; background-color: #434343">
      <component :is="currentComponent" v-if="currentComponent" :data="reportData" />
    </div>
  </div>
</template>

<script>
import reportSetup from "./use/report/crud-data-record.js";
import SituationReport from "@/views/admin/rules/use/Situation-mgntReport.vue";

export default {
  name: "DataRecord",
  components: {
    SituationReport,
  },
  ...reportSetup,
  computed: {
    ...reportSetup.computed, // สำคัญมาก หากคุณไม่ได้ merge ด้วย spread
    currentComponent() {
      const map = {
        situation: "SituationReport",
      };
      return map[this.selectedReport] || null;
    },
  },
  methods: {
    selectReport(key) {
      this.selectedReport = key;
    },
  },
};
</script>

<style scoped>
.accordion-button.collapsed {
  background-color: #222222;
  color: white;
}

.menu-btn {
  border: none;
  background-color: #222222;
  color: white;
  padding: 10px;
  text-align: left;
  width: 100%;
}

.menu-btn:hover {
  background-color: gray;
  color: black;
  cursor: pointer;
}

.menu-btn.active {
  background-color: white;
  color: black;
}
</style>
