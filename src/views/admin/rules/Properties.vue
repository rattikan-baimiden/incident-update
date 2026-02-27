<template>
  <div
    class="card"
    style="
      width: 100%;
      height: 75vh;
      background-color: #222;
      overflow-y: auto;
      padding: 20px;
      border: none;
      font-family: Sarabun, sans-serif;
    "
  >
    <div
      class="card rounded-0 d-flex flex-row align-items-center justify-content-end"
      style="height: 5vh; background-color: #222222; width: 100%; border: none; gap: 10px"
    >
      <button
        v-if="hasEditPermission"
        @click="saveProperties"
        style="width: 120px; background-color: #198754; border-radius: 5px"
        class="btn btn-success"
      >
        บันทึก
      </button>
    </div>

    <div
      style="
        background-color: #222222;
        color: white;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
      "
    >
      <!-- การแจ้งเตือน -->
      <div class="form-row">
        <div class="form-label">การแจ้งเตือน:</div>
        <div
          class="form-field"
          style="display: flex; gap: 3rem; flex-wrap: wrap; align-items: center"
        >
          <!-- แจ้งเตือนแบบปกติ (แสดงรูปภาพ) -->
          <div class="form-check form-switch">
            <input
              :disabled="!hasEditPermission"
              class="form-check-input"
              type="checkbox"
              id="alertSwitch"
              v-model="propertiesData.alert"
            />
            <label class="form-check-label text-white" for="alertSwitch">
              {{
                propertiesData.alert
                  ? "เปิดแจ้งเตือนภาพเหตุการณ์"
                  : "ปิดแจ้งเตือนภาพเหตุการณ์"
              }}
            </label>
          </div>

          <!-- แจ้งเตือน Video Wall -->
          <div class="form-check form-switch">
            <input
              :disabled="!hasEditPermission"
              class="form-check-input"
              type="checkbox"
              id="alertVwSwitch"
              v-model="propertiesData.alert_vw"
            />
            <label class="form-check-label text-white" for="alertVwSwitch">
              {{
                propertiesData.alert_vw
                  ? "เปิดแจ้งเตือนบนวอลล์"
                  : "ปิดแจ้งเตือนบนวอลล์"
              }}
            </label>
          </div>
        </div>
      </div>

      <!-- รหัสปฏิบัติการ -->
      <div class="form-row">
        <div class="form-label">รหัสปฏิบัติการ:</div>
        <div
          class="form-field"
          style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center"
        >
          <input
            v-model="propertiesData.fileId"
            class="form-control"
            style="width: 150px; background-color: #w9120; border: none; flex-shrink: 0"
            type="text"
            disabled
          />
          <span>-&nbsp;&nbsp;ชื่อปฏิบัติการ:</span>
          <input
            :disabled="!hasEditPermission"
            v-model="propertiesData.rules_name"
            class="form-control"
            style="flex: 1 1 100px; min-width: 100px"
            type="text"
            placeholder="File name"
          />
        </div>
      </div>

      <!-- รายละเอียด -->
      <div class="form-row">
        <div class="form-label">รายละเอียด:</div>
        <div class="form-field">
          <input
            :disabled="!hasEditPermission"
            v-model="propertiesData.detail"
            class="form-control"
            type="text"
            placeholder="กรุณากรอกรายละเอียด"
          />
        </div>
      </div>

      <!-- ความสำคัญ -->
      <div class="form-row">
        <div class="form-label">ความสำคัญ:</div>
        <div class="form-field">
          <select
            :disabled="!hasEditPermission"
            v-model="propertiesData.priority"
            class="form-select"
            style="width: 100%; max-width: 300px"
          >
            <option disabled value="">กรุณาเลือกความสำคัญ</option>
            <option
              v-for="priority in priorities"
              :key="priority.id"
              :value="priority.id"
            >
              {{ priorityLabelMap[priority.name] || priority.name }}
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import propertiesSetup from "./use/crud-properties";
export default {
  name: "UserProperties",
  ...propertiesSetup,
};
</script>

<style scoped>
/* ปุ่มสร้าง (สีเขียวเข้ม) */
.create-btn {
  background-color: #28a745; /* สีเขียวเข้ม */
  color: white;
  border: none; /* ไม่มีขอบ */
  padding: 12px 20px;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-weight: bold;
}

.create-btn:hover {
  background-color: #218838;
}

.custom-hr {
  border: none;
  height: 1px;
  background-color: white;
  margin-top: 30px;
  margin-bottom: 30px;
}
::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

::-webkit-scrollbar-track {
  background: #484848;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb {
  background: #2c2c2c;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #888;
}

.create-btn:disabled {
  background-color: #6c757d; /* สีเทา */
  color: #222222;
  /* cursor: not-allowed; */
  opacity: 0; /* ปรับให้ชัดเจน ไม่ซีด */
}
.btn {
  padding: 10px 20px;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-weight: bold;
  border: none;
}

.btn-success {
  background-color: #198754;
}

.btn-success:hover {
  background-color: #218838;
}
.form-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.form-label {
  flex: 0 0 150px; /* ขนาดคงที่ขั้นต่ำสำหรับ label */
  white-space: nowrap;
  color: white;
}

.form-field {
  flex: 1;
  min-width: 0;
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    align-items: stretch;
  }

  .form-label {
    flex: none;
    margin-bottom: 0.25rem;
  }

  .form-field {
    width: 100%;
  }
}

.form-check-input:disabled {
  border-color: #999 !important; /* สีขอบปุ่ม */
  opacity: 1; /* ปรับให้ไม่จาง */
}

/* ทำให้ label มองเห็นแม้จะเป็นสีขาวบนพื้นเข้ม */
.form-check-label {
  color: white;
}

.form-check-input:disabled + .form-check-label {
  color: white; /* ทำให้ตัวอักษรดูจางลงแต่ยังอ่านได้ */
}
</style>
