<template>
  <div style="font-family: Sarabun, sans-serif; font-size: 16px">
    <div class="search-bar">
      <input
        v-if="hasEditPermission"
        v-model="searchQuery"
        type="text"
        placeholder="ค้นหา..."
        class="search-input"
      />
    </div>
    <div class="app">
      <div class="sidebar" v-if="hasEditPermission">
        <div v-for="items in filteredItems" :key="items">
          <div
            v-for="item in items.filter((i) => i.name !== 'Start')"
            :key="item.id"
            class="sidebar-item"
            :draggable="true"
            @dragstart="handleDragStart(item, $event)"
          >
            <div v-if="item.name === 'Close Incident'">ปิดเหตุการณ์</div>
            <div v-else-if="item.name === 'Send an line'">ส่งไลน์</div>
            <div v-else-if="item.name === 'Procedure'">ขั้นตอนการดำเนินการ</div>
            <!-- {{ item.name }} -->
          </div>
        </div>
      </div>

      <div
        @dragover.prevent
        @drop="handleDrop"
        :class="hasEditPermission ? 'container' : ''"
        :style="
          !hasEditPermission
            ? {
                marginTop: '0px',
                marginLeft: '0px',
                width: 'calc(100% - 0px)',
                overflow: 'hidden',
                backgroundColor: '#393939',
              }
            : {}
        "
      >
        <div class="btn-group" role="group">
          <button
            v-if="hasEditPermission"
            type="button"
            class="btn"
            @click="clearAllNodes"
          >
            ลบ
          </button>
          <button
            v-if="hasEditPermission"
            type="button"
            class="btn"
            @click="saveWorkflow"
          >
            บันทึก
          </button>
          <button
            v-if="hasEditPermission"
            type="button"
            class="btn"
            @click="exportWorkflow"
          >
            ส่งออก
          </button>

          <input
            type="file"
            ref="importInput"
            style="display: none"
            @change="importWorkflow"
          />
          <button
            v-if="hasEditPermission"
            type="button"
            class="btn"
            @click="triggerImport"
          >
            นำเข้า
          </button>
        </div>

        <!-- <VueFlow
          v-if="edges.length && nodes.length"
          :nodes="nodes"
          :edges="edges"
          :zoom="zoom"
          :center="center"
          :allowMultipleEdges="true"
          @connect="handleConnect"
          @nodeClick="handleNodeClick"
          @contextmenu="handleNodeRightClick"
          @nodeDragStop="onNodeDragStop"
          @nodeMouseUp="onNodeMouseUp"
        > -->

        <VueFlow
          v-model:nodes="nodes"
          v-model:edges="edges"
          :zoom-on-scroll="false"
          class="workflow-canvas"
          :nodes="nodes"
          :edges="edges"
          :zoom="zoom"
          :center="center"
          @connect="handleConnect"
          @nodeClick="handleNodeClick"
          @contextmenu="handleNodeRightClick"
          @nodeDragStop="onNodeDragStop"
          @nodeMouseUp="onNodeMouseUp"
        >
        </VueFlow>
      </div>
    </div>
    <div
      v-if="
        selectedNode?.data?.originalId === '1' && selectedNode?.data?.label !== 'Start'
      "
    >
      <LineModel
        :isModalOpen="isModalOpen"
        :selectedNode="selectedNode"
        :workflowData="selectedNode?.data"
        :workflowDataNode="selectedNode?.data"
        @close-modal="closeModal"
        @save="saveNodeData"
      />
    </div>
    <div v-if="selectedNode?.data?.originalId === '6'">
      <ProcedureModal
        :isModalOpen="isModalOpen"
        :selectedNode="selectedNode"
        :workflowData="selectedNode?.data"
        @close-modal="closeModal"
        @save="saveNodeData"
        :selectedFile="selectedFile"
        @updateProcedureId="updateProcedureId"
        @update-node-detail="handleUpdateNodeDetail"
      />
    </div>
  </div>
</template>

<script>
import workflowSetup from "./use/crud-workflow";
export default {
  name: "UserWorkflow",
  ...workflowSetup,
};
</script>

<style scoped>
.btn-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
  position: absolute;
  top: 10px;
  right: 20px;
  z-index: 10;
}

.btn {
  background-color: #2e2e2e; /* สีพื้นเทาเข้มแบบเรียบ */
  color: #ffffff; /* สีตัวอักษรขาว */
  border: 1px solid #444; /* เส้นขอบบางๆ สีเข้ม */
  border-radius: 0;
  padding: 8px 14px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;
  width: 100px; /* กำหนดขนาดปุ่มเท่ากัน */
  text-align: center;
}

.btn:hover {
  background-color: #3a3a3a; /* เปลี่ยนเล็กน้อยตอน hover */
}

.btn:active {
  background-color: #222; /* ตอนกดปุ่ม */
}

.btn:focus {
  outline: none;
}

.app {
  display: flex;
  height: 70vh;
  margin-top: -14px;
}
.sidebar {
  width: 300px;
  background-color: #484848;
  padding: 10px;
  overflow-y: auto;
  /* border-radius: 5px; */
}
.search-bar {
  margin-bottom: 15px;
}
.search-input {
  width: 100%;
  max-width: 300px;
  padding: 8px;
  font-size: 14px;
  /* border-radius: 5px; */
  /* border: 1px solid #ddd; */
}
.category {
  margin-bottom: 20px;
  margin-left: 15px;
  color: white;
  font-size: 14px;
}
.sidebar-item {
  padding: 8px;
  margin: 5px 0;
  /* border-radius: 4px; */
  cursor: grab;
  text-align: left;
  margin-left: 5px;
  margin-right: 5px;
  color: white;
  font-size: 14px;
  margin-bottom: -8px;
}
.sidebar-item:hover {
  background-color: #d1d1d1;
  color: black;
}
.container {
  flex: 1;
  background-color: #393939;
  position: relative;
  /* border-left: 1px solid #393939; */
  /* border-radius: 10px; */
  margin-top: -40px;
}
.btn:disabled {
  background-color: #6c757d; /* สีเทา */
  color: #222222;
  /* cursor: not-allowed; */
  opacity: 0; /* ปรับให้ชัดเจน ไม่ซีด */
}
</style>
