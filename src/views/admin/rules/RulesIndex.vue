<template>
  <div
    class="container-fluid"
    style="margin-top: -52px; font-family: Sarabun, sans-serif"
  >
    <div
      class="main-container"
      :style="{ height: hasEditPermission ? 'calc(100vh - 105px)' : '93vh' }"
    >
      <!-- ฝั่งซ้าย -->
      <div
        class="left-panel"
        :style="{ height: hasEditPermission ? '88vh' : 'auto', fontSize: '14px' }"
      >
        <input
          type="text"
          placeholder="ค้นหา..."
          class="search-input"
          v-model="searchQuery"
          @input="searchFiles"
        />
        <div class="left-box" :style="{ height: hasEditPermission ? '80vh' : '86vh' }">
          <div v-for="(province, pIndex) in filteredFolders" :key="pIndex">
            <!-- จังหวัด -->
            <div
              class="hoverFolder"
              :class="{ 'selected-folder': false }"
              style="
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: space-between;
              "
            >
              <div
                @click="toggleProvince(province.province_id)"
                style="display: flex; align-items: center"
              >
                <font-awesome-icon
                  :icon="province.open ? 'fa-caret-down' : 'fa-caret-right'"
                  style="margin-right: 10px"
                />
                <img
                  src="@/assets/icon/folder.png"
                  alt="Folder"
                  class="icon"
                  style="margin-right: 10px; margin-top: 5px"
                />
                <span>{{ province.province_name }}</span>
              </div>

              <!-- ✅ ปุ่มวางด้านขวาสุด -->
              <button
                v-if="copiedFolder && isAllowedProvince(province)"
                @click.stop="pasteCopiedFolderToProvince(province.province_id)"
                style="background: none; border: none; cursor: pointer; color: white"
                title="วางโฟลเดอร์ที่นี่"
              >
                <font-awesome-icon :icon="['far', 'paste']" />
              </button>
            </div>

            <!-- อำเภอ -->
            <div v-if="province.open" style="margin-left: 20px">
              <div v-for="(district, dIndex) in province.districts" :key="dIndex">
                <div
                  @click="
                    toggleDistrict(
                      district.district_id,
                      district.district_name,
                      province.province_id
                    )
                  "
                  class="hoverFolder"
                  :class="{
                    'selected-folder':
                      selectedDistrictId === district._id ||
                      selectedDistrictName === district.district_name,
                    'disabled-district': !isAllowedDistrict(district.district_camera, province.province_id),
                  }"
                  :style="getDistrictStyle(district.district_camera, province.province_id)"
                  @dragover.prevent
                  @drop="onDropToDistrict(district.district_id, province.province_id)"
                  style="
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                  "
                >
                  <div style="display: flex; align-items: center">
                    <font-awesome-icon
                      :icon="district.open ? 'fa-caret-down' : 'fa-caret-right'"
                      style="margin-right: 10px"
                    />
                    <img
                      src="@/assets/icon/folder.png"
                      alt="District"
                      class="icon"
                      style="margin-right: 10px; margin-top: 5px"
                    />
                    <span>{{ district.district_name }}</span>
                  </div>

                  <div
                    style="display: flex; align-items: center; gap: 6px"
                    v-if="hasEditPermission"
                  >
                    <button
                      v-if="!copiedFiles.length"
                      @click.stop="openCopyFolderModal(district, selectedProvinceId)"
                      style="
                        background: none;
                        border: none;
                        cursor: pointer;
                        color: white;
                        font-size: 14px;
                      "
                      type="button"
                      title="คัดลอก"
                    >
                      <font-awesome-icon :icon="['far', 'copy']" />
                    </button>

                    <button
                      v-if="
                        copiedFiles.length &&
                        copiedFiles[0].district_id !== district.district_id
                      "
                      @click.stop="
                        pasteFilesToDistrict(district.district_id, province.province_id)
                      "
                      style="
                        background: none;
                        border: none;
                        padding: 0;
                        margin: 0;
                        cursor: pointer;
                        color: white;
                      "
                      title="วาง"
                    >
                      <font-awesome-icon :icon="['far', 'paste']" />
                    </button>
                  </div>
                </div>

                <div v-if="district.open" style="margin-left: 30px">
                  <div
                    v-for="(file, fIndex) in district.rules"
                    :key="fIndex"
                    class="hoverFile"
                    :draggable="isAllowedDistrict(district.district_camera || district.district_id, province.province_id)"
                    @dragstart="isAllowedDistrict(district.district_camera || district.district_id, province.province_id) && onDragStart(file)"
                    @click="openFile(file)"
                    :id="'file-' + file._id"
                    :class="{
                      'selected-file': selectedFile && selectedFile._id === file._id,
                      'disabled-file': !isAllowedDistrict(district.district_camera || district.district_id, province.province_id),
                    }"
                    :style="getFileStyle(district.district_camera || district.district_id, province.province_id)"
                  >
                    <img
                      src="@/assets/icon/file.png"
                      alt="File"
                      class="icon"
                      style="width: 15px; margin-top: 2px"
                    />
                    <span :title="file.name" class="file-name-cell">
                      {{ file.id }} - {{ truncateFileName(file.name) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ส่วนแสดงไฟล์ที่ไม่ได้อยู่ในโฟลเดอร์ -->
        </div>
      </div>

      <!-- ฝั่งขวา Menu Bar -->
      <div class="right-panel">
        <div style="margin-top: -13px">
          <p
            v-if="selectedFile"
            style="color: white; margin-bottom: 10px; text-align: right"
          >
            รหัสปฏิบัติการ: {{ selectedFile.id }}
          </p>

          <ul v-if="selectedFile" class="nav justify-content-center flex-wrap menu-bar">
            <li class="nav-item" :class="{ active: selectedMenu === 'properties' }">
              <a class="nav-link" @click="selectMenu('properties')" style="color: white">
                <img src="@/assets/icon/specification.png" alt="คุณสมบัติ" class="icon" />
                {{ $t("properties") }}
              </a>
            </li>
            <li class="nav-item" :class="{ active: selectedMenu === 'workflow' }">
              <a class="nav-link" @click="selectMenu('workflow')" style="color: white">
                <img
                  src="@/assets/icon/megaphone.png"
                  alt="กระบวนการทำงาน"
                  class="icon"
                />
                {{ $t("workflows") }}
              </a>
            </li>
            <li class="nav-item" :class="{ active: selectedMenu === 'watchlist' }">
              <a class="nav-link" @click="selectMenu('watchlist')" style="color: white">
                ⚠️ รายการเฝ้าระวัง
              </a>
            </li>
          </ul>

          <div v-if="selectedFile && showPropertiesSection">
            <UserProperties :selectedFile="selectedFile" @fileUpdated="updateFileName" />
          </div>
          <div v-if="selectedFile && showWorkFlowSection">
            <UserWorkflow :selectedFile="selectedFile" />
          </div>
          <div v-if="selectedFile && showWatchlistSection">
            <WatchlistIndex
              :selectedFile="selectedFile"
              :selectedProvinceId="selectedProvinceId"
              :selectedDistrictId="selectedDistrictId"
              :selectedDistrictName="selectedDistrictName"
              :selectedDistrictCamera="selectedDistrictCamera"
            />
          </div>
        </div>
      </div>
    </div>
    <nav class="navbar fixed-bottom background" v-if="hasEditPermission">
      <div class="container-fluid">
        <div class="btn-group dropup" style="margin-left: 10px">
          <button
            type="button"
            class="btn"
            style="color: white"
            @click="handleCreateFileClick"
          >
            <font-awesome-icon
              :icon="['fas', 'plus']"
              :style="{ color: '#5CFF5C', fontWeight: 'bold' }"
            />&nbsp;&nbsp;ปฏิบัติการ
          </button>
        </div>
        <div class="btn-group" role="group" aria-label="ปุ่มลบ">
          <!-- ลบปฏิบัติการ -->
          <button
            v-if="selectedFile"
            type="button"
            class="btn btn-danger btn-sm"
            @click="deleteFile(selectedFile._id)"
            style="background-color: #222222"
          >
            ลบปฏิบัติการ
          </button>
          <span
            v-if="selectedFile"
            class="text-white px-2"
            style="align-self: center; font-weight: bold"
          >
            |
          </span>
          <button
            v-if="selectedDistrictId"
            @click="deleteFolder()"
            type="button"
            class="btn btn-danger btn-sm"
            style="background-color: #222222"
          >
            ลบโฟลเดอร์
          </button>
        </div>
      </div>
    </nav>

    <div v-if="showCopyFolderModal">
      <div
        class="modal fade show d-flex align-items-center justify-content-center"
        style="
          position: fixed;
          top: 30px;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          z-index: 1050;
        "
      >
        <div
          class="modal-dialog modal-dialog-centered"
          style="max-width: 800px; width: 90%"
        >
          <div class="modal-content" style="overflow-y: auto">
            <div class="modal-header">
              <h5 class="modal-title">
                📁 คัดลอกโฟลเดอร์: {{ copyFromDistrict?.district_name }}
              </h5>
              <button type="button" class="close" @click="closeCopyFolderModal">
                <span>&times;</span>
              </button>
            </div>

            <div
              style="
                max-height: 550px;
                overflow-y: auto;
                padding: 10px;
                margin-left: 10px;
              "
            >
              <div style="margin-top: 10px">
                <label class="form-label">ชื่อโฟลเดอร์ใหม่:</label>
                <input
                  v-model="copyFolderName"
                  class="form-control"
                  placeholder="กรอกชื่อโฟลเดอร์ใหม่"
                />
                <span
                  v-if="copyFolderFormSubmitted && !copyFolderName.trim()"
                  style="color: red; font-size: 13px; margin-top: 5px"
                  >*กรุณากรอกชื่อโฟลเดอร์</span
                ><br v-if="copyFolderFormSubmitted && !copyFolderName.trim()" /><span
                  style="color: gray; font-size: 13px; margin-top: 5px"
                  >(โฟลเดอร์นี้จะจำกัดตามสิทธิ์การเข้าถึงแต่ละอำเภอของผู้ใช้งาน)</span
                >
              </div>

              <div>
                <label class="form-label" style="margin-top: 15px"
                  >เลือกอำเภอของกล้องตรวจจับ:</label
                >
                <select v-model="selectedTargetDistrictId" class="form-control">
                  <option disabled value="">กรุณาเลือกอำเภอของกล้องตรวจจับ</option>
                  <optgroup
                    v-for="province in allDistrictOptions"
                    :label="province.name"
                    :key="province.name"
                  >
                    <option
                      v-for="district in province.districts"
                      :key="district.id"
                      :value="district.id"
                    >
                      {{ district.name }}
                    </option>
                  </optgroup>
                </select>
                <span
                  v-if="copyFolderFormSubmitted && !selectedTargetDistrictId"
                  style="color: red; font-size: 13px; margin-top: 5px"
                  >*กรุณาเลือกอำเภอของกล้องตรวจจับ</span
                >
              </div>

              <div>
                <label class="form-label" style="margin-top: 15px"
                  >เลือกปฏิบัติการที่ต้องการคัดลอก:</label
                >
                <div
                  style="
                    max-height: 250px;
                    overflow-y: auto;
                    padding: 10px;
                    border: 1px solid #ccc;
                    border-radius: 5px;
                    background-color: #f9f9f9;
                  "
                >
                  <div style="margin-bottom: 8px">
                    <label class="d-flex align-items-center gap-2">
                      <input
                        type="checkbox"
                        :checked="areAllRulesSelectedInFolder"
                        @change="toggleSelectAllRules"
                      />
                      <span>ทั้งหมด</span>
                    </label>
                  </div>
                  <div
                    v-for="rule in copyFromDistrict.rules"
                    :key="rule._id"
                    class="mb-2"
                  >
                    <label>
                      <input
                        type="checkbox"
                        :value="rule"
                        v-model="selectedRulesToCopyInFolder"
                      />
                      {{ rule.id }} - {{ rule.name }}
                    </label>
                  </div>
                </div>
                <span
                  v-if="
                    copyFolderFormSubmitted && selectedRulesToCopyInFolder.length === 0
                  "
                  style="color: red; font-size: 13px; margin-top: 5px"
                  >*กรุณาเลือกปฏิบัติการที่ต้องการคัดลอก</span
                >
              </div>

              <div style="margin-bottom: 10px">
                <label style="margin-top: 15px">เลือกข้อมูลที่ต้องการคัดลอก:</label>
                <div style="margin-left: 10px">
                  <input
                    type="checkbox"
                    value="all"
                    @change="toggleCopyAll($event, true)"
                  />
                  &nbsp;ทั้งหมด<br />
                  <input type="checkbox" value="properties" v-model="copyFolderOptions" />
                  &nbsp;คุณสมบัติ<br />
                  <input type="checkbox" value="workflow" v-model="copyFolderOptions" />
                  &nbsp;กระบวนการทำงานอัตโนมัติ<br />
                  <input type="checkbox" value="watchlist" v-model="copyFolderOptions" />
                  &nbsp;รายการเฝ้าระวัง
                </div>
                <span
                  v-if="copyFolderFormSubmitted && copyFolderOptions.length === 0"
                  style="color: red; font-size: 13px; margin-top: 5px"
                  >*กรุณาเลือกข้อมูลที่ต้องการคัดลอก</span
                >
              </div>
            </div>

            <div class="modal-footer">
              <button
                style="
                  margin-left: 66%;
                  border-radius: 5px;
                  width: 15%;
                  background-color: #6c757d; /* Dark Gray */
                  color: white;
                  border: none;
                "
                class="btn btn-secondary"
                @click="closeCopyFolderModal"
              >
                ปิด
              </button>
              <button
                style="
                  border-radius: 5px;
                  width: 15%;
                  background-color: #0d6efd;
                  color: white;
                  border: none;
                "
                class="btn btn-primary"
                @click="confirmCopyFolder"
              >
                คัดลอก
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for adding file -->
    <div v-if="showFileModal">
      <div
        class="modal fade show"
        tabindex="-1"
        style="display: block"
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">สร้างปฏิบัติการ</h5>
              <button
                type="button"
                class="close"
                data-dismiss="modal"
                aria-label="Close"
                @click="showFileModal = false"
              >
                <span
                  aria-hidden="true"
                  @click="
                    showFileModal = false;
                    resetFileModal();
                  "
                  >&times;</span
                >
              </button>
            </div>
            <div class="modal-body">
              <label for="id" style="margin-bottom: 5px"> ปฏิบัติการ: </label>
              <input
                class="form-control"
                v-model="newFileName"
                type="text"
                placeholder="กรุณากรอกชื่อปฏิบัติการ"
              />
              <div
                v-if="hasFileNameError"
                style="color: red; font-size: 13px; margin-top: 5px"
              >
                * กรุณากรอกชื่อปฏิบัติการ
              </div>
            </div>

            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-secondary"
                style="
                  margin-left: 66%;
                  border-radius: 5px;
                  width: 15%;
                  background-color: #6c757d; /* Dark Gray */
                  color: white;
                  border: none;
                "
                @click="
                  showFileModal = false;
                  resetFileModal();
                "
              >
                ปิด
              </button>
              <button
                type="button"
                class="btn btn-success"
                style="
                  border-radius: 5px;
                  width: 15%;
                  background-color: #198754; /* Green */
                  color: white;
                  border: none;
                "
                @click="addFile"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import rulesSetup from "./use/crud-rules-index";
export default {
  name: "RulesIndex",
  ...rulesSetup,
};
</script>

<style>
.file-name-cell {
  max-width: 280px;
  /* จำกัดความกว้าง */
  overflow: hidden;
  /* ซ่อนข้อความที่เกิน */
  white-space: nowrap;
  /* ไม่ขึ้นบรรทัดใหม่ */
  text-overflow: ellipsis;
}

.small-dropdown option {
  font-size: 12px;
  padding: 2px 4px;
  line-height: 1.2;
  height: 0px;
  white-space: nowrap;
}

.selected-file {
  background-color: rgba(169, 169, 169, 0.3);
}

.hoverFolder:hover {
  background-color: gray;
  cursor: pointer;
}

.hoverFile:hover {
  background-color: gray;
  cursor: pointer;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%; /* เพิ่มความสูงเต็มหน้าจอ */
  background-color: rgba(0, 0, 0, 0.5); /* พื้นหลังมืด */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050; /* ให้แน่ใจว่า modal แสดงเหนือเนื้อหาทั้งหมด */
}

.close {
  position: absolute;
  top: 5px;
  right: 15px;
  font-size: 30px;
  background-color: white;
  border: none;
  color: black;
  cursor: pointer;
}

.close:hover {
  color: gray;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  padding: 15px;
}

.nav-link {
  border: 2px solid transparent;
}

.nav-link:focus,
.nav-link:active,
.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.3);
  color: #fff;
  outline: none;
  cursor: pointer;
}

.nav-item.active .nav-link {
  background-color: rgba(255, 255, 255, 0.3);
  color: #fff;
}

.container-fluid .btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
  color: #fff;
}

.container-fluid .dropdown-menu li:hover {
  background-color: rgba(0, 123, 255, 0.2);
}

.search-input {
  width: 100%;
  max-width: 430px;
  padding: 8px;
  font-size: 14px;
  /* border-radius: 5px; */
  /* border: 1px solid #ddd; */
}

/* ตั้งค่าสีพื้นหลัง */
.background {
  background-color: #222222;
  /* border-top: 2px solid #444; */
}

/* ปุ่มนำทาง */
.navbar .btn {
  border: none !important;
  background: transparent;
  color: white;
  padding: 10px;
  transition: background 0.3s;
}

.navbar .btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* คลุมทั้งหน้าให้เป็นสีเข้ม */
html,
body,
#app {
  height: 100%;
  background: #222222;
}

/* เอา padding ออกและให้คลุมสูงทั้งหน้า */
.container-fluid {
  padding-left: 0 !important;
  padding-right: 0 !important;
  background: #222222; /* กันโปร่งใส */
  min-height: 100%;
}

.main-container {
  margin-top: 52px;
  display: flex;
  flex-direction: row;
  width: 100%;
  overflow: hidden;
  background: #222222;
}

/* แนะนำคืน style ของ panel (คุณคอมเมนต์ทิ้งไว้) */
.left-panel {
  width: 430px;
  background-color: #222222;
  color: white;
  padding: 10px;
  box-sizing: border-box;
}
.right-panel {
  flex: 1;
  background-color: #222222;
  padding: 20px;
}

body {
  background-color: #222222; /* สีพื้นหลังมืดของหน้า */
  overflow: hidden; /* ป้องกันการเลื่อนหน้าจอในขณะแสดง Swal */
  padding-bottom: 56px; /* ความสูงประมาณของ .navbar.fixed-bottom */
}

/* เมนูด้านบนของ Panel ขวา */
.menu-bar {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  border-bottom: 1px solid gray;
  padding-bottom: 5px;
  margin-bottom: 10px;
}

.nav-item {
  margin: 5px;
}

.nav-link {
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
  padding: 6px 10px;
  text-decoration: none;
  transition: all 0.3s;
}

.nav-link:hover {
  filter: brightness(0.8);
}

/* ไอคอนเมนู */
.icon {
  width: 25px;
  height: 25px;
  margin-bottom: 5px;
  transition: filter 0.3s;
}

.icon:hover {
  filter: brightness(0.7);
}

/* ปุ่มบันทึก */
.btn-save {
  border-radius: 15px;
  padding: 10px;
  font-size: 16px;
  font-weight: bold;
  background-color: #bfc7a7;
  color: white;
  border: none;
  transition: background-color 0.3s, transform 0.2s;
}

.btn-save:hover {
  background-color: #7d98;
}

.btn-save:active {
  transform: scale(1);
}

/* ปุ่มลบ */
.btn-delete {
  background-color: #dc3545;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 10px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.2s ease;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-delete:hover {
  background-color: #c82333;
}

/* Responsive Design */
@media (max-width: 768px) {
  .nav-link {
    font-size: 12px;
    padding: 4px 8px;
  }

  .icon {
    width: 20px;
    height: 20px;
  }

  .left-panel {
    width: 100%;
  }
}

.left-box::-webkit-scrollbar {
  width: 5px;
}

.left-box::-webkit-scrollbar-track {
  background: #606060;
}

.left-box::-webkit-scrollbar-thumb {
  background-color: #222222;
  border-radius: 4px;
}

.left-box::-webkit-scrollbar-thumb:hover {
  background-color: #606060;
}

.nav-link {
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: white;
  padding: 6px 10px;
  text-decoration: none;
  transition: all 0.3s;
  border-radius: 5px;
  /* <-- ใส่ border-radius ทั่วไป */
}

.nav-link:hover {
  filter: brightness(0.8);
  background-color: rgba(255, 255, 255, 0.2);
  /* หรือสีตามต้องการ */
}

.selected-folder {
  background-color: rgba(255, 255, 255, 0.15);
  border-left: 4px solid yellow;
  border-top: 2px solid #484848;
  border-bottom: 2px solid #484848;
  padding-left: 6px;
}

.hoverFolder {
  transition: background-color 0.3s;
}
</style>
