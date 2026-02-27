<template>
  <ul class="nav background">
    <li class="nav-item" style="margin-top: 7px">
      <router-link
        class="nav-link"
        :to="{ path: '/admin', query: $route.query }"
        style="color: white; font-family: Sarabun, sans-serif"
      >
        {{ $t("rules") }}
      </router-link>
    </li>
    <!-- <li class="nav-item" style="margin-top: 7px">
      <router-link
        class="nav-link"
        :to="{ path: '/admin', query: $route.query }"
        style="color: white"
      >
        {{ $t("watchlist") }}
      </router-link>
    </li> -->
    <li class="nav-item" style="margin-top: 7px">
      <router-link
        class="nav-link"
        :to="{ path: '/admin/Report', query: $route.query }"
        style="color: white; font-family: Sarabun, sans-serif"
      >
        {{ $t("report") }}
      </router-link>
    </li>
  </ul>
  <router-view />
</template>

<script>
import { useI18n } from "vue-i18n";
import { onMounted } from "vue";
export default {
  name: "DashboardAdmin",
  setup() {
    const { locale } = useI18n();

    // Composition API lifecycle
    onMounted(() => {
      document.title = "ตั้งค่าเหตุการณ์";
    });

    return { locale };
  },
};
</script>

<style scoped>
.background {
  background-color: #2b2b2b;
  height: 56px;
  border-bottom: 2px solid #444;
}

.nav-link.router-link-exact-active {
  background-color: #444;
  color: white !important;
  border-radius: 6px;
}
.nav-link:hover {
  background-color: #333;
  color: white !important;
  border-radius: 6px;
  transition: background-color 0.2s ease;
}
</style>
