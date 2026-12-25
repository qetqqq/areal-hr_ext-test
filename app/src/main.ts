import { createApp } from 'vue';
import { Quasar } from 'quasar';
import {
  QBanner,
  QBtn,
  QHeader,
  QInput,
  QItem,
  QItemLabel,
  QItemSection,
  QList,
  QLayout,
  QPage,
  QPageContainer,
  QSelect,
  QSeparator,
  QTab,
  QTabs,
  QToolbar,
  QToolbarTitle,
} from 'quasar';
import 'quasar/src/css/index.sass';
import '@quasar/extras/material-icons/material-icons.css';
import App from './App.vue';

createApp(App).use(Quasar, {
  config: {},
  components: {
    QBanner,
    QBtn,
    QHeader,
    QInput,
    QItem,
    QItemLabel,
    QItemSection,
    QList,
    QLayout,
    QPage,
    QPageContainer,
    QSelect,
    QSeparator,
    QTab,
    QTabs,
    QToolbar,
    QToolbarTitle,
  },
}).mount('#app');
