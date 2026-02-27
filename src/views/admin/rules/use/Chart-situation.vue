<template>
  <div>
    <!-- 1. Bar Chart - เหตุการณ์ตามช่วงเวลา -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card p-3 rounded-0">
          <h6 class="text-center">
            จำนวนเหตุการณ์ตามช่วงเวลา (เหมาะสำหรับรายการจังหวัด/อำเภอที่เจาะจง)
          </h6>
          <canvas ref="eventBarChart"></canvas>
        </div>
      </div>
    </div>

    <!-- 2. Bar Chart - จังหวัด/อำเภอที่มีเหตุการณ์มากที่สุด -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card p-3 rounded-0">
          <h6 class="text-center">จัดอันดับจังหวัด/อำเภอที่มีเหตุการณ์มากที่สุด</h6>
          <canvas ref="locationBarChart"></canvas>
        </div>
      </div>
    </div>

    <!-- 3. Pie Chart - เปอร์เซ็นต์ขั้นตอนสำเร็จ/ไม่สำเร็จ -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card p-3 rounded-0">
          <h6 class="text-center">เปอร์เซ็นต์สถานะการจัดการเหตุการณ์</h6>
          <canvas ref="stepPieChart"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  PieController,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  PieController,
  ArcElement,
  Tooltip,
  Legend
);

export default {
  name: "ChartSituation",
  props: {
    chartData: { type: Array, required: true },
    selectedType: { type: String, required: true },
  },
  data() {
    return {
      eventBarChartInstance: null,
      locationBarChartInstance: null,
      stepPieChartInstance: null,
    };
  },
  computed: {
    eventTimeGroups() {
      const result = {};
      if (!this.chartData) return result;
      this.chartData.forEach((item) => {
        const d = dayjs(item.trigger_time);
        let label = "";
        if (this.selectedType === "daily") label = d.format("YYYY-MM-DD");
        else if (this.selectedType === "weekly") label = `${d.year()}-W${d.isoWeek()}`;
        else if (this.selectedType === "monthly") label = d.format("MMMM YYYY");
        else if (this.selectedType === "yearly") label = d.format("YYYY");

        result[label] = (result[label] || 0) + 1;
      });
      return result;
    },
    locationGroups() {
      const result = {};
      if (!this.chartData) return result;
      this.chartData.forEach((item) => {
        const key = `${item.province_name || "-"} / ${item.district_name || "-"}`;
        result[key] = (result[key] || 0) + 1;
      });
      return result;
    },
    stepStatusCounts() {
      const counts = {
        new: 0,
        "in progress": 0,
        success: 0,
        unknown: 0,
      };

      if (!this.chartData) return counts;

      this.chartData.forEach((item) => {
        const state = (item.state || "").toLowerCase();
        if (["new", "in progress", "success"].includes(state)) {
          counts[state]++;
        } else {
          counts.unknown++;
        }
      });

      return counts;
    },
  },
  methods: {
    renderCharts() {
      // 1. เหตุการณ์ตามช่วงเวลา
      if (this.eventBarChartInstance) this.eventBarChartInstance.destroy();
      const ctx1 = this.$refs.eventBarChart.getContext("2d");
      this.eventBarChartInstance = new Chart(ctx1, {
        type: "bar",
        data: {
          labels: Object.keys(this.eventTimeGroups),
          datasets: [
            {
              label: "จำนวนเหตุการณ์",
              data: Object.values(this.eventTimeGroups),
              backgroundColor: "#3498db",
            },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true },
            x: { ticks: { autoSkip: false } },
          },
        },
      });

      // 2. จังหวัด/อำเภอที่มีเหตุการณ์มาก
      if (this.locationBarChartInstance) this.locationBarChartInstance.destroy();
      const ctx2 = this.$refs.locationBarChart.getContext("2d");
      this.locationBarChartInstance = new Chart(ctx2, {
        type: "bar",
        data: {
          labels: Object.keys(this.locationGroups),
          datasets: [
            {
              label: "จำนวนเหตุการณ์",
              data: Object.values(this.locationGroups),
              backgroundColor: "#2ecc71",
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { beginAtZero: true },
          },
        },
      });

      // 3. % ขั้นตอนสำเร็จ / ไม่สำเร็จ
      if (this.stepPieChartInstance) this.stepPieChartInstance.destroy();
      const ctx3 = this.$refs.stepPieChart.getContext("2d");
      this.stepPieChartInstance = new Chart(ctx3, {
        type: "pie",
        data: {
          labels: ["รอดำเนินการ", "กำลังปฏิบัติงาน", "แล้วเสร็จ", "ไม่ทราบสถานะ"],
          datasets: [
            {
              data: [
                this.stepStatusCounts.new,
                this.stepStatusCounts["in progress"],
                this.stepStatusCounts.success,
                this.stepStatusCounts.unknown,
              ],
              backgroundColor: ["#f39c12", "#3498db", "#2ecc71", "#95a5a6"],
            },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { position: "bottom" } },
        },
      });
    },
  },
  mounted() {
    this.renderCharts();
  },
  watch: {
    chartData: {
      handler() {
        this.$nextTick(this.renderCharts);
      },
      deep: true,
    },
    selectedType() {
      this.$nextTick(this.renderCharts);
    },
  },
  beforeUnmount() {
    if (this.eventBarChartInstance) this.eventBarChartInstance.destroy();
    if (this.locationBarChartInstance) this.locationBarChartInstance.destroy();
    if (this.stepPieChartInstance) this.stepPieChartInstance.destroy();
  },
};
</script>

<style scoped>
canvas {
  width: 100%;
  max-height: 500px;
}
</style>
