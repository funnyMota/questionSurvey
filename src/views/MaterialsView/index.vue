<template>
  <Header :is-editor="false" />
  <div>
    <h1 class="font-weight-100 text-center m0 p0">组件市场</h1>
    <div class="container mc flex">
      <nav class="category mc">
        <Router-link to="/select-group" class="category-item">
          <el-icon>
            <CircleCheck />
          </el-icon>
          <div>选择</div>
        </Router-link>
        <Router-link to="/input-group" class="category-item" style="pointer-events: none;">
          <el-icon>
            <Files />
          </el-icon>
          <div>文本输入</div>
        </Router-link>
        <Router-link to="/advanced-group" class="category-item" style="pointer-events: none;">
          <el-icon>
            <EditPen />
          </el-icon>
          <div>高级题型</div>
        </Router-link>
        <Router-link to="/note-group" class="category-item">
          <el-icon>
            <ChatLineSquare />
          </el-icon>
          <div>备注说明</div>
        </Router-link>
        <Router-link to="/personal-info-group" class="category-item">
          <el-icon>
            <User />
          </el-icon>
          <div>个人信息</div>
        </Router-link>
        <Router-link to="/concat-group" class="category-item" style="pointer-events: none;">
          <el-icon>
            <Message />
          </el-icon>
          <div>联系方式</div>
        </Router-link>
      </nav>
      <div class="coms">
        <RouterView />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import Header from '@/components/Common/Header.vue'
import {
  CircleCheck,
  Files,
  EditPen,
  ChatLineSquare,
  User,
  Message,
} from '@element-plus/icons-vue';
defineOptions({
  name: 'MaterialsView'
})
</script>
<style scoped lang="scss">
h1 {
  height: 50px;
  margin: 20px 0;
}

.container {
  width: 1180px;
  height: 600px;
}

.category {
  width: 70px;
  height: 100%;

  >.category-item {
    width: 70px;
    height: 70px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-bottom: 10px;
    text-align: center;
    text-decoration: none;
    font-size: var(--font-size-base);
    color: var(--white);
    border-top-left-radius: var(--border-radius-lg);
    border-bottom-left-radius: var(--border-radius-lg);
  }

  @for $i from 1 through 4 {
    .category-item:nth-child(4n + #{$i}) {
      @if $i ==1 {
        background-color: var(--primary-color);
      }

      @else if $i ==2 {
        background-color: var(--success-color);
      }

      @else if $i ==3 {
        background-color: var(--warning-color);
      }

      @else if $i ==4 {
        background-color: var(--error-color);
      }
    }
  }
}

.coms {
  width: calc(1180px - 60px);
  height: 100%;
}

@media (max-width: 600px) {
  h1 {
    height: auto;
    margin: 16px 0;
    font-size: 24px;
    line-height: 1.5;
  }

  .container {
    box-sizing: border-box;
    flex-direction: column;
    width: 100%;
    height: auto;
    padding: 0 12px 12px;
  }

  .category {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: auto;
    margin-bottom: 12px;

    >.category-item {
      flex: 0 0 70px;
      height: 64px;
      margin-bottom: 0;
      border-radius: var(--border-radius-lg);
    }
  }

  .coms {
    width: 100%;
    min-width: 0;
    height: auto;
  }
}
</style>