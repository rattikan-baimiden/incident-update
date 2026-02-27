<template>
  <div style="font-family: 'Sarabun', sans-serif; font-size: 16px">
    <!-- ส่วนหัว -->
    <div
      class="card rounded-0"
      style="height: 6vh; padding: 20px; margin-bottom: 5px; background-color: #434343"
    >
      <div
        class="d-flex justify-content-between align-items-center mb-3"
        style="margin-top: -8px"
      >
        <h5 class="mb-0" style="color: white">รายงานการแก้ไขสถานการณ์</h5>
        <div class="d-flex align-items-center gap-2">
          <!-- Dropdown เลือกโหมด -->
          <div class="dropdown">
            <button
              class="btn btn-secondary dropdown-toggle btn-sm"
              type="button"
              data-bs-toggle="dropdown"
              :disabled="isLoading || !hasData"
            >
              {{ selectedViewLabel }}
            </button>
            <ul class="dropdown-menu dropdown-menu-end" style="z-index: 9999">
              <li>
                <a
                  class="dropdown-item"
                  href="#"
                  @click.prevent="selectType('รายการข้อมูล')"
                  :class="{ 'disabled-item': isLoading || !hasData }"
                  >📑 รายการข้อมูล</a
                >
              </li>
              <li>
                <a 
                  class="dropdown-item" 
                  href="#" 
                  @click.prevent="selectType('แผนภูมิ')"
                  :class="{ 'disabled-item': isLoading || !hasData }"
                  >📊 แผนภูมิ</a
                >
              </li>
            </ul>
          </div>

          <!-- ✅ แสดงเฉพาะเมื่อ viewMode เป็น 'table' -->
          <template v-if="viewMode === 'table'">
            <button 
              class="btn btn-secondary btn-sm" 
              @click="exportToExcel"
              :disabled="isLoading || !hasData"
            >
              📥 ส่งออก Excel
            </button>
            <button 
              class="btn btn-secondary btn-sm" 
              @click="exportToPDF"
              :disabled="isLoading || !hasData"
            >
              📄 ส่งออก PDF
            </button>
            <button 
              class="btn btn-secondary btn-sm" 
              @click="printPDF"
              :disabled="isLoading || !hasData"
            >
              🖨️ พิมพ์
            </button>
          </template>
        </div>
      </div>
    </div>

    <div
      v-if="viewMode === 'chart'"
      class="card rounded-0 d-flex flex-column overflow-auto"
      style="height: 83vh; padding: 20px; background-color: #434343; margin-top: -6px"
    >
      <div class="mb-4">
        <select
          v-model="selectedType"
          class="form-select form-select-sm mb-3"
          style="width: 200px"
        >
          <option value="daily">รายวัน</option>
          <option value="weekly">รายสัปดาห์</option>
          <option value="monthly">รายเดือน</option>
          <!-- <option value="yearly">รายปี</option> -->
        </select>
        <ChartSituation
          ref="chartRef"
          :chartData="filteredByStatType"
          :selectedType="selectedType"
          :showLabels="false"
        />
      </div>
    </div>

    <div
      v-if="viewMode === 'table'"
      class="card rounded-0"
      style="height: 6vh; padding: 20px; margin-bottom: 5px; background-color: #434343"
    >
      <div
        class="d-flex justify-content-between align-items-center mb-3"
        style="margin-top: -10px"
      >
        <div class="d-flex align-items-center gap-2">
          <input
            type="text"
            v-model="searchQuery"
            class="form-control form-control-sm"
            placeholder="🔍 ค้นหาเหตุการณ์/สถานที่"
            style="width: 250px"
          />

          <select v-model="selectedProvinceId" class="form-select form-select-sm">
            <option disabled value="">จังหวัด</option>
            <option value="">ทั้งหมด</option>
            <option v-for="p in filteredProvinces" :key="p._id" :value="p._id">
              {{ p.name_th }}
            </option>
          </select>

          <select v-model="selectedDistrictId" class="form-select form-select-sm">
            <option disabled value="">อำเภอ</option>
            <option value="">ทั้งหมด</option>
            <option v-for="d in filteredDistricts" :key="d._id" :value="d._id">
              {{ d.name_th }}
            </option>
          </select>

          <select v-model="selectedRuleId" class="form-select form-select-sm">
            <option disabled value="">รายการเฝ้าระวัง</option>
            <option value="">ทั้งหมด</option>
            <option v-for="r in filteredRules" :key="r.id" :value="String(r.id)">
              {{ r.name }}
            </option>
          </select>

          <select v-model="selectedState" class="form-select form-select-sm">
            <option disabled value="">สถานะ</option>
            <option value="">ทั้งหมด</option>
            <option v-for="s in states" :key="s._id" :value="s.state_name">
              {{ stateLabelMap[s.state_name.toLowerCase()] || s.state_name }}
            </option>
          </select>
          <!-- 
          <select v-model="selectedUserId" class="form-select form-select-sm">
            <option disabled value="">ผู้ใช้งาน</option>
            <option value="">ทั้งหมด</option>
            <option v-for="u in users" :key="u.user_id" :value="u.user_id">
              {{ u.user_name }}
            </option>
          </select>

          <select v-model="selectedUserId" class="form-select form-select-sm">
            <option disabled value="">เลือกผู้ใช้</option>
            <option v-for="u in users" :key="u.id" :value="u.id">
              {{ u.name || u.id }}
            </option>
          </select> -->
          <input
            type="datetime-local"
            v-model="startDateLocal"
            class="form-control form-control-sm"
          />
          <input
            type="datetime-local"
            v-model="endDateLocal"
            class="form-control form-control-sm"
          />
          <!-- <select v-model="selectedType" class="form-select form-select-sm">
            <option value="daily">รายวัน</option>
            <option value="weekly">รายสัปดาห์</option>
            <option value="monthly">รายเดือน</option>
            <option value="yearly">รายปี</option>
          </select> -->
          <button class="btn btn-secondary btn-sm" @click="loadFilteredData">🔍</button>
          <button
            v-if="isLoading"
            class="btn btn-secondary btn-sm"
            @click="cancelLoading"
            style="min-width: 180px; white-space: nowrap;"
          >
            ยกเลิกการค้นหา
          </button>
          <!-- <button class="btn btn-sm" style="font-size: 20px" @click="resetFilters">
            🔄
          </button> -->
        </div>
      </div>
    </div>

    <!-- ตาราง -->
    <div
      v-if="viewMode === 'table'"
      class="card rounded-0 d-flex flex-column"
      style="height: 80vh; padding: 20px; background-color: #434343; margin-top: -6px; border-bottom: none; overflow: hidden;"
    >
      <div class="d-flex flex-column" style="height: 100%;">
        <div class="report-scroll-container" style="flex: 1; overflow-y: auto; overflow-x: auto; min-height: 0; margin: -20px -20px 0 -20px; padding: 20px 20px 10px 20px;">
          <div class="mb-4 p-3 border-secondary rounded-0">
            <div v-if="isLoading" class="text-center text-white mt-4">
              <div class="spinner-border" style="margin-top: 18%" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>

            <!-- Table -->
            <div v-else-if="paginatedData.length > 0">
              <table
              ref="tableRef"
              class="table table-bordered table-dark text-white small-table"
            >
              <thead class="table-dark sticky-top">
                <tr>
                  <th rowspan="2" class="text-center">
                    ลำดับ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    รหัสเหตุการณ์
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    เหตุการณ์
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    รูปภาพ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    ช่วงเวลา
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <!-- <th rowspan="2">
                    เวลา
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th> -->
                  <th rowspan="2">
                    สถานที่
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    อำเภอ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    จังหวัด
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th rowspan="2">
                    สถานะ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <!-- <th rowspan="2">
                    ผู้ใช้งาน
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th> -->

                  <th colspan="8" class="text-center">
                    ขั้นตอนการดำเนินการ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                </tr>
                <tr>
                  <th>
                    ลำดับ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th>
                    ลำดับขั้นตอนการทำงาน
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th>
                    ดำเนินการ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <!-- <th>
                    แจ้งเตือน
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th> -->
                  <!-- <th>
                    รูปภาพ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th> -->
                  <th>
                    สถานะ
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th>
                    เวลาเริ่ม
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                  <th>
                    เวลาสิ้นสุด
                    <div class="resizer" @mousedown="initResize($event)"></div>
                  </th>
                </tr>
              </thead>

              <tbody>
                <template v-for="(item, index) in paginatedData" :key="`item-${index}`">
                  <template
                    v-if="Array.isArray(item.procedure) && item.procedure.length > 0"
                  >
                    <tr
                      v-for="(step, stepIndex) in item.procedure"
                      :key="`step-${index}-${stepIndex}`"
                    >
                      <td
                        v-if="stepIndex === 0"
                        :rowspan="item.procedure.length"
                        class="text-center"
                      >
                        {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.incident_id }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.incident }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        <template v-if="item.image_path">
                          <img
                            :src="item.image_path"
                            alt="image"
                            style="max-width: 120px; max-height: 80px; margin-top: 4px"
                          />
                        </template>
                        <template v-else>-</template>
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{
                          formatDateThaiWithTime(
                            `${item.trigger_date}T${item.trigger_time_only}`
                          )
                        }}
                      </td>
                      <!-- <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.trigger_time_only }}
                      </td> -->
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.title }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.district_name }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.province_name }}
                      </td>
                      <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{
                          stateLabelMap[item.state?.toLowerCase()] || item.state || "-"
                        }}
                      </td>
                      <!-- <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{
                          users.find((u) => String(u.user_id) === String(item.user_id))
                            ?.user_name || "-"
                        }}
                      </td> -->

                      <!-- Step Info -->
                      <td>{{ stepIndex + 1 }}</td>
                      <td>{{ step.step_name }}</td>
                      <td>
                        <template
                          v-if="Array.isArray(step.answers) && step.answers.length > 0"
                        >
                          <div
                            v-for="(ans, ansIndex) in step.answers"
                            :key="`detail-${ansIndex}`"
                            class="mb-1"
                          >
                            <div>{{ ans.detail?.trim() || "-" }}</div>
                            <div v-if="ans.yesNo && ans.yesNo.trim()">
                              ( ตอบทางเลือก
                              {{
                                ans.yesNo.trim() === "yes"
                                  ? "ใช่"
                                  : ans.yesNo.trim() === "no"
                                  ? "ไม่ใช่"
                                  : ans.yesNo.trim()
                              }}
                              )
                            </div>
                          </div>
                        </template>
                        <template v-else>-</template>
                      </td>

                      <!-- <td v-if="stepIndex === 0" :rowspan="item.procedure.length">
                        {{ item.group }}
                      </td> -->
                      <!-- <td>
                        <template v-if="item.image_path">
                          <img
                            :src="item.image_path"
                            alt="image"
                            style="max-width: 120px; max-height: 80px; margin-top: 4px"
                          />
                        </template>
                        <template v-else>-</template>
                      </td> -->

                      <td>
                        <!-- <span
                          :class="{
                            'text-success': step.status,
                            'text-warning': !step.status,
                          }"
                        > -->
                        {{ step.status ? "แล้วเสร็จ" : "รอดำเนินการ" }}
                        <!-- </span> -->
                      </td>
                      <td>
                        <span v-if="step.status !== false">
                          {{ step.start_time_formatted || "-" }}
                        </span>
                      </td>
                      <td>
                        <span v-if="step.status !== false">
                          {{ step.end_time_formatted || "-" }}
                        </span>
                      </td>
                    </tr>
                  </template>

                  <!-- ไม่มี procedure -->
                  <template v-else>
                    <tr>
                      <td class="text-center">
                        {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                      </td>
                      <td>{{ item.incident_id }}</td>
                      <td>{{ item.incident }}</td>
                      <td>
                        <template v-if="item.image_path">
                          <img
                            :src="item.image_path"
                            alt="image"
                            style="max-width: 120px; max-height: 80px; margin-top: 4px"
                          />
                        </template>
                        <template v-else>-</template>
                      </td>
                      <td>
                        {{
                          formatDateThaiWithTime(
                            `${item.trigger_date}T${item.trigger_time_only}`
                          )
                        }}
                      </td>
                      <!-- <td>{{ item.trigger_time_only }}</td> -->
                      <td>{{ item.title }}</td>
                      <td>{{ item.district_name }}</td>
                      <td>{{ item.province_name }}</td>
                      <td>
                        {{
                          stateLabelMap[item.state?.toLowerCase()] || item.state || "-"
                        }}
                      </td>
                      <!-- <td>
                        {{
                          users.find((u) => String(u.user_id) === String(item.user_id))
                            ?.user_name || "-"
                        }}
                      </td> -->

                      <td colspan="8" class="text-center text-warning">
                        ⚠️ ยังไม่เริ่มดำเนินงาน
                      </td>
                    </tr>
                  </template>
                </template>
              </tbody>
              </table>
            </div>
            <div
              v-else
              class="d-flex justify-content-center align-items-center"
              style="height: 60vh"
            >
              <div class="text-center text-white fs-5">ไม่พบข้อมูลที่ค้นหา</div>
            </div>
          </div>
        </div>
        <nav v-if="!isLoading && paginatedData.length > 0" aria-label="Page navigation" class="d-flex justify-content-end" style="flex-shrink: 0; padding: 10px 20px; margin: 0 -20px -20px -20px;">
          <ul class="pagination custom-pagination mb-0">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <a
                class="page-link"
                href="#"
                @click.prevent="changePage(currentPage - 1)"
              >
                &laquo;
              </a>
            </li>

            <li
              v-for="page in paginationPages"
              :key="page"
              class="page-item"
              :class="{ active: page === currentPage, disabled: page === '...' }"
            >
              <a
                v-if="page !== '...'"
                class="page-link"
                href="#"
                @click.prevent="changePage(page)"
              >
                {{ page }}
              </a>
              <span v-else class="page-link">...</span>
            </li>

            <li class="page-item" :class="{ disabled: currentPage === totalPages }">
              <a
                class="page-link"
                href="#"
                @click.prevent="changePage(currentPage + 1)"
              >
                &raquo;
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import ChartSituation from "./Chart-situation.vue";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
dayjs.extend(isoWeek);
import { CONSTANTS } from "@/constants";
import fetchFilteredSituationReport from "@/views/admin/rules/use/report/crud-situation-mgnt";
import "dayjs/locale/th"; // เพิ่มบรรทัดนี้
dayjs.locale("th"); // ตั้ง locale หลัง import

export default {
  components: {
    ChartSituation,
  },
  data() {
    return {
      chartData: [],
      reportData: [],
      searchQuery: "",
      currentPage: 1,
      itemsPerPage: 10,
      selectedTimeLabel: "รายวัน",
      selectedViewLabel: "📑 รายการข้อมูล",
      selectedType: "daily",
      viewMode: "table",
      isLoading: false,
      abortController: null, // สำหรับยกเลิกการโหลด

      provinces: [],
      districts: [],
      rules: [],
      allRulesFromFolders: [], // เก็บ rules ทั้งหมดจาก folder_provinces
      folderProvincesData: [], // เก็บข้อมูล folder_provinces ทั้งหมด
      // users: [],
      allowedDistrictIds: [],

      selectedProvinceId: "",
      selectedDistrictId: "",
      selectedRuleId: "",
      selectedState: "",
      // selectedUserId: "",
      confirmedSearchQuery: "",

      startDateLocal: dayjs().subtract(7, "day").format("YYYY-MM-DDTHH:mm:ss"),
      endDateLocal: dayjs().format("YYYY-MM-DDTHH:mm:ss"),

      states: [],
      stateLabelMap: {
        new: "รอดำเนินการ",
        "in progress": "กำลังปฏิบัติงาน",
        success: "แล้วเสร็จ",
      },
    };
  },

  watch: {
    selectedProvinceId() {
      this.selectedDistrictId = "";
      this.selectedRuleId = ""; // รีเซ็ตรายการเฝ้าระวังเมื่อเปลี่ยนจังหวัด
    },
    selectedDistrictId() {
      this.selectedRuleId = ""; // รีเซ็ตรายการเฝ้าระวังเมื่อเปลี่ยนอำเภอ
    },
  },

  computed: {
    filteredProvinces() {
      // ถ้าไม่มี allowedDistrictIds แสดงทุกจังหวัด
      if (!this.allowedDistrictIds || this.allowedDistrictIds.length === 0) {
        return this.provinces;
      }

      // กรองจังหวัดที่มีอำเภอที่ผู้ใช้มีสิทธิ์เข้าถึง
      return this.provinces.filter((province) => {
        // กรองอำเภอที่มีสิทธิ์เข้าถึงในจังหวัดนี้
        const allowedDistrictsInProvince = this.districts.filter(
          (district) =>
            district.province_id?._id === province._id &&
            this.allowedDistrictIds.includes(String(district._id))
        );
        return allowedDistrictsInProvince.length > 0;
      });
    },
    // filteredDistricts() {
    //   return this.districts.filter((d) => d.province_id?._id === this.selectedProvinceId);
    // },
    filteredDistricts() {
      // กรองอำเภอตามจังหวัดที่เลือก
      let districtsByProvince = [];
      
      if (!this.selectedProvinceId) {
        // ยังไม่ได้เลือกจังหวัด → แสดงอำเภอที่มีสิทธิ์เข้าถึงทั้งหมด
        districtsByProvince = this.districts;
      } else {
        // กรองตามจังหวัดที่เลือก
        districtsByProvince = this.districts.filter(
          (d) => d.province_id?._id === this.selectedProvinceId
        );
      }

      // กรองตามสิทธิ์ผู้ใช้
      if (!this.allowedDistrictIds || this.allowedDistrictIds.length === 0) {
        return districtsByProvince;
      }

      return districtsByProvince.filter((d) =>
        this.allowedDistrictIds.includes(String(d._id))
      );
    },
    filteredRules() {
      // ถ้ายังไม่ได้เลือกอำเภอ ให้แสดง rules ทั้งหมดที่มีสิทธิ์
      if (!this.selectedDistrictId) {
        return this.allRulesFromFolders;
      }

      // กรอง rules ตามอำเภอที่เลือก
      const filteredRulesList = [];
      const rulesMap = new Map();

      this.folderProvincesData.forEach((province) => {
        if (!province.folder_districts) return;

        province.folder_districts.forEach((district) => {
          // ตรวจสอบว่าอำเภอนี้ตรงกับที่เลือก
          const districtId = district.district_id || district._id;
          if (String(districtId) === String(this.selectedDistrictId)) {
            // รวบรวม rules จากอำเภอนี้
            if (district.rules && Array.isArray(district.rules)) {
              district.rules.forEach((rule) => {
                const ruleId = String(rule.id || rule._id);
                if (!rulesMap.has(ruleId)) {
                  rulesMap.set(ruleId, rule);
                  filteredRulesList.push(rule);
                }
              });
            }
          }
        });
      });

      return filteredRulesList;
    },
    paginatedData() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      return this.filteredData.slice(start, start + this.itemsPerPage);
    },

    totalPages() {
      return Math.ceil(this.filteredData.length / this.itemsPerPage);
    },

    paginationPages() {
      const pages = [];
      const total = this.totalPages;
      const current = this.currentPage;

      if (total <= 7) {
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        if (current > 4) pages.push("...");

        const start = Math.max(2, current - 1);
        const end = Math.min(total - 1, current + 1);

        for (let i = start; i <= end; i++) {
          pages.push(i);
        }

        if (current < total - 3) pages.push("...");
        pages.push(total);
      }

      return pages;
    },
    filteredByStatType() {
      return this.reportData || [];
    },

    filteredData() {
      const query = this.confirmedSearchQuery.toLowerCase();
      return this.reportData.filter((item) =>
        item.incident?.toLowerCase().includes(query) ||
        item.title?.toLowerCase().includes(query)
      );
    },
    hasData() {
      // ตรวจสอบว่ามีข้อมูลใน reportData และไม่ใช่สถานะ loading
      return this.reportData && this.reportData.length > 0 && !this.isLoading;
    },
  },

  methods: {
    formatDateThai(date) {
      if (!date) return "-";
      const d = dayjs(date).locale("th");
      const buddhistYear = d.year() + 543;
      const day = String(d.date()).padStart(2, "0");
      const month = String(d.month() + 1).padStart(2, "0"); // เดือนเริ่มจาก 0
      return `${day}/${month}/${buddhistYear}`;
    },
    formatDateThaiWithTime(date) {
      if (!date) return "-";
      const d = dayjs(date).locale("th");
      const buddhistYear = d.year() + 543;
      const day = String(d.date()).padStart(2, "0");
      const month = String(d.month() + 1).padStart(2, "0");
      const time = d.format("HH:mm:ss");
      return `${day}/${month}/${buddhistYear} ${time}`;
    },
    resetFilters() {
      this.selectedProvinceId = "";
      this.selectedDistrictId = "";
      this.selectedRuleId = "";
      this.selectedState = "";
      // this.selectedUserId = "";
      this.selectedSort = "";
      this.searchQuery = "";
      this.confirmedSearchQuery = "";
      this.confirmedSort = "";
      this.startDateLocal = dayjs().subtract(7, "day").format("YYYY-MM-DDTHH:mm:ss");
      this.endDateLocal = dayjs().format("YYYY-MM-DDTHH:mm:ss");
      this.selectedType = "daily";
      this.loadFilteredData(); // โหลดข้อมูลใหม่ทันทีหลังล้าง
    },
    getCurrentColumnWidths() {
      const ths = this.$refs.tableRef?.querySelectorAll("thead tr:last-child th");
      const widths = [];
      if (!ths) return [];

      ths.forEach((th) => {
        const widthPx = th.getBoundingClientRect().width;
        const widthMm = widthPx * 0.2645; // แปลง px → mm
        widths.push(widthMm);
      });

      return widths;
    },
    initResize(e) {
      const th = e.target.parentElement;
      const startX = e.pageX;
      const startWidth = th.offsetWidth;

      const onMouseMove = (event) => {
        const newWidth = startWidth + (event.pageX - startX);
        th.style.width = newWidth + "px";
      };

      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    async fetchStates() {
      try {
        const res = await axios.get(`${CONSTANTS.url_test}/state`);
        this.states = res.data || [];
      } catch (err) {
        console.error("โหลดสถานะล้มเหลว:", err);
      }
    },

    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
      }
    },
    selectType(type) {
      this.viewMode = type === "แผนภูมิ" ? "chart" : "table";
      this.selectedViewLabel = type === "แผนภูมิ" ? "📊 แผนภูมิ" : "📑 รายการข้อมูล";

      if (this.viewMode === "chart") {
        this.chartData = this.reportData;
      }
    },

    formatTime(datetime) {
      if (!datetime || typeof datetime !== "string") return "-";
      const d = dayjs(datetime);
      if (!d.isValid()) return "-";

      switch (this.selectedType) {
        case "weekly":
          return `สัปดาห์ที่ ${d.isoWeek()} ปี ${d.year()}`;
        case "monthly":
          return d.format("MMMM YYYY");
        case "yearly":
          return d.format("YYYY");
        default:
          return d.format("YYYY-MM-DD HH.mm.ss");
      }
    },

    helmetLabel(value) {
      switch (value) {
        case "yes":
          return "สวมหมวก";
        case "no":
          return "ไม่สวมหมวก";
        case "non-bike":
          return "ไม่ใช่รถจักรยานยนต์";
        case "unidentified":
          return "ไม่กำหนด";
        default:
          return "-";
      }
    },

    getGroupTimeKey(datetime) {
      const d = dayjs(datetime);
      switch (this.selectedType) {
        case "weekly":
          return `${d.year()}-W${d.isoWeek()}`;
        case "monthly":
          return d.format("YYYY-MM");
        case "yearly":
          return d.format("YYYY");
        default:
          return d.format("YYYY-MM-DD");
      }
    },

    groupIncidentsByTime(data) {
      const grouped = {};

      data.forEach((item) => {
        const dateKey = this.getGroupTimeKey(item.trigger_time);
        const key = JSON.stringify({
          incident_name: item.incident_name,
          location: item.location,
          camera_name: item.camera_name,
          district_name: item.district_name,
          province_name: item.province_name,
          image_path: item.image_path,
          time_group: dateKey,
        });

        if (!grouped[key]) {
          grouped[key] = {
            ...item,
            trigger_time_grouped: dateKey, // ใช้ฟิลด์ใหม่
            count: 1,
          };
        } else {
          grouped[key].count += 1;
        }
      });

      return Object.values(grouped);
    },

    async fetchFilterOptions() {
      const [provinceRes, districtRes] = await Promise.all([
        axios.get(`${CONSTANTS.url_test}/province`),
        axios.get(`${CONSTANTS.url_test}/districts`),
        // axios.get(`${CONSTANTS.url_test}/get_list_user`),
      ]);
      this.provinces = provinceRes.data;
      this.districts = districtRes.data;
      
      // ดึงรายการเฝ้าระวังจาก folder_provinces โดยกรองตามสิทธิ์ผู้ใช้
      await this.fetchRulesFromFolderProvinces();
      // this.users = userRes.data;
    },
    
    async fetchRulesFromFolderProvinces() {
      try {
        const folderRes = await axios.get(`${CONSTANTS.url_test}/folder_provinces`);
        const folderData = folderRes.data || [];
        
        // เก็บข้อมูล folder_provinces ทั้งหมดไว้เสมอ
        this.folderProvincesData = folderData;
        
        // ถ้าไม่มีสิทธิ์หรือยังไม่ได้โหลดสิทธิ์ ให้แสดงทั้งหมด
        if (!this.allowedDistrictIds || this.allowedDistrictIds.length === 0) {
          // รวบรวม rules จากทุกจังหวัดและอำเภอ
          const allRules = [];
          const rulesMap = new Map();
          folderData.forEach((province) => {
            if (province.folder_districts) {
              province.folder_districts.forEach((district) => {
                if (district.rules && Array.isArray(district.rules)) {
                  district.rules.forEach((rule) => {
                    const ruleId = String(rule.id || rule._id);
                    // ใช้ Map เพื่อป้องกัน rule ซ้ำ
                    if (!rulesMap.has(ruleId)) {
                      rulesMap.set(ruleId, rule);
                      allRules.push(rule);
                    }
                  });
                }
              });
            }
          });
          // เก็บ rules ทั้งหมดไว้
          this.allRulesFromFolders = allRules;
          this.rules = allRules;
          console.log("✅ รายการเฝ้าระวังทั้งหมด (ไม่มีสิทธิ์กรอง):", this.allRulesFromFolders.length, "รายการ");
          return;
        }
        
        // กรองตามสิทธิ์ผู้ใช้
        const allowedRules = [];
        const rulesMap = new Map(); // ใช้ Map เพื่อป้องกัน rule ซ้ำ
        
        folderData.forEach((province) => {
          if (!province.folder_districts) return;
          
          province.folder_districts.forEach((district) => {
            // ตรวจสอบว่าอำเภอนี้ผู้ใช้มีสิทธิ์เข้าถึง
            const districtId = district.district_id || district._id;
            if (this.allowedDistrictIds.includes(String(districtId))) {
              // รวบรวม rules จากอำเภอนี้
              if (district.rules && Array.isArray(district.rules)) {
                district.rules.forEach((rule) => {
                  const ruleId = String(rule.id || rule._id);
                  // ใช้ id เป็น key เพื่อป้องกัน rule ซ้ำ
                  if (!rulesMap.has(ruleId)) {
                    rulesMap.set(ruleId, rule);
                    allowedRules.push(rule);
                  }
                });
              }
            }
          });
        });
        
        // เก็บ rules ทั้งหมดที่มีสิทธิ์ไว้
        this.allRulesFromFolders = allowedRules;
        this.rules = allowedRules; // เก็บไว้สำหรับ backward compatibility
        console.log("✅ รายการเฝ้าระวังที่กรองตามสิทธิ์:", this.allRulesFromFolders.length, "รายการ");
      } catch (err) {
        console.error("❌ โหลดรายการเฝ้าระวังจาก folder_provinces ล้มเหลว:", err);
        // ถ้าเกิด error ให้ fallback ไปใช้ watchlist API เดิม
        try {
          const ruleRes = await axios.get(`${CONSTANTS.url_test}/watchlist`);
          this.rules = ruleRes.data;
        } catch (fallbackErr) {
          console.error("❌ โหลด watchlist ล้มเหลว:", fallbackErr);
          this.rules = [];
        }
      }
    },

    async resizeImageToBase64(url, width = 240, height = 135) {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous"; // ป้องกัน CORS
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          // ส่งออกเป็น JPEG คุณภาพ 0.6 (ลดขนาดลงมาก)
          const base64 = canvas.toDataURL("image/jpeg", 0.6);
          resolve(base64);
        };
        img.onerror = () => resolve(null);
        img.src = url;
      });
    },
    async loadFilteredData() {
      if (this.isLoadingOnce) return;
      
      // ✅ ยกเลิก request เก่าก่อน (ถ้ามี)
      if (this.abortController) {
        this.abortController.abort();
      }
      
      // ✅ สร้าง AbortController ใหม่
      this.abortController = new AbortController();
      const signal = this.abortController.signal;
      
      this.isLoadingOnce = true;
      this.confirmedSearchQuery = this.searchQuery;
      this.currentPage = 1;
      this.isLoading = true;

      const filters = {};
      // if (this.selectedUserId) filters.user_id = this.selectedUserId;
      if (this.selectedProvinceId) filters.province_id = this.selectedProvinceId;
      if (this.selectedDistrictId) filters.districts_id = this.selectedDistrictId;
      if (this.selectedRuleId) filters.rule_id = this.selectedRuleId;
      if (this.selectedState) filters.state = this.selectedState;

      filters.start_time = dayjs(this.startDateLocal).toISOString();
      filters.end_time = dayjs(this.endDateLocal).toISOString();

      try {
        console.log("📦 เรียกใช้ loadFilteredData ด้วย filters:", filters);
        const result = await fetchFilteredSituationReport(filters, signal);
        const rawData = result.data || [];

        const formatted = rawData.map((item) => {
          const procedure =
            item.procedure_steps?.map((step) => ({
              ...step,
              start_time_formatted: step.start_time
                ? this.formatDateThaiWithTime(step.start_time)
                : "-",
              end_time_formatted: step.end_time
                ? this.formatDateThaiWithTime(step.end_time)
                : "-",
              answers: step.answers || [],
            })) || [];
          // const userName =
          //   this.users.find((u) => String(u.user_id) === String(item.user_id))
          //     ?.user_name || "-";

          return {
            ...item,
            incident: item.incident_name,
            title: item.location,
            group: item.group || "-",
            procedure,
            // user_name: userName,
          };
        });

        this.reportData = formatted.sort(
          (a, b) => dayjs(b.trigger_time).valueOf() - dayjs(a.trigger_time).valueOf()
        );
        await Promise.all(
          this.reportData.map(async (item) => {
            if (item.image_path) {
              try {
                item.image_base64 = await this.resizeImageToBase64(
                  item.image_path,
                  240,
                  135
                );
                // console.log("✅ แปลงภาพสำเร็จ:", item.image_base64);
              } catch (err) {
                console.warn("❌ แปลงภาพล้มเหลว:", err);
                item.image_base64 = undefined;
              }
            }
          })
        );
      } catch (e) {
        // ✅ ตรวจสอบว่าเป็น AbortError หรือไม่
        if (e.name === 'AbortError' || signal.aborted) {
          console.log("🚫 การโหลดถูกยกเลิกโดยผู้ใช้");
          this.reportData = [];
          return; // ไม่ต้องแสดง error ถ้ายกเลิกเอง
        }
        console.error("Load error", e);
        this.reportData = [];
      } finally {
        this.isLoading = false;
        setTimeout(() => {
          this.isLoadingOnce = false;
        }, 1500);
      }
    },
    cancelLoading() {
      // ✅ ยกเลิกการโหลด
      if (this.abortController) {
        this.abortController.abort();
        this.abortController = null;
      }
      this.isLoading = false;
      this.isLoadingOnce = false;
      console.log("🚫 ยกเลิกการโหลดรายงาน");
    },
    async exportToExcel() {
      // 1. โหลดภาพ base64 ให้ครบทุกแถว (หากยังไม่ได้โหลด)
      await Promise.all(
        this.filteredData.map(async (item) => {
          if (!item.image_base64 && item.image_path) {
            try {
              item.image_base64 = await this.resizeImageToBase64(item.image_path);
            } catch (err) {
              console.warn("❌ โหลดภาพล้มเหลว:", item.image_path);
              item.image_base64 = undefined;
            }
          }
        })
      );

      // 2. เพิ่มชื่อผู้ใช้งานในแต่ละแถว
      const enrichedData = this.filteredData.map((item) => ({
        ...item,
        // user_name:
        //   this.users.find((u) => String(u.user_id) === String(item.user_id))?.user_name ||
        //   "-",
      }));

      // 3. เตรียมข้อมูล meta สำหรับส่วนหัวรายงาน
      const payload = {
        data: enrichedData,
        meta: {
          printedDate: dayjs().format("YYYY-MM-DD_HH-mm-ss"),
          type: this.selectedType,
          provinceName:
            this.provinces.find((p) => p._id === this.selectedProvinceId)?.name_th ||
            "ทั้งหมด",
          districtName:
            this.districts.find((d) => d._id === this.selectedDistrictId)?.name_th ||
            "ทั้งหมด",
          ruleName:
            this.rules.find((r) => r.id === this.selectedRuleId)?.title || "ทั้งหมด",
          // userName:
          //   this.users.find((u) => u.user_id === this.selectedUserId)?.user_name ||
          //   "ทั้งหมด",
          stateLabel: this.selectedState
            ? this.stateLabelMap[this.selectedState.toLowerCase()] || this.selectedState
            : "ทั้งหมด",
          startDate: this.formatDateThai(this.startDateLocal),
          endDate: this.formatDateThai(this.endDateLocal),
          searchQuery: this.searchQuery?.trim() || "ทั้งหมด",
        },
      };

      // 4. ตรวจสอบขนาด payload
      const sizeInMB = (JSON.stringify(payload).length / 1024 / 1024).toFixed(2);
      console.log("🚨 Payload size (MB):", sizeInMB);

      // 5. เรียก backend เพื่อ export
      fetch("http://10.103.1.100:3003/api/export-excel-situation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((res) => {
          if (!res.ok) throw new Error("การดาวน์โหลดล้มเหลว");
          return res.blob();
        })
        .then((blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Situation-Report_${Date.now()}.xlsx`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        })
        .catch((err) => {
          console.error("❌ Export failed:", err);
          alert("ไม่สามารถ Export Excel ได้ โปรดลองใหม่");
        });
    },
    exportToPDF() {
      const doc = this.generatePDF();
      doc.save("Situation-Report.pdf");
    },
    printPDF() {
      const doc = this.generatePDF(); // ใช้ฟังก์ชันเดียวกับ exportToPDF
      doc.autoPrint();
      const blob = doc.output("blob");
      const blobURL = URL.createObjectURL(blob);
      window.open(blobURL); // เปิดหน้าต่างใหม่เพื่อพิมพ์
    },
    // 🔧 ฟังก์ชัน generatePDF แบบใหม่ รองรับกราฟจาก this.$refs
    generatePDF(chartBase64 = {}) {
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const printedDate = this.formatDateThai(dayjs());

      const provinceName =
        this.provinces.find((p) => p._id === this.selectedProvinceId)?.name_th ||
        "ทั้งหมด";
      const districtName =
        this.districts.find((d) => d._id === this.selectedDistrictId)?.name_th ||
        "ทั้งหมด";

      let ruleName = "ทั้งหมด";
      if (this.selectedRuleId) {
        const matchedRule = this.rules.find((r) => r.id === this.selectedRuleId);
        if (matchedRule) ruleName = matchedRule.title;
      }

      const stateLabel = this.selectedState
        ? this.stateLabelMap[this.selectedState.toLowerCase()] || this.selectedState
        : "ทั้งหมด";
      const searchQuery = this.searchQuery?.trim() || "ทั้งหมด";
      const startDate = this.formatDateThaiWithTime(this.startDateLocal);
      const endDate = this.formatDateThaiWithTime(this.endDateLocal);

      doc.setFont("THSarabunNew", "bold");
      doc.setFontSize(16);
      doc.text("รายงานการแก้ไขสถานการณ์", 15, 20);
      doc.setFont("THSarabunNew", "normal");
      doc.setFontSize(12);
      doc.text(`วันที่พิมพ์: ${printedDate}`, 15, 26);
      doc.text(
        `จังหวัด: ${provinceName} | อำเภอ: ${districtName} | เหตุการณ์: ${searchQuery} | รายการเฝ้าระวัง: ${ruleName} | สถานะ: ${stateLabel} | ช่วงเวลา: ${startDate} ถึง ${endDate}`,
        15,
        32
      );
      const head = [
        [
          { content: "ลำดับ", rowSpan: 2 },
          { content: "เหตุการณ์", rowSpan: 2 },
          { content: "รูปภาพ", rowSpan: 2 },
          { content: "ช่วงเวลา", rowSpan: 2 },
          { content: "สถานที่", rowSpan: 2 },
          { content: "อำเภอ", rowSpan: 2 },
          { content: "จังหวัด", rowSpan: 2 },
          { content: "สถานะ", rowSpan: 2 },
          { content: "ขั้นตอนการดำเนินการ", colSpan: 6, styles: { halign: "center" } },
        ],
        [
          "ลำดับ",
          "ลำดับขั้นตอนการทำงาน",
          "ดำเนินการ",
          "สถานะ",
          "เวลาเริ่ม",
          "เวลาสิ้นสุด",
        ],
      ];

      const rows = [];

      this.filteredData.forEach((item, index) => {
        const stepCount = Array.isArray(item.procedure) ? item.procedure.length : 1;

        if (stepCount > 0) {
          item.procedure.forEach((step, stepIdx) => {
            const detail =
              (step.answers || [])
                .map((a) => {
                  const detailText = a.detail?.trim() || "-";
                  const yesNoText =
                    a.yesNo?.trim() === "yes"
                      ? "ใช่"
                      : a.yesNo?.trim() === "no"
                      ? "ไม่ใช่"
                      : a.yesNo?.trim();

                  return yesNoText
                    ? `${detailText} (ตอบทางเลือก ${yesNoText})`
                    : detailText;
                })
                .join(", ") || "-";

            const row = [
              stepIdx === 0 ? index + 1 : "",
              stepIdx === 0 ? item.incident : "",
              stepIdx === 0 ? item.image_base64 || "-" : "",
              stepIdx === 0
                ? this.formatDateThaiWithTime(
                    `${item.trigger_date}T${item.trigger_time_only}`
                  )
                : "",
              stepIdx === 0 ? item.title || "-" : "",
              stepIdx === 0 ? item.district_name || "-" : "",
              stepIdx === 0 ? item.province_name || "-" : "",
              stepIdx === 0
                ? this.stateLabelMap[item.state?.toLowerCase()] || item.state || "-"
                : "",

              stepIdx + 1,
              step.step_name || "-",
              detail,
              step.status ? "แล้วเสร็จ" : "รอดำเนินการ",
              step.status
                ? step.start_time_formatted ||
                  this.formatDateThaiWithTime(step.start_time) ||
                  "-"
                : "-",
              step.status
                ? step.end_time_formatted ||
                  this.formatDateThaiWithTime(step.end_time) ||
                  "-"
                : "-",
            ];

            rows.push(row);
          });
        } else {
          rows.push([
            index + 1,
            item.incident || "-",
            item.image_base64 || "-",
            item.trigger_date && item.trigger_time_only
              ? this.formatDateThaiWithTime(
                  `${item.trigger_date}T${item.trigger_time_only}`
                )
              : "-",
            item.title || "-",
            item.district_name || "-",
            item.province_name || "-",
            this.stateLabelMap[item.state?.toLowerCase()] || item.state || "-",
            {
              content: "⚠️ ยังไม่เริ่มดำเนินงาน",
              colSpan: 6,
              styles: { halign: "center" },
            },
          ]);
        }
      });

      autoTable(doc, {
        head,
        body: rows,
        startY: 36,
        margin: { top: 15, bottom: 20, left: 10, right: 10 },
        tableWidth: "auto",
        theme: "grid",
        styles: {
          font: "THSarabunNew",
          fontSize: 9,
          cellPadding: 1.5,
          overflow: "linebreak",
          rowPageBreak: "avoid",
          lineColor: [180, 180, 180],
        },
        headStyles: {
          font: "THSarabunNew",
          fontStyle: "bold",
          fillColor: [41, 128, 185],
          textColor: 255,
          fontSize: 9,
          halign: "center",
          valign: "middle",
          lineColor: [180, 180, 180],
          lineWidth: 0.2,
        },
        columnStyles: {
          0: { minCellWidth: 10 },
          1: { minCellWidth: 20 },
          2: { minCellWidth: 20 },
          3: { minCellWidth: 20 },
          4: { minCellWidth: 25 },
          5: { minCellWidth: 15 },
          6: { minCellWidth: 15 },
          7: { minCellWidth: 15 },
          8: { minCellWidth: 10 },
          9: { minCellWidth: 25 },
          10: { minCellWidth: 20 },
          11: { minCellWidth: 20 },
          12: { minCellWidth: 20 },
          13: { minCellWidth: 20 },
        },
        didParseCell(data) {
          if (data.column.index === 2 && data.cell.section === "body") {
            if (
              typeof data.cell.raw === "string" &&
              data.cell.raw.startsWith("data:image")
            ) {
              data.cell.text = "";
            }
          }
        },
        didDrawCell(data) {
          if (
            data.column.index === 2 &&
            data.cell.section === "body" &&
            typeof data.cell.raw === "string" &&
            data.cell.raw.startsWith("data:image")
          ) {
            try {
              const imgWidth = 15;
              const imgHeight = 8;
              const x = data.cell.x + 2;
              const y = data.cell.y + (data.cell.height - imgHeight) / 2;
              doc.addImage(data.cell.raw, "JPEG", x, y, imgWidth, imgHeight);
            } catch (e) {
              console.error("⚠️ addImage error", e);
            }
          }
        },
        didDrawPage() {
          const page = doc.internal.getCurrentPageInfo().pageNumber;
          doc.setFontSize(10);
          doc.text(`${page}`, 285, 200, { align: "right" });
        },
      });

      const charts = [
        {
          base64: chartBase64.eventBarChart,
          title: "แผนภูมิแท่ง - จำนวนเหตุการณ์ตามช่วงเวลา",
        },
        {
          base64: chartBase64.locationBarChart,
          title: "แผนภูมิแท่ง - จังหวัด/อำเภอที่มีเหตุการณ์มากที่สุด",
        },
        {
          base64: chartBase64.pieChart,
          title: "แผนภูมิวงกลม - สัดส่วนสถานะการจัดการ",
        },
      ];

      charts.forEach(({ base64, title }) => {
        if (base64) {
          doc.addPage();
          doc.setFontSize(16);
          doc.text(title, 15, 25);
          doc.addImage(base64, "PNG", 15, 30, 260, 70);
        }
      });

      return doc;
    },
  },

  async mounted() {
    // ดึงข้อมูลสิทธิ์ผู้ใช้
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get("user_id");
    
    if (userId) {
      try {
        const response = await fetch(
          `http://10.103.1.100:8006/status_user?user_id=${userId}`
        );
        const userData = await response.json();
        console.log("🔍 userData:", userData);

        const userLocations = userData.locations || [];
        console.log("🔍 userLocations:", userLocations);

        // เซทค่าอำเภอที่ผู้ใช้มีสิทธิ์เข้าถึง
        const allowedSet = new Set(
          userLocations
            .map((l) => l.districts_id)
            .filter((id) => id && id !== "-" && id !== "999")
            .map(String)
        );

        this.allowedDistrictIds = Array.from(allowedSet);
        console.log("✅ allowedDistrictIds (from status_user):", this.allowedDistrictIds);
        
        // โหลดข้อมูล filters หลังจากได้รับสิทธิ์แล้ว
        await this.fetchFilterOptions();
      } catch (err) {
        console.error("❌ โหลด status_user ล้มเหลว:", err);
        // ถ้าโหลดสิทธิ์ล้มเหลว ให้โหลด filters แบบปกติ
        await this.fetchFilterOptions();
      }
    } else {
      // ถ้าไม่มี user_id ให้โหลด filters แบบปกติ
      await this.fetchFilterOptions();
    }
    
    this.fetchStates();
  },
};
</script>

<style scoped>
.resizer {
  width: 5px;
  height: 100%;
  position: absolute;
  right: 0;
  top: 0;
  cursor: col-resize;
  user-select: none;
}

th {
  position: relative;
}

::-webkit-scrollbar {
  width: 0px;
}

.report-scroll-container::-webkit-scrollbar {
  width: 12px;
  height: 12px;
}

.report-scroll-container::-webkit-scrollbar-track {
  background: #2d2d2d;
  border-radius: 6px;
}

.report-scroll-container::-webkit-scrollbar-thumb {
  background: #666666;
  border-radius: 6px;
}

.report-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #888888;
}

.report-scroll-container {
  scrollbar-width: thin;
  scrollbar-color: #666666 #2d2d2d;
}

.custom-table-font {
  font-size: 14px;
}

th {
  white-space: nowrap;
  vertical-align: middle;
  background-color: #343a40;
  z-index: 2;
  font-size: 14px;
}

thead th {
  position: sticky;
  top: 0;
  background-color: #343a40 !important;
  z-index: 10;
}

td {
  font-size: 14px;
}

/* ปุ่ม disabled */
button.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #6c757d !important;
  border-color: #6c757d !important;
}

.dropdown-item.disabled-item {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
  color: #6c757d !important;
}
</style>
