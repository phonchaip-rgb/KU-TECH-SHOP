<template>
  <div class="container py-5">
    <div class="row justify-content-center align-items-center g-4">
      <div class="col-lg-5 col-md-6 text-center d-none d-md-block">
        <div class="tech-card p-4">
          <img src="../assets/LogoSRC.png" alt="KUSHOP Logo" class="img-fluid mb-3" style="max-height: 220px;" />
          <h4 class="fw-bold text-main mb-1">KUSHOP <span class="text-cyan">TECH</span></h4>
          <p class="text-muted-tech small mb-0">
            ระบบร้านค้าอุปกรณ์ไอทีและเกมมิ่งเกียร์ครบวงจร พร้อมระบบจัดการตะกร้าและคำสั่งซื้อแบบเรียลไทม์
          </p>
        </div>
      </div>

      <div class="col-lg-5 col-md-6">
        <div class="tech-card p-4 p-lg-5">
          <div class="mb-4">
            <span class="badge-tech badge-type font-mono mb-2">AUTHENTICATION</span>
            <h3 class="fw-bold text-main mb-1">เข้าสู่ระบบบัญชีสมาชิก</h3>
            <p class="text-muted-tech small mb-0">กรอกอีเมลและรหัสผ่านของคุณเพื่อเข้าใช้งานระบบ</p>
          </div>

          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label for="loginName" class="form-label small text-muted-tech">อีเมล</label>
              <div class="input-group">
                <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                  <i class="bi bi-envelope"></i>
                </span>
                <input id="loginName" v-model.trim="loginName" type="email" class="form-control" autocomplete="username"
                  required autofocus placeholder="name@example.com" />
              </div>
            </div>

            <div class="mb-4">
              <label for="password" class="form-label small text-muted-tech">รหัสผ่าน</label>
              <div class="input-group">
                <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                  <i class="bi bi-lock"></i>
                </span>
                <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" class="form-control"
                  autocomplete="current-password" required placeholder="กรอกรหัสผ่านของคุณ" />
                <button type="button" class="btn btn-outline-secondary text-muted-tech" style="border-color: #2B303B;"
                  @click="showPassword = !showPassword">
                  <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                </button>
              </div>
            </div>

            <div v-if="message" class="mb-3 p-3 rounded-3 small"
              :class="login ? 'alert-tech-success' : 'alert-tech-error'">
              <i class="bi me-1" :class="login ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
              {{ message }}
            </div>

            <button type="submit" class="btn-tech-primary w-100 py-2 mb-3" :disabled="submitting">
              <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
              <i v-else class="bi bi-box-arrow-in-right"></i>
              <span>{{ submitting ? 'กำลังตรวจสอบข้อมูล...' : 'เข้าสู่ระบบ' }}</span>
            </button>

            <div class="text-center small text-muted-tech">
              ยังไม่มีบัญชีสมาชิก?
              <router-link to="/register" class="text-cyan text-decoration-none fw-semibold ms-1">
                ลงทะเบียนสมาชิกใหม่
              </router-link>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import api from '@/services/api'

const authStore = useAuthStore()
const cartStore = useCartStore()
const uiStore = useUiStore()
const router = useRouter()
const route = useRoute()

const loginName = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const login = ref(null)
const message = ref(null)

onMounted(async () => {
  await authStore.fetchMember()
  if (authStore.isLogin) {
    router.push(route.query.redirect || '/pagemember')
  }
})

const handleSubmit = async () => {
  submitting.value = true
  message.value = null
  try {
    const response = await api.post('/members/login', {
      loginName: loginName.value,
      password: password.value,
    })
    login.value = response.data?.login
    message.value = response.data?.message

    if (login.value) {
      authStore.login(response.data?.member)
      await authStore.fetchMember()
      await cartStore.syncCart()
      uiStore.showToast('เข้าสู่ระบบสำเร็จ', 'success')
      const target = route.query.redirect || (authStore.isAdmin ? '/admin' : '/pagemember')
      router.push(String(target))
    }
  } catch (err) {
    login.value = false
    message.value = err.response?.data?.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.alert-tech-success {
  background-color: rgba(34, 197, 94, 0.14);
  border: 1px solid #22C55E;
  color: #4ADE80;
}

.alert-tech-error {
  background-color: rgba(239, 68, 68, 0.14);
  border: 1px solid #EF4444;
  color: #FCA5A5;
}
</style>
