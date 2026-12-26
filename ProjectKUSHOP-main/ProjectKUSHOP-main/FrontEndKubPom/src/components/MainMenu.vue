<template>
  <nav class="navbar navbar-expand-lg tech-navbar sticky-top">
    <div class="container-fluid px-3 px-xl-5">
      <router-link to="/" class="navbar-brand d-flex align-items-center gap-2 text-decoration-none text-nowrap me-3">
        <div class="brand-icon d-flex align-items-center justify-content-center">
          <i class="bi bi-cpu-fill text-cyan fs-5"></i>
        </div>
        <div>
          <span class="fw-bold text-main tracking-tight">KUSHOP</span>
          <span class="text-cyan fw-bold ms-1">TECH</span>
        </div>
      </router-link>

      <button class="navbar-toggler border-secondary" type="button" data-bs-toggle="collapse"
        data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarNav">
        <!-- Quick Search Bar -->
        <form class="d-flex my-2 my-lg-0 me-lg-3 flex-grow-1" style="max-width: 320px;"
          @submit.prevent="handleQuickSearch">
          <div class="input-group input-group-sm">
            <span class="input-group-text bg-transparent border-end-0 text-muted-tech" style="border-color: #2B303B;">
              <i class="bi bi-search"></i>
            </span>
            <input v-model.trim="quickQuery" type="search" class="form-control border-start-0 ps-0"
              placeholder="ค้นหาสินค้าเทคโนโลยี..." aria-label="ค้นหาสินค้า" />
          </div>
        </form>

        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1 flex-nowrap">
          <li class="nav-item">
            <router-link to="/" class="nav-link px-2 px-xl-3 text-nowrap" active-class="active-nav">
              <i class="bi bi-house-door me-1"></i>หน้าแรก
            </router-link>
          </li>
          <li class="nav-item">
            <router-link to="/product" class="nav-link px-2 px-xl-3 text-nowrap" active-class="active-nav">
              <i class="bi bi-grid me-1"></i>สินค้าทั้งหมด
            </router-link>
          </li>

          <li v-if="authStore.isLogin" class="nav-item">
            <router-link to="/orders" class="nav-link px-2 px-xl-3 text-nowrap" active-class="active-nav">
              <i class="bi bi-receipt me-1"></i>ประวัติการซื้อ
            </router-link>
          </li>

          <li v-if="authStore.isAdmin" class="nav-item">
            <router-link to="/admin" class="nav-link px-2 px-xl-3 text-cyan fw-semibold text-nowrap"
              active-class="active-nav">
              <i class="bi bi-shield-lock-fill me-1"></i>จัดการระบบ
            </router-link>
          </li>

          <li v-if="authStore.isLogin" class="nav-item mx-lg-1 my-1 my-lg-0 text-nowrap">
            <CartInfo />
          </li>

          <li v-if="authStore.isLogin" class="nav-item">
            <router-link to="/pagemember" class="nav-link px-2 px-xl-3 d-flex align-items-center gap-2 text-nowrap"
              active-class="active-nav">
              <i class="bi bi-person-circle text-primary-blue"></i>
              <span class="fw-semibold">{{ authStore.memName || authStore.memEmail }}</span>
              <span v-if="authStore.isAdmin" class="badge badge-type font-mono">ADMIN</span>
            </router-link>
          </li>

          <li v-if="authStore.isLogin" class="nav-item ms-lg-1">
            <button type="button" class="btn-tech-outline btn-sm py-1 px-3 text-nowrap" @click="memLogout">
              <i class="bi bi-box-arrow-right text-error-tech"></i>
              <span>ออกจากระบบ</span>
            </button>
          </li>

          <li v-if="!authStore.isLogin" class="nav-item d-flex gap-2 ms-lg-2 mt-2 mt-lg-0">
            <router-link to="/login" class="btn-tech-outline py-1 px-3 text-nowrap">
              <i class="bi bi-box-arrow-in-right"></i> เข้าสู่ระบบ
            </router-link>
            <router-link to="/register" class="btn-tech-primary py-1 px-3 text-nowrap">
              <i class="bi bi-person-plus"></i> สมัครสมาชิก
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import CartInfo from './CartInfo.vue'

const authStore = useAuthStore()
const cartStore = useCartStore()
const uiStore = useUiStore()
const router = useRouter()
const quickQuery = ref('')

watch(
  () => authStore.isLogin,
  async () => {
    await authStore.fetchMember()
    if (authStore.isLogin) {
      await cartStore.syncCart()
    } else {
      cartStore.resetCart()
    }
  }
)

onMounted(async () => {
  await authStore.fetchMember()
  if (authStore.isLogin) {
    await cartStore.syncCart()
  }
})

const handleQuickSearch = () => {
  router.push({
    path: '/product',
    query: quickQuery.value ? { search: quickQuery.value } : {},
  })
}

const memLogout = async () => {
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันการออกจากระบบ',
    message: 'คุณต้องการออกจากระบบใช่หรือไม่?',
    confirmText: 'ออกจากระบบ',
    cancelText: 'ยกเลิก',
    variant: 'danger',
  })
  if (!confirmed) return

  try {
    await api.get('/members/logout')
    authStore.logout()
    cartStore.resetCart()
    uiStore.showToast('ออกจากระบบเรียบร้อยแล้ว', 'info')
    router.push('/')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'เกิดข้อผิดพลาดในการออกจากระบบ', 'error')
  }
}
</script>

<style scoped>
.tech-navbar {
  background-color: rgba(24, 27, 33, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #2B303B;
  padding-top: 0.6rem;
  padding-bottom: 0.6rem;
}

.brand-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background-color: #202530;
  border: 1px solid #2B303B;
}

.nav-link {
  color: #9CA3AF !important;
  font-weight: 500;
  font-size: 0.9rem;
  border-radius: 8px;
  white-space: nowrap;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.nav-link:hover {
  color: #F5F7FA !important;
  background-color: rgba(32, 37, 48, 0.6);
}

.active-nav {
  color: #00C2FF !important;
  background-color: rgba(0, 194, 255, 0.08);
}
</style>
