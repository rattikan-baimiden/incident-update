import { createRouter, createWebHistory } from 'vue-router';
import RulesIndex from '../views/admin/rules/RulesIndex.vue'
import WatchlistIndex from '../views/admin/rules/Watchlist.vue'
import DashboardAdmin from '../views/admin/Dashboard/Dashboard.vue'
import Report from '@/views/admin/rules/Report.vue';

const routes = [
  {
    path: '/admin',
    component: DashboardAdmin,
    children: [
      {
        path: '', // เมื่อเข้ามาที่ /admin จะโหลด Rules
        component: RulesIndex
      },
      {
        path: 'WatchlistIndex', // เมื่อเข้ามาที่ /admin จะโหลด Rules
        component: WatchlistIndex
      },
      {
        path: 'Report',
        component: Report
      }
    ]
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
