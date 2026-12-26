<script setup>
import MainMenu from './components/MainMenu.vue'
import { useUiStore } from '@/stores/uiStore'
import { API_BASE_URL } from '@/services/api'

const uiStore = useUiStore()
const swaggerUrl = `${API_BASE_URL}/api-docs`
</script>

<template>
  <div class="app-shell d-flex flex-column min-vh-100">
    <MainMenu />

    <main class="flex-grow-1 pb-5">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="tech-footer mt-auto py-4">
      <div class="container">
        <div class="row gy-3 align-items-center justify-content-between">
          <div class="col-md-6">
            <div class="d-flex align-items-center gap-2 mb-1">
              <span class="badge badge-type font-mono">KUSHOP TECH</span>
              <span class="fw-semibold text-main">Technology &amp; Gaming Gear E-Commerce</span>
            </div>
            <p class="text-muted-tech small mb-0">
              ศูนย์รวมอุปกรณ์คอมพิวเตอร์ ฮาร์ดแวร์ เกมมิ่งเกียร์ และสมาร์ทดีไวซ์ครบวงจร
            </p>
          </div>
          <div class="col-md-6 text-md-end">
            <div class="d-flex flex-wrap gap-3 justify-content-md-end small text-muted-tech">
              <router-link to="/" class="footer-link">หน้าแรก</router-link>
              <router-link to="/product" class="footer-link">สินค้าทั้งหมด</router-link>
              <router-link to="/orders" class="footer-link">ประวัติการซื้อ</router-link>
              <a :href="swaggerUrl" target="_blank" rel="noopener" class="footer-link">
                <i class="bi bi-file-earmark-code"></i> เอกสาร API
              </a>
            </div>
            <div class="text-muted-tech small mt-1 opacity-75">
              &copy; {{ new Date().getFullYear() }} KUSHOP TECH. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>

    <!-- Global Toast Notifications -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 2000;">
      <div v-for="t in uiStore.toasts" :key="t.id"
        class="tech-toast mb-2 d-flex align-items-center justify-content-between gap-3 px-3 py-2 rounded-3 shadow"
        :class="`toast-${t.type}`" role="status">
        <div class="d-flex align-items-center gap-2">
          <i class="bi" :class="{
            'bi-check-circle-fill text-success-tech': t.type === 'success',
            'bi-exclamation-triangle-fill text-error-tech': t.type === 'error',
            'bi-info-circle-fill text-cyan': t.type === 'info' || !t.type,
          }"></i>
          <span class="small fw-medium">{{ t.message }}</span>
        </div>
        <button type="button" class="btn-close btn-close-white btn-sm opacity-75" aria-label="Close"
          @click="uiStore.removeToast(t.id)"></button>
      </div>
    </div>

    <!-- Global Confirmation Dialog Modal -->
    <div v-if="uiStore.confirmState.open" class="modal-backdrop-tech" @click.self="uiStore.handleConfirm(false)">
      <div class="tech-card p-4 shadow-lg modal-dialog-tech" role="dialog" aria-modal="true">
        <div class="d-flex align-items-center gap-2 mb-2">
          <i class="bi fs-4"
            :class="uiStore.confirmState.variant === 'danger' ? 'bi-exclamation-octagon-fill text-error-tech' : 'bi-question-circle-fill text-cyan'"></i>
          <h5 class="mb-0 fw-bold text-main">{{ uiStore.confirmState.title }}</h5>
        </div>
        <p class="text-muted-tech mb-4">{{ uiStore.confirmState.message }}</p>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn-tech-outline" @click="uiStore.handleConfirm(false)">
            {{ uiStore.confirmState.cancelText }}
          </button>
          <button type="button"
            :class="uiStore.confirmState.variant === 'danger' ? 'btn-tech-danger' : 'btn-tech-primary'"
            @click="uiStore.handleConfirm(true)">
            {{ uiStore.confirmState.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tech-footer {
  background-color: #181B21;
  border-top: 1px solid #2B303B;
}

.footer-link {
  color: #9CA3AF;
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-link:hover {
  color: #00C2FF;
}

.tech-toast {
  background-color: #181B21;
  border: 1px solid #2B303B;
  color: #F5F7FA;
  min-width: 280px;
  max-width: 420px;
}

.toast-success {
  border-left: 4px solid #22C55E;
}

.toast-error {
  border-left: 4px solid #EF4444;
}

.toast-info {
  border-left: 4px solid #00C2FF;
}

.modal-backdrop-tech {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 17, 21, 0.78);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2050;
  padding: 1rem;
}

.modal-dialog-tech {
  width: 100%;
  max-width: 440px;
  border: 1px solid #2B303B;
}
</style>
