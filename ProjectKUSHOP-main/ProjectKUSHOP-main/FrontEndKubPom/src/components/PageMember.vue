<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
      <div>
        <h2 class="fw-bold text-main mb-1">
          <i class="bi bi-person-badge text-cyan me-2"></i>โปรไฟล์
        </h2>
        <p class="text-muted-tech small mb-0">จัดการข้อมูลส่วนตัว รูปโปรไฟล์ รหัสผ่าน และเข้าดูประวัติการสั่งซื้อ</p>
      </div>
      <div class="d-flex gap-2">
        <router-link to="/orders" class="btn-tech-cyan">
          <i class="bi bi-receipt"></i> ประวัติการสั่งซื้อของฉัน
        </router-link>
        <router-link v-if="authStore.isAdmin" to="/admin" class="btn-tech-primary">
          <i class="bi bi-shield-lock"></i> ไปหน้าจัดการระบบ
        </router-link>
      </div>
    </div>

    <div class="row g-4">
      <!-- Left: Profile Avatar & Overview -->
      <div class="col-lg-4">
        <div class="tech-card p-4 text-center h-100">
          <div class="avatar-box mx-auto mb-3">
            <img :src="avatarUrl" :alt="memEmail" class="rounded-circle border"
              style="width: 140px; height: 140px; object-fit: cover; border-color: #00C2FF !important;"
              @error="onAvatarError" />
          </div>

          <h4 class="fw-bold text-main mb-1">{{ memName }}</h4>
          <p class="text-muted-tech font-mono small mb-2">{{ memEmail }}</p>

          <div class="d-flex justify-content-center gap-2 mb-4">
            <span class="badge-tech badge-type">
              {{ Number(dutyId) === 1 ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป' }}
            </span>
            <span class="badge-tech badge-stock-ok">
              {{ member?.memStatus || 'active' }}
            </span>
          </div>

          <!-- Upload Profile Image Form -->
          <form class="text-start border-top pt-3" style="border-color: #2B303B !important;"
            @submit.prevent="uploadFile">
            <label for="formFile" class="form-label small text-muted-tech">อัปโหลดรูปโปรไฟล์ใหม่</label>
            <input id="formFile" class="form-control form-control-sm mb-2" type="file"
              accept="image/jpeg,image/png,image/webp" required @change="onFileChange" />
            <button class="btn-tech-outline w-100 btn-sm py-2" type="submit" :disabled="uploading">
              <span v-if="uploading" class="spinner-border spinner-border-sm"></span>
              <i v-else class="bi bi-cloud-arrow-up"></i>
              <span>{{ uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปโปรไฟล์' }}</span>
            </button>
          </form>

          <div v-if="fileMessage" class="mt-3 small p-2 rounded"
            :class="uploadSuccess ? 'text-success-tech' : 'text-error-tech'">
            {{ fileMessage }}
          </div>
        </div>
      </div>

      <!-- Right: Edit Name & Change Password -->
      <div class="col-lg-8">
        <!-- Edit Profile Name -->
        <div class="tech-card p-4 mb-4">
          <h5 class="fw-bold text-main mb-3">
            <i class="bi bi-pencil-square text-primary-blue me-2"></i>แก้ไขข้อมูลส่วนตัว
          </h5>
          <form @submit.prevent="saveProfileName">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small text-muted-tech">อีเมล</label>
                <input type="email" class="form-control" :value="memEmail" disabled />
              </div>
              <div class="col-md-6">
                <label class="form-label small text-muted-tech">ชื่อสมาชิก</label>
                <input v-model.trim="editName" type="text" class="form-control" required />
              </div>
            </div>
            <div class="mt-3 text-end">
              <button type="submit" class="btn-tech-primary" :disabled="savingProfile">
                <i class="bi bi-check2-circle"></i>
                <span>{{ savingProfile ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Change Password -->
        <div class="tech-card p-4">
          <h5 class="fw-bold text-main mb-3">
            <i class="bi bi-shield-lock text-cyan me-2"></i>เปลี่ยนรหัสผ่าน
          </h5>
          <form @submit.prevent="handleChangePassword">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small text-muted-tech">รหัสผ่านปัจจุบัน</label>
                <input v-model="currentPassword" type="password" class="form-control" required />
              </div>
              <div class="col-md-6">
                <label class="form-label small text-muted-tech">รหัสผ่านใหม่</label>
                <input v-model="newPassword" type="password" class="form-control" minlength="8" required />
              </div>
            </div>
            <div class="mt-3 text-end">
              <button type="submit" class="btn-tech-outline" :disabled="changingPwd">
                <i class="bi bi-key-fill"></i>
                <span>{{ changingPwd ? 'กำลังเปลี่ยนรหัสผ่าน...' : 'ยืนยันเปลี่ยนรหัสผ่าน' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import api, { API_BASE_URL, getMemberImageUrl } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const authStore = useAuthStore()
const uiStore = useUiStore()

const member = ref(null)
const memEmail = ref(null)
const memName = ref(null)
const editName = ref('')
const dutyId = ref(null)

const fileMessage = ref(null)
const uploadSuccess = ref(false)
const file = ref(null)
const uploading = ref(false)
const imageTimestamp = ref(Date.now())
const avatarFallback = ref(false)

const savingProfile = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const changingPwd = ref(false)

const avatarUrl = computed(() => {
  if (avatarFallback.value) return `${API_BASE_URL}/img_mem/default.jpg`
  return getMemberImageUrl(member.value, imageTimestamp.value)
})

const onAvatarError = () => {
  avatarFallback.value = true
}

const getMember = async () => {
  try {
    const res = await api.get('/members/detail')
    member.value = res.data
    memEmail.value = res.data.memEmail
    memName.value = res.data.memName
    editName.value = res.data.memName
    dutyId.value = res.data.dutyId
    avatarFallback.value = false
  } catch (err) {
    console.error(err)
  }
}

const onFileChange = (e) => {
  file.value = e.target.files[0]
}

const uploadFile = async () => {
  if (!file.value) {
    fileMessage.value = 'กรุณาเลือกไฟล์รูปภาพเพื่ออัปโหลด'
    uploadSuccess.value = false
    return
  }

  uploading.value = true
  fileMessage.value = null
  const formData = new FormData()
  formData.append('memEmail', memEmail.value)
  formData.append('file', file.value)

  try {
    const response = await api.post('/members/uploadimg', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    fileMessage.value = response.data?.message || 'อัปโหลดรูปโปรไฟล์สำเร็จ'
    uploadSuccess.value = true
    if (response.data?.member?.memImage && member.value) {
      member.value.memImage = response.data.member.memImage
    }
    avatarFallback.value = false
    imageTimestamp.value = Date.now()
    uiStore.showToast('อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว', 'success')
  } catch (err) {
    uploadSuccess.value = false
    fileMessage.value = err.response?.data?.message || 'Upload ไม่สำเร็จ'
    uiStore.showToast(fileMessage.value, 'error')
  } finally {
    uploading.value = false
  }
}

const saveProfileName = async () => {
  if (!editName.value) return
  savingProfile.value = true
  try {
    const res = await api.put('/members/me', { memName: editName.value })
    memName.value = res.data.memName
    await authStore.fetchMember()
    uiStore.showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว', 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถแก้ไขข้อมูลส่วนตัวได้', 'error')
  } finally {
    savingProfile.value = false
  }
}

const handleChangePassword = async () => {
  if (newPassword.value.length < 8) {
    uiStore.showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร', 'error')
    return
  }
  changingPwd.value = true
  try {
    await api.patch('/members/me/password', {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
    })
    currentPassword.value = ''
    newPassword.value = ''
    uiStore.showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว', 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'รหัสผ่านปัจจุบันไม่ถูกต้อง', 'error')
  } finally {
    changingPwd.value = false
  }
}

onMounted(async () => {
  await getMember()
})
</script>
