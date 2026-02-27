<template>
  <div>
    <div
      class="card"
      style="
        width: 100%;
        height: 75vh;
        border-color: #222222;
        background-color: #222222;
        overflow-y: auto;
        padding-top: 20px;
      "
    >
      <div
        v-if="hasEditPermission"
        class="card rounded-0 d-flex flex-row align-items-center justify-content-end"
        style="
          height: 5vh;
          background-color: #222222;
          width: 100%;
          border: none;
          gap: 10px;
          padding: 5px;
          margin-bottom: 10px;
        "
      >
        <!-- หากมี _id แล้ว ให้แสดงปุ่มอัปเดตและลบ -->
        <template v-if="newItem._id">
          <button
            type="button"
            class="btn btn-success"
            style="background-color: #198754"
            @click="updateForm"
          >
            บันทึก
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            style="background-color: gray"
            @click="deleteItem"
          >
            ลบข้อมูลทั้งหมด
          </button>
        </template>

        <!-- หากยังไม่มี _id (watchlist ใหม่) -->
        <template v-else>
          <button
            type="button"
            class="btn btn-success"
            style="background-color: #198754"
            @click="submitForm"
          >
            บันทึก
          </button>
        </template>
      </div>

      <!-- Body -->
      <div class="modal-body">
        <!-- Modal Body (Scrollable) -->
        <div class="form-scroll">
          <form @submit.prevent="submitForm">
            <div
              class="d-flex justify-content-between align-items-center"
              style="margin-bottom: 20px"
            >
              <label class="mb-0" style="color: white; font-size: 16px; font-weight: 500">
                รายการเฝ้าระวัง:
              </label>
              <div
                class="form-check form-switch"
                style="flex: 1; position: relative; margin-left: 100px"
              >
                <input
                  :disabled="!hasEditPermission"
                  class="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="flexSwitchCheckDefault"
                  v-model="newItem.watchlist_enable"
                />
                <label
                  class="form-check-label"
                  for="flexSwitchCheckDefault"
                  style="color: white"
                >
                  เปิดการทำงานรายการเฝ้าระวัง
                </label>
              </div>
            </div>

            <div
              class="form-group"
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label for="name" style="color: white; width: 200px; margin-right: 10px"
                >ชื่อรายการเฝ้าระวัง:</label
              >
              <div style="flex: 1; position: relative">
                <input
                  :disabled="!hasEditPermission"
                  type="text"
                  id="name"
                  v-model="newItem.name"
                  required
                  placeholder="กรุณากรอกชื่อรายการเฝ้าระวัง"
                /><span v-if="nameError" style="color: orange; font-size: 16px"
                  >* กรุณากรอกชื่อรายการเฝ้าระวัง</span
                >
              </div>
            </div>

            <div
              class="form-group"
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label
                for="entity_type"
                style="color: white; width: 200px; margin-right: 10px"
                >ประเภทการตรวจจับ:</label
              >
              <div style="flex: 1; position: relative">
                <select
                  :disabled="!hasEditPermission"
                  v-if="!isEditMode"
                  id="entity_type"
                  v-model="newItem.entity_type"
                  @change="fetchIncidentTypes"
                >
                  <option disabled value="">กรุณาเลือกประเภทการตรวจจับ</option>
                  <option value="VEHICLE">ยานพาหนะ</option>
                  <option value="PERSON">บุคคล</option>
                  <option value="OBJECT">สิ่งของ</option>
                </select>
                <span v-if="typeError" style="color: orange; font-size: 16px"
                  >* กรุณาเลือกประเภทการตรวจจับ</span
                >

                <div v-else-if="isEditMode">
                  <input
                    :disabled="!hasEditPermission"
                    id="entity_type"
                    v-model="newItem.entity_type"
                    :value="entityTypeDisplay"
                    @change="fetchIncidentTypes"
                    readonly
                  />
                  <span v-if="hasEditPermission" style="color: orange; font-size: 16px">
                    * ไม่สามารถแก้ไขประเภทการตรวจจับได้
                  </span>
                </div>
              </div>
            </div>

            <div
              class="form-group"
              v-if="
                newItem.entity_type === 'VEHICLE' ||
                newItem.entity_type === 'PERSON' ||
                newItem.entity_type === 'OBJECT'
              "
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label
                for="incident_type"
                style="color: white; width: 200px; margin-right: 10px"
                >ประเภทเหตุการณ์:</label
              >
              <div style="flex: 1; position: relative">
                <select
                  :disabled="!hasEditPermission"
                  id="incident_type"
                  v-model="newItem.incident_type"
                >
                  <option disabled value="">กรุณาเลือกประเภทเหตุการณ์</option>
                  <option
                    v-for="item in incidentTypeOptions"
                    :key="item.value"
                    :value="item.value"
                  >
                    {{ item.description }}
                  </option>
                </select>
                <span v-if="typeIncidentError" style="color: orange; font-size: 16px"
                  >* กรุณาเลือกประเภทเหตุการณ์</span
                >
              </div>
            </div>

            <div v-if="newItem.entity_type === 'VEHICLE'">
              <div
                class="form-group"
                v-for="(plate, index) in newItem.filters.lp_number"
                :key="index"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  :for="'lp_number_' + index"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ป้ายทะเบียน:</label
                >
                <div style="flex: 1; position: relative">
                  <input
                    :disabled="!hasEditPermission"
                    type="text"
                    :id="'lp_number_' + index"
                    v-model="newItem.filters.lp_number[index]"
                    placeholder="กรุณากรอกป้ายทะเบียน"
                  />
                </div>

                <!-- ปุ่มลบเฉพาะรายการ -->
                <button
                  class="btn btn-danger btn-x"
                  type="button"
                  @click="removePlateNumber(index)"
                  v-if="newItem.filters.lp_number.length > 1"
                >
                  ลบ
                </button>
              </div>

              <!-- ปุ่มเพิ่ม Plate Number -->
              <button
                v-if="hasEditPermission"
                class="btn btn-light"
                type="button"
                @click="addPlateNumber"
                style="margin-left: 210px; margin-bottom: 10px; color: black"
              >
                เพิ่ม
              </button>

              <!-- Province Input -->
              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="lp_province"
                  style="color: white; width: 200px; margin-right: 10px"
                  >จังหวัด:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="lp_province"
                    v-if="Array.isArray(newItem.filters.lp_province)"
                    v-model="newItem.filters.lp_province"
                    multiple
                  >
                    <option
                      v-for="province in licensePlateProvinces"
                      :key="province"
                      :value="province"
                    >
                      {{ province }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.lp_province = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <!-- Car Brand Multiple Select -->
              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="vehicle_brand"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ยี่ห้อยานพาหนะ:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="vehicle_brand"
                    v-if="Array.isArray(newItem.filters.vehicle_brand)"
                    v-model="newItem.filters.vehicle_brand"
                    multiple
                  >
                    <option
                      v-for="brand in carBrands"
                      :key="brand.key"
                      :value="brand.key"
                    >
                      {{ brand.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.vehicle_brand = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <!-- Vehicle Type Multiple Select -->
              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="vehicle_type"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ประเภทยานพาหนะ:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="vehicle_type"
                    v-if="Array.isArray(newItem.filters.vehicle_type)"
                    v-model="newItem.filters.vehicle_type"
                    multiple
                  >
                    <option
                      v-for="type in vehicleTypes"
                      :key="type.key"
                      :value="type.key"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.vehicle_type = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <div
                v-if="!newItem.filters.vehicle_type?.includes('MOTORCYCLE')"
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="vehicle_color"
                  style="color: white; width: 200px; margin-right: 10px"
                  >สียานพาหนะ:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="vehicle_color"
                    v-if="Array.isArray(newItem.filters.vehicle_color)"
                    v-model="newItem.filters.vehicle_color"
                    multiple
                  >
                    <option
                      v-for="color in vehicleColors"
                      :key="color.key"
                      :value="color.key"
                    >
                      {{ color.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.vehicle_color = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="newItem.entity_type === 'PERSON'">
              <!-- Vehicle Type Multiple Select -->
              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="accessories"
                  style="color: white; width: 200px; margin-right: 10px"
                  >เครื่องประดับ:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="accessories"
                    v-if="Array.isArray(newItem.filters.accessories)"
                    v-model="newItem.filters.accessories"
                    multiple
                  >
                    <option v-for="type in accessorys" :key="type.key" :value="type.key">
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.accessories = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="upper_body_clothes"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ประเภทเสื้อผ้าชิ้นบน:</label
                >

                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="upper_body_clothes"
                    v-if="Array.isArray(newItem.filters.upper_body_clothes)"
                    v-model="newItem.filters.upper_body_clothes"
                    multiple
                    style="flex: 1"
                  >
                    <option
                      v-for="type in clothingTypeUppers"
                      :key="type.key"
                      :value="type.key"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.upper_body_clothes = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for=" lower_body_clothes"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ประเภทเสื้อผ้าชิ้นล่าง:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id=" lower_body_clothes"
                    v-if="Array.isArray(newItem.filters.lower_body_clothes)"
                    v-model="newItem.filters.lower_body_clothes"
                    multiple
                  >
                    <option
                      v-for="type in clothingTypeLowers"
                      :key="type.key"
                      :value="type.key"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.lower_body_clothes = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="upper_body_clothes_color"
                  style="color: white; width: 200px; margin-right: 10px"
                  >สีเสื้อผ้าชิ้นบน:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="upper_body_clothes_color"
                    v-if="Array.isArray(newItem.filters.upper_body_clothes_color)"
                    v-model="newItem.filters.upper_body_clothes_color"
                    multiple
                  >
                    <option
                      v-for="type in clothingColorUppers"
                      :key="type.key"
                      :value="type.key"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.upper_body_clothes_color = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>

              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="lower_body_clothes_color"
                  style="color: white; width: 200px; margin-right: 10px"
                  >สีเสื้อผ้าชิ้นล่าง:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="lower_body_clothes_color"
                    v-if="Array.isArray(newItem.filters.lower_body_clothes_color)"
                    v-model="newItem.filters.lower_body_clothes_color"
                    multiple
                  >
                    <option
                      v-for="type in lowerBodyClothesColor"
                      :key="type.key"
                      :value="type.key"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.lower_body_clothes_color = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="newItem.entity_type === 'OBJECT'">
              <div
                class="form-group"
                style="display: flex; align-items: center; margin-bottom: 1rem"
              >
                <label
                  for="object_type"
                  style="color: white; width: 200px; margin-right: 10px"
                  >ประเภทสิ่งของ:</label
                >
                <div style="flex: 1; position: relative">
                  <select
                    :disabled="!hasEditPermission"
                    id="object_type"
                    v-if="Array.isArray(newItem.filters.object_type)"
                    v-model="newItem.filters.object_type"
                    multiple
                  >
                    <option v-for="type in objectType" :key="type.key" :value="type.key">
                      {{ type.name }}
                    </option>
                  </select>
                  <div
                    v-if="hasEditPermission"
                    style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                  >
                    <label style="color: white">ทางเลือก:</label>
                    <button
                      type="button"
                      @click="newItem.filters.object_type = []"
                      style="
                        background-color: #484848;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: -5px;
                      "
                    >
                      🔄 คืนค่า
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div
              class="form-group"
              v-if="newItem.entity_type === 'PERSON'"
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label for="image" style="color: white; width: 200px; margin-right: 10px"
                >รูปภาพ:</label
              >
              <div style="flex: 1; position: relative">
                <div v-if="imagePreviewUrl">
                  <img
                    :src="imagePreviewUrl"
                    alt="ภาพบุคคล"
                    style="max-height: 200px; border: 1px solid #ccc"
                  />
                </div>
                <div
                  v-else
                  style="color: #ccc; font-size: 16px; text-align: left; padding: 10px"
                >
                  - ไม่พบข้อมูลรูปภาพ -
                </div>

                <input
                  :disabled="!hasEditPermission"
                  v-if="!isEditMode"
                  type="file"
                  id="image"
                  accept="image/*"
                  @change="handleImageUpload"
                />
              </div>
            </div>

            <div
              class="form-group"
              v-if="
                newItem.entity_type === 'VEHICLE' ||
                newItem.entity_type === 'PERSON' ||
                newItem.entity_type === 'OBJECT'
              "
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label
                for="effectiveTimeStart"
                style="color: white; width: 200px; margin-right: 10px"
                >เวลาเริ่มต้น:</label
              >
              <div style="flex: 1; position: relative">
                <input
                  :disabled="!hasEditPermission"
                  type="time"
                  id="effectiveTimeStart"
                  v-model="newItem.effective_time_start"
                  required
                />
              </div>
            </div>
            <div
              class="form-group"
              v-if="
                newItem.entity_type === 'VEHICLE' ||
                newItem.entity_type === 'PERSON' ||
                newItem.entity_type === 'OBJECT'
              "
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label
                for="effectiveTimeEnd"
                style="color: white; width: 200px; margin-right: 10px"
                >เวลาสิ้นสุด:</label
              >
              <div style="flex: 1; position: relative">
                <input
                  :disabled="!hasEditPermission"
                  type="time"
                  id="effectiveTimeEnd"
                  v-model="newItem.effective_time_end"
                  required
                />
              </div>
            </div>
            <div
              class="form-group"
              v-if="
                newItem.entity_type === 'VEHICLE' ||
                newItem.entity_type === 'PERSON' ||
                newItem.entity_type === 'OBJECT'
              "
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label for="days" style="color: white; width: 200px; margin-right: 10px"
                >วัน:</label
              >
              <div style="flex: 1; position: relative">
                <select
                  :disabled="!hasEditPermission"
                  v-if="Array.isArray(newItem.effective_day_of_week)"
                  v-model="newItem.effective_day_of_week"
                  multiple
                >
                  <option v-for="day in daysOfWeek" :key="day.key" :value="day.key">
                    {{ day.label }}
                  </option>
                </select>
                <div
                  v-if="hasEditPermission"
                  style="display: flex; align-items: center; gap: 8px; margin-top: 6px"
                >
                  <label style="color: white">ทางเลือก:</label>
                  <button
                    type="button"
                    @click="newItem.effective_day_of_week = []"
                    style="
                      background-color: #484848;
                      color: white;
                      border: none;
                      border-radius: 4px;
                      cursor: pointer;
                      font-size: 16px;
                      margin-top: -5px;
                    "
                  >
                    🔄 คืนค่า
                  </button>
                </div>
              </div>
            </div>

            <div
              v-if="hasEditPermission"
              class="form-group"
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label for="district" style="color: white; width: 200px; margin-right: 10px"
                >ประเภทกล้อง:</label
              >
              <div style="flex: 1; position: relative">
                <select id="district" v-model="cameraDisplayMode">
                  <option disabled value="">กรุณาเลือก เขต/อำเภอ</option>
                  <option value="permission">
                    รายการกล้องตรวจจับตามสิทธิ์การเข้าถึงตำแหน่ง
                  </option>
                  <option value="all">รายการกล้องตรวจจับทั้งหมด</option>
                </select>
              </div>
            </div>

            <div
              class="form-group"
              v-if="cameraDisplayMode === 'all'"
              style="display: flex; align-items: center; margin-bottom: 1rem"
            >
              <label for="district" style="color: white; width: 200px; margin-right: 10px"
                >เขต/อำเภอ:</label
              >
              <div style="flex: 1; position: relative">
                <select
                  :disabled="!hasEditPermission"
                  id="district"
                  v-model="selectedDistrictAllCameras"
                  @change="fetchCamerasForSelectedDistrict"
                >
                  <option value="">กรุณาเลือก เขต/อำเภอ</option>
                  <optgroup
                    v-for="group in districtsGroupedByProvince"
                    :key="group.province"
                    :label="group.province"
                  >
                    <option
                      v-for="district in group.districts"
                      :key="district._id"
                      :value="district._id"
                    >
                      {{ district.name }}
                    </option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div
              style="margin-bottom: -20px; display: flex; align-items: center; gap: 20px"
            >
              <div class="camera-select-row">
                <div
                  class="form-group camera-select"
                  style="display: flex; align-items: center; margin-bottom: 1rem"
                >
                  <label
                    for="cameraSelect"
                    style="color: white; width: 200px; margin-right: 10px"
                  >
                    กล้อง:
                  </label>
                  <div v-if="hasEditPermission" style="flex: 1; position: relative">
                    <select v-model="selectedCameraId" @change="handleCameraSelect" :disabled="loadingCameras">
                      <template v-if="newItem.entity_type && newItem.incident_type">
                        <option v-if="loadingCameras" disabled value="">
                          กำลังโหลดข้อมูลกล้อง...
                        </option>
                        <option v-else-if="cameras.length > 0" disabled value="">
                          กรุณาเลือกกล้อง
                        </option>
                        <option v-else-if="cameras.length === 0 && !loadingCameras" disabled value="">
                          ไม่พบข้อมูลกล้อง
                        </option>
                        <option v-if="!loadingCameras && cameras.length > 0" value="*">
                          *** เลือกกล้องทั้งหมด ***
                        </option>
                        <template v-if="!loadingCameras">
                          <option
                            v-for="camera in cameras"
                            :key="camera.name"
                            :value="camera.name"
                          >
                            {{ camera.name }} - {{ camera.detail }}
                          </option>
                        </template>
                      </template>
                    </select>

                    <span
                      v-if="!newItem.entity_type || !newItem.incident_type"
                      style="color: orange"
                    >
                      * กรุณาเลือกประเภทการตรวจจับและประเภทเหตุการณ์ก่อน
                    </span>
                  </div>
                </div>
                <button
                  v-if="hasEditPermission"
                  class="form-group btn btn-light"
                  @click="addCamera"
                  :disabled="!selectedCameraId"
                  style="color: black; margin-top: 0px"
                >
                  เพิ่ม
                </button>
              </div>
            </div>

            <!-- รายการกล้องที่เลือก -->
            <div
              :style="{
                width: '85%',
                height: '300px',
                marginLeft: '210px',
                marginTop: !hasEditPermission ? '-60px' : '0px',
              }"
            >
              <div>
                <!-- หัวตาราง -->
                <table class="camera-table">
                  <thead>
                    <tr>
                      <th class="col-index">ลำดับ</th>
                      <th class="col-name">ชื่อกล้อง</th>
                      <th v-if="hasEditPermission" class="col-action">เพิ่มเติม</th>
                      <th v-if="!hasEditPermission" class="col-action"></th>
                    </tr>
                  </thead>
                </table>

                <!-- ส่วนเนื้อหาที่ scroll ได้ -->
                <div style="overflow-y: auto; height: 240px">
                  <table class="camera-table">
                    <tbody>
                      <tr v-if="newItem.filters.camera.length === 0">
                        <td
                          :colspan="hasEditPermission ? 3 : 2"
                          style="text-align: center; color: gray"
                        >
                          ไม่พบข้อมูลกล้อง
                        </td>
                      </tr>
                      <tr
                        v-else
                        v-for="(cameraName, index) in newItem.filters.camera"
                        :key="cameraName"
                      >
                        <td class="col-index">{{ index + 1 }}</td>
                        <td class="col-name">{{ cameraName }}</td>
                        <td
                          v-if="hasEditPermission"
                          class="col-action"
                          style="padding-left: 35px"
                        >
                          <button
                            class="drawing-btn danger"
                            @click.stop="removeCamera(index)"
                          >
                            ลบ
                          </button>
                        </td>
                        <td v-if="!hasEditPermission" class="col-action"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import watchlistSetup from "./use/crud-watchlist";
export default {
  name: "CreateWatchlist",
  ...watchlistSetup,
};
</script>

<style scoped>
.camera-select-row {
  display: flex;
  align-items: flex-start;
  /* 🔼 ปรับให้ปุ่มอยู่ชิดด้านบน */
  gap: 16px;
  margin-bottom: 20px;
  width: 100%;
}

.camera-select {
  flex: 1;
}

.btn-x {
  margin-top: 5px;
  margin-left: 10px;
  width: 35px !important;
  padding: 6px !important;
  min-width: auto !important;
}

.create-modal-overlay {
  position: fixed;
  top: 0;
  right: 0;
  width: 100%;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: flex-end;
  align-items: stretch;
  z-index: 9999;
  overflow: hidden;
}

.create-modal-content {
  background-color: #484848;
  width: 710px;
  height: 100%;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  animation: slideInFromRight 0.3s ease forwards;
}

@keyframes slideInFromRight {
  from {
    transform: translateX(100%);
  }

  to {
    transform: translateX(0%);
  }
}

@keyframes slideOutToRight {
  from {
    transform: translateX(0%);
  }

  to {
    transform: translateX(100%);
  }
}

.slide-out {
  animation: slideOutToRight 0.3s ease forwards;
}

.create-modal-content.slide-out {
  animation: slideOutToRight 0.3s ease forwards;
}

.modal-header {
  background-color: #2c2c2c;
  color: white;
  padding: 20px;
  font-size: 1.5em;
  text-align: center;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  padding-right: 50px;
  padding-left: 50px;
  /* เว้น padding-right เล็กน้อยพอให้อ่านง่าย */
  box-sizing: border-box;
  scrollbar-width: thin;
  scrollbar-color: #222222 #484848;
}

.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #484848;
}

.modal-body::-webkit-scrollbar-thumb {
  background-color: #222222;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background-color: #222222;
}

.form-scroll::-webkit-scrollbar {
  width: 6px;
}

.form-scroll::-webkit-scrollbar-track {
  background: #222222;
}

.form-scroll::-webkit-scrollbar-thumb {
  background-color: white;
  border-radius: 4px;
}

.form-scroll::-webkit-scrollbar-thumb:hover {
  background-color: white;
}

.form-scroll {
  scrollbar-width: thin;
  scrollbar-color: #222222 white;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  padding: 20px;
  background-color: #2c2c2c;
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
  background-color: #28a745;
}

.btn-success:hover {
  background-color: #218838;
}

.btn-secondary {
  background-color: #6c757d;
  margin-right: 10px;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

/* กล่อง input, textarea, select ทั้งหมด */
.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 6px;
  box-sizing: border-box;
  transition: border-color 0.3s, box-shadow 0.3s;
  background-color: #fff;
  color: #333;
}

/* โฟกัส input */
.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #28a745;
  outline: none;
  box-shadow: 0 0 0 2px rgba(40, 167, 69, 0.2);
}

/* ปรับ label ให้อ่านง่าย */
.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  font-size: 16px;
  color: #e2e2e2;
}

/* ช่องว่างระหว่าง form แต่ละกล่อง */
.form-group {
  margin-bottom: 18px;
}

/* select ที่เป็น multiple */
select[multiple] {
  min-height: 80px;
  padding: 6px;
  font-size: 16px;
  background-color: #fff;
  color: #333;
  border-radius: 6px;
}

/* ปุ่มกดทั่วไป */
.btn {
  padding: 10px 20px;
  border-radius: 5px;
  color: white;
  cursor: pointer;
  font-weight: bold;
  font-size: 16px;
  border: none;
  transition: background-color 0.3s ease;
  min-width: 120px;
  text-align: center;
}

/* ปุ่มบันทึก */
.btn-success {
  background-color: #28a745;
}

.btn-success:hover {
  background-color: #218838;
}

/* ปุ่มยกเลิก */
.btn-secondary {
  background-color: #6c757d;
  margin-right: 10px;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

/* ปุ่มอื่น ๆ */
.drawing-btn {
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  color: white;
  cursor: pointer;
  transition: background-color 0.2s ease-in-out;
}

.drawing-btn.danger {
  background-color: #dc3545;
}

.drawing-btn.danger:hover {
  background-color: #c82333;
}

.drawing-btn.gray {
  background-color: #6c757d;
}

.drawing-btn.gray:hover {
  background-color: #5a6268;
}

.camera-table {
  width: 100%;
  background-color: white;
  border-collapse: collapse;
  color: #333;
  font-size: 16px;
}

.camera-table th,
.camera-table td {
  border: 1px solid #ccc;
  padding: 12px 16px;
  text-align: left;
  word-wrap: break-word;
  border-bottom: 1px solid #ddd; /* เส้นแถว */
  border-left: none;
  border-right: none;
  border-top: none;
}

.camera-table thead th {
  background-color: #ddd;
}

/* กำหนดความกว้างของคอลัมน์ */
.col-index {
  width: 100px;
}
.col-name {
  width: auto;
}
.col-action {
  width: 160px;
}

.camera-table tbody tr:hover {
  background-color: #f1f1f1;
}

.camera-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

/* responsive */
@media (max-width: 768px) {
  .form-group {
    margin-bottom: 16px;
  }

  .btn {
    width: 100%;
    margin-bottom: 10px;
  }
}

.form-check-input:disabled {
  border-color: #999 !important;
  /* สีขอบปุ่ม */
  opacity: 1;
  /* ปรับให้ไม่จาง */
}

/* ทำให้ label มองเห็นแม้จะเป็นสีขาวบนพื้นเข้ม */
.form-check-label {
  color: white;
}

.form-check-input:disabled + .form-check-label {
  color: white;
  /* ทำให้ตัวอักษรดูจางลงแต่ยังอ่านได้ */
}

:disabled {
  background-color: var(--bs-secondary-bg);
  color: black;
  /* cursor: not-allowed; */
  opacity: 1;
}
</style>
