<template>
  <div class="container py-5">
    <!-- Breadcrumb / Header -->
    <div class="mb-4 d-flex align-items-center gap-3">
      <button @click="router.push('/cart')" class="btn-tech-outline btn-sm">
        <i class="bi bi-arrow-left"></i> กลับตะกร้าสินค้า
      </button>
      <h2 class="fw-bold text-main mb-0">
        <i class="bi bi-credit-card-2-front text-cyan me-2"></i>การชำระเงิน (Checkout)
      </h2>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="tech-card p-5 text-center">
      <div class="spinner-border text-cyan mb-2" role="status"></div>
      <div class="text-muted-tech small">กำลังเตรียมข้อมูลการชำระเงิน...</div>
    </div>

    <div v-else class="row g-4 justify-content-center">
      <div class="col-lg-7">
        <!-- Step 1: Shipping Info -->
        <div v-if="step === 1" class="tech-card p-4 p-lg-5">
          <div class="d-flex align-items-center gap-2 mb-4">
            <span class="badge bg-primary rounded-circle"
              style="width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">1</span>
            <h4 class="fw-bold text-main mb-0">ข้อมูลการจัดส่ง</h4>
          </div>

          <form @submit.prevent="goToPayment">
            <div class="mb-3">
              <label class="form-label small text-muted-tech">ชื่อ-นามสกุล ผู้รับ</label>
              <input v-model.trim="form.name" type="text" class="form-control" required
                placeholder="ระบุชื่อผู้รับสินค้า" />
            </div>
            <div class="mb-3">
              <label class="form-label small text-muted-tech">เบอร์โทรศัพท์ติดต่อ</label>
              <input v-model.trim="form.phone" type="tel" class="form-control font-mono" required
                placeholder="08X-XXX-XXXX" />
            </div>
            <div class="mb-4">
              <label class="form-label small text-muted-tech">ที่อยู่สำหรับจัดส่ง</label>
              <textarea v-model.trim="form.address" class="form-control" rows="3" required
                placeholder="ระบุบ้านเลขที่, ซอย, ถนน, ตำบล, อำเภอ, จังหวัด, รหัสไปรษณีย์"></textarea>
            </div>
            <button type="submit" class="btn-tech-primary w-100 py-2">
              ดำเนินการชำระเงิน <i class="bi bi-arrow-right ms-1"></i>
            </button>
          </form>
        </div>

        <!-- Step 2: QR Payment -->
        <div v-else-if="step === 2" class="tech-card p-4 p-lg-5 text-center">
          <div class="d-flex align-items-center justify-content-center gap-2 mb-3">
            <span class="badge bg-success rounded-circle"
              style="width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">2</span>
            <h4 class="fw-bold text-main mb-0">สแกนคิวอาร์โค้ดเพื่อชำระเงิน</h4>
          </div>
          <p class="text-muted-tech small mb-4">
            กรุณาสแกน QR Code ด้านล่างด้วยแอปพลิเคชันธนาคารเพื่อชำระยอดเงิน <strong class="text-cyan font-mono fs-5">{{
              formatCurrency(totalAmount) }} ฿</strong>
          </p>

          <div class="bg-white p-3 rounded-4 d-inline-block mb-4 mx-auto shadow-sm" style="max-width: 320px;">
            <img src="/payment/qr-payment.jpg" alt="QR Code Payment" class="img-fluid rounded" @error="onImgError" />
          </div>

          <div class="d-flex flex-column gap-3 mx-auto" style="max-width: 320px;">
            <button type="button" class="btn-tech-success py-2 w-100 fs-6" @click="simulatePaymentSuccess"
              :disabled="processing">
              <span v-if="processing" class="spinner-border spinner-border-sm me-2"></span>
              <i v-else class="bi bi-check-circle-fill me-2"></i>
              {{ processing ? 'กำลังดำเนินการตัดสต็อก...' : 'จำลองการชำระเงินสำเร็จ' }}
            </button>
            <button type="button" class="btn-tech-outline py-2 w-100" @click="step = 1" :disabled="processing">
              <i class="bi bi-pencil me-1"></i> แก้ไขข้อมูลจัดส่ง
            </button>
          </div>
        </div>
      </div>

      <!-- Order Summary Sidebar -->
      <div class="col-lg-5">
        <div class="tech-card p-4 sticky-lg-top" style="top: 84px;">
          <h5 class="fw-bold text-main mb-3">สรุปคำสั่งซื้อ</h5>
          <div class="d-flex justify-content-between text-muted-tech small mb-2">
            <span>รหัสตะกร้า</span>
            <span class="font-mono text-cyan">{{ cartId }}</span>
          </div>
          <div class="d-flex justify-content-between text-muted-tech small mb-2">
            <span>ยอดรวมสินค้า ({{ totalItems }} ชิ้น)</span>
            <span class="font-mono">{{ formatCurrency(totalAmount) }} ฿</span>
          </div>
          <div class="d-flex justify-content-between text-muted-tech small mb-3 pb-3 border-bottom"
            style="border-color: #2B303B !important;">
            <span>ค่าจัดส่ง</span>
            <span class="text-success-tech">ฟรี</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mb-0">
            <span class="fw-semibold text-main fs-5">ยอดชำระสุทธิ</span>
            <span class="fs-2 fw-bold text-cyan font-mono">{{ formatCurrency(totalAmount) }} ฿</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { formatCurrency } from '@/services/api'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const uiStore = useUiStore()

const step = ref(1)
const cartId = ref(route.params.cartId)
const totalItems = ref(0)
const totalAmount = ref(0)
const processing = ref(false)
const loading = ref(true)

const form = ref({
  name: '',
  phone: '',
  address: ''
})

const loadCartSummary = async () => {
  loading.value = true
  try {
    const sumRes = await api.get(`/carts/sumcart/${cartId.value}`)
    totalItems.value = Number(sumRes.data?.qty || 0)
    totalAmount.value = Number(sumRes.data?.money || 0)

    if (totalItems.value === 0) {
      uiStore.showToast('ตะกร้าสินค้าว่างเปล่า', 'error')
      router.push('/cart')
    }
  } catch (err) {
    uiStore.showToast('ไม่สามารถโหลดข้อมูลตะกร้าได้', 'error')
    router.push('/cart')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCartSummary()
})

const goToPayment = () => {
  step.value = 2
}

const onImgError = (e) => {
  // Fallback if user didn't place qr-payment.jpg in public/payment folder
  e.target.src = 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg'
}

const simulatePaymentSuccess = async () => {
  processing.value = true
  try {
    // Calling backend checkout to confirm cart, reduce stock, and create order
    const res = await api.post('/orders/checkout', {})
    cartStore.resetCart()
    await cartStore.syncCart()
    uiStore.showToast('ชำระเงินและยืนยันคำสั่งซื้อสำเร็จ!', 'success')
    router.push(`/orders/${res.data.order?.orderId || cartId.value}`)
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'เกิดข้อผิดพลาดในการยืนยันคำสั่งซื้อ', 'error')
    step.value = 1
  } finally {
    processing.value = false
  }
}
</script>
