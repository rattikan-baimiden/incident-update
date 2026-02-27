import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index";
import "./assets/style.css";
import i18n from './i18n';
import '@/assets/fonts/THSarabunNew';
import '@/assets/fonts/THSarabunNew-Bold';

import { VueFlow } from "@vue-flow/core";

import "@vue-flow/core/dist/style.css";
// import 'bootstrap/dist/css/bootstrap.css';
// import 'bootstrap/dist/js/bootstrap.bundle.js';
// import "bootstrap"

import "bootstrap/dist/css/bootstrap.min.css";

import "bootstrap";

import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import { faCopy as farCopy } from "@fortawesome/free-regular-svg-icons";
import { faPaste as farPaste } from "@fortawesome/free-regular-svg-icons";
import {
  faFolder,
  faPlus,
  faCaretRight,
  faCaretDown,
  faFloppyDisk,
  faArrowRotateLeft,
  faFileArrowDown,
  faFileImport,
  faChartColumn,
  faTableCells,
  faCopy,
  faPaste
} from "@fortawesome/free-solid-svg-icons";

library.add(
  faPlus,
  faFolder,
  faCaretRight,
  faCaretDown,
  faFloppyDisk,
  faArrowRotateLeft,
  faFileArrowDown,
  faFileImport,
  faChartColumn,
  faTableCells,
  faCopy,
  farCopy,
  faPaste,
  farPaste
);

createApp(App)
  .use(router)
  .use(i18n)
  .component("VueFlow", VueFlow)
  .component("font-awesome-icon", FontAwesomeIcon)
  .mount("#app");