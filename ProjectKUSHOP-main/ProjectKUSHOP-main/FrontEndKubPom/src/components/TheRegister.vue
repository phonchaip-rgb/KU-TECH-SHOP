<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-6 col-md-8 col-sm-12">
        <div class="tech-card p-4 p-lg-5">
          <div class="mb-4">
            <span class="badge-tech badge-type font-mono mb-2">MEMBER REGISTRATION</span>
            <h2 class="fw-bold text-main mb-1">สมัครสมาชิกใหม่</h2>
            <p class="text-muted-tech small mb-0">
              สร้างบัญชีสมาชิกเพื่อเลือกซื้อสินค้าเทคโนโลยีและติดตามประวัติคำสั่งซื้อของคุณ
            </p>
          </div>

          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label for="memEmail" class="form-label small text-muted-tech">อีเมล</label>
              <div class="input-group">
                <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                  <i class="bi bi-envelope"></i>
                </span>
                <input id="memEmail" v-model.trim="memEmail" type="email" class="form-control" autocomplete="off"
                  required placeholder="example@domain.com" />
              </div>
            </div>

            <div class="mb-3">
              <label for="memName" class="form-label small text-muted-tech">ชื่อผู้ใช้ / ชื่อ-นามสกุล</label>
              <div class="input-group">
                <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                  <i class="bi bi-person"></i>
                </span>
                <input id="memName" v-model.trim="memName" type="text" class="form-control" autocomplete="off" required
                  placeholder="ระบุชื่อของคุณ" />
              </div>
            </div>

            <div class="mb-4">
              <label for="password" class="form-label small text-muted-tech">
                รหัสผ่านอย่างน้อย 8 ตัวอักษร
              </label>
              <div class="input-group">
                <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                  <i class="bi bi-key"></i>
                </span>
                <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" class="form-control"
                  autocomplete="new-password" minlength="8" required placeholder="อย่างน้อย 8 ตัวอักษร" />
                <button type="button" class="btn btn-outline-secondary text-muted-tech" style="border-color: #2B303B;"
                  @click="showPassword = !showPassword">
                  <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                </button>
              </div>
            </div>

            <div v-if="message" class="mb-3 p-3 rounded-3 small"
              :class="regist ? 'alert-tech-success' : 'alert-tech-error'">
              <i class="bi me-1" :class="regist ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
              {{ message }}
            </div>

            <button type="submit" class="btn-tech-primary w-100 py-2 mb-3" :disabled="submitting">
              <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
              <i v-else class="bi bi-person-check-fill"></i>
              <span>{{ submitting ? 'กำลังบันทึกข้อมูล...' : 'ยืนยันการลงทะเบียน' }}</span>
            </button>

            <div class="text-center small text-muted-tech">
              มีบัญชีสมาชิกอยู่แล้ว?
              <router-link to="/login" class="text-cyan text-decoration-none fw-semibold ms-1">
                เข้าสู่ระบบที่นี่
              </router-link>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import { useUiStore } from '@/stores/uiStore'

const router = useRouter()
const uiStore = useUiStore()

const memEmail = ref('')
const memName = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const regist = ref(null)
const message = ref(null)

const handleSubmit = async () => {
  if (String(password.value).length < 8) {
    regist.value = false
    message.value = 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร'
    return
  }

  submitting.value = true
  message.value = null
  try {
    const response = await api.post('/members', {
      memEmail: memEmail.value,
      memName: memName.value,
      password: password.value,
    })
    regist.value = response.data?.regist
    message.value = response.data?.message || 'ลงทะเบียนสำเร็จ'
    if (regist.value) {
      uiStore.showToast('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ', 'success')
      setTimeout(() => {
        router.push('/login')
      }, 1200)
    }
  } catch (err) {
    regist.value = false
    message.value = err.response?.data?.message || 'ลงทะเบียนไม่สำเร็จ กรุณาตรวจสอบข้อมูล'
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
