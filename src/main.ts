import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

//引入element-plus
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

//引入fontawesome
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { fas } from '@fortawesome/free-solid-svg-icons'
library.add(fas)

//引入样式
import './assets/css/index.scss'



const app = createApp(App)
app.component('font-awesome-icon', FontAwesomeIcon)

app.use(ElementPlus,{
  locale:zhCn
})
app.use(createPinia())
app.use(router)


app.mount('#app')
