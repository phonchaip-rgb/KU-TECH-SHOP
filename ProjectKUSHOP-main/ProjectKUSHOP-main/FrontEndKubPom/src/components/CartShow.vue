<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
      <h2 class="fw-bold text-main mb-1">
        <i class="bi bi-cart3 text-cyan me-2"></i>ตะกร้าสินค้าปัจจุบัน
      </h2>
      <router-link to="/product" class="btn-tech-cyan btn-sm">
        <i class="bi bi-plus-lg"></i> เลือกซื้อสินค้าเพิ่ม
      </router-link>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="tech-card p-5 text-center">
      <div class="spinner-border text-cyan mb-2" role="status"></div>
      <div class="text-muted-tech small">กำลังโหลดข้อมูลตะกร้าสินค้า...</div>
    </div>

    <!-- Empty Cart Detail State -->
    <div v-else-if="cartDtl.length === 0" class="tech-card p-5 text-center">
      <i class="bi bi-cart-x text-muted-tech fs-1 d-block mb-2"></i>
      <h5 class="text-main">ตะกร้าสินค้าของคุณยังว่างเปล่า</h5>
      <p class="text-muted-tech small mb-3">เลือกชมสินค้าเทคโนโลยีแล้วหยิบใส่ตะกร้าเพื่อทำการสั่งซื้อ</p>
      <router-link to="/product" class="btn-tech-primary">
        <i class="bi bi-grid"></i> ไปหน้ารายการสินค้า
      </router-link>
    </div>

    <!-- Cart Master & Detail -->
    <div v-else-if="cartMaster && memEmail === cusId">
      <!-- Master Summary Card -->
      <div class="tech-card p-4 mb-4">
        <div class="row align-items-center gy-3">
          <div class="col-md-7">
            <div class="d-flex align-items-center gap-2 mb-1">
              <span class="badge-tech badge-type">
                รอการยืนยันสั่งซื้อ
              </span>
            </div>
            <h4 class="fw-bold text-main mb-1 font-mono">
              รายการที่กำลังสั่งซื้อ #{{ cartMaster.cartId }}
            </h4>
            <p class="text-muted-tech small mb-0">
              วันที่สร้างรายการ: {{ formatDateTime(cartMaster.cartDate, true) }}
            </p>
          </div>

          <div class="col-md-5 text-md-end">
            <div class="text-muted-tech small">สรุปยอดรวมทั้งตะกร้า</div>
            <div class="fs-4 fw-bold text-cyan font-mono">
              จำนวน {{ totalQty }} ชิ้น | {{ formatCurrency(totalPrice) }} บาท
            </div>
          </div>
        </div>

        <hr style="border-color: #2B303B;" />

        <!-- Action Buttons (No Cart Delete Button) -->
        <div class="d-flex justify-content-end align-items-center gap-2">
          <button type="button" class="btn-tech-primary px-4" :disabled="processing" @click="goToCheckout">
            <i class="bi bi-credit-card-2-front"></i>
            <span>ดำเนินการชำระเงิน</span>
          </button>
        </div>
      </div>

      <!-- Detail Items Table -->
      <div class="tech-card overflow-hidden">
        <div class="table-responsive">
          <table class="table-tech">
            <thead>
              <tr>
                <th style="width: 60px;">ลำดับ</th>
                <th>สินค้า</th>
                <th class="text-end">ราคาต่อหน่วย</th>
                <th class="text-center" style="width: 170px;">จำนวน</th>
                <th class="text-end">เป็นเงิน</th>
                <th class="text-center" style="width: 80px;">ลบ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(ctd, idx) in cartDtl" :key="ctd.pdId">
                <td class="font-mono text-muted-tech">{{ ctd.row_number || idx + 1 }}</td>
                <td>
                  <router-link :to="`/ProductShow/${ctd.pdId}`" class="text-main fw-semibold text-decoration-none">
                    {{ ctd.pdName }}
                  </router-link>
                  <div v-if="ctd.pdStock !== undefined" class="small text-muted-tech">
                    สต็อกคงเหลือ: {{ ctd.pdStock }} ชิ้น
                  </div>
                </td>
                <td class="text-end font-mono">{{ formatCurrency(ctd.price) }} ฿</td>
                <td class="text-center">
                  <div class="input-group input-group-sm mx-auto" style="max-width: 135px;">
                    <button type="button" class="btn btn-outline-secondary text-main"
                      :disabled="Number(ctd.qty) <= 1 || processing" @click="changeItemQty(ctd, Number(ctd.qty) - 1)">
                      <i class="bi bi-dash"></i>
                    </button>
                    <input type="text" class="form-control text-center font-mono" :value="ctd.qty" readonly />
                    <button type="button" class="btn btn-outline-secondary text-main"
                      :disabled="(ctd.pdStock !== undefined && Number(ctd.qty) >= Number(ctd.pdStock)) || processing"
                      @click="changeItemQty(ctd, Number(ctd.qty) + 1)">
                      <i class="bi bi-plus"></i>
                    </button>
                  </div>
                </td>
                <td class="text-end font-mono fw-bold text-cyan">
                  {{ formatCurrency((Number(ctd.price) || 0) * (Number(ctd.qty) || 0)) }} ฿
                </td>
                <td class="text-center">
                  <button type="button" class="btn btn-sm text-error-tech" title="ลบสินค้ารายการนี้"
                    :disabled="processing" @click="handleRemoveItem(ctd)">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Unauthorized / Not Found -->
    <div v-else class="tech-card p-5 text-center border-danger">
      <i class="bi bi-shield-exclamation text-error-tech fs-1 d-block mb-2"></i>
      <h5 class="text-main">คุณไม่มีสิทธิ์ดูรายการนี้ หรือไม่พบตะกร้าสินค้า</h5>
      <p class="text-muted-tech small mb-3">
        ระบบอนุญาตให้เข้าถึงเฉพาะตะกร้าสินค้าของบัญชีที่เข้าสู่ระบบอยู่เท่านั้น
      </p>
      <router-link to="/product" class="btn-tech-outline">
        ไปหน้ารายการสินค้า
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api, { formatCurrency, formatDateTime } from '@/services/api'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'

const router = useRouter()
const cartStore = useCartStore()
const uiStore = useUiStore()

const cartMaster = ref(null)
const cartDtl = ref([])
const cartId = ref(null)
const cusId = ref(null)
const memEmail = ref(null)

const loading = ref(true)
const processing = ref(false)

const totalQty = computed(() =>
  cartDtl.value.reduce((sum, item) => sum + Number(item.qty || 0), 0)
)
const totalPrice = computed(() =>
  cartDtl.value.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0)
)

const loadAll = async () => {
  loading.value = true
  try {
    const memRes = await api.get('/members/detail')
    memEmail.value = memRes.data?.memEmail || null

    const chk = await api.post('/carts/chkcart', { memEmail: memEmail.value })
    cartId.value = chk.data?.cartId || null

    if (cartId.value) {
      const cartRes = await api.get(`/carts/getcart/${cartId.value}`)
      const masterData = Array.isArray(cartRes.data) ? cartRes.data[0] : cartRes.data
      cartMaster.value = masterData || null
      cusId.value = masterData?.cusId || null

      const dtlRes = await api.get(`/carts/getcartdtl/${cartId.value}`)
      cartDtl.value = Array.isArray(dtlRes.data) ? dtlRes.data : []
    } else {
      cartMaster.value = null
      cartDtl.value = []
    }
  } catch (err) {
    cartMaster.value = null
    console.error(err)
  } finally {
    loading.value = false
  }
}

const changeItemQty = async (item, newQty) => {
  if (newQty < 1 || processing.value) return
  processing.value = true
  try {
    await api.patch(`/carts/items/${item.pdId}`, { qty: newQty })
    await loadAll()
    cartStore.updateQty()
    await cartStore.syncCart()
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเปลี่ยนจำนวนสินค้าได้', 'error')
  } finally {
    processing.value = false
  }
}

const handleRemoveItem = async (item) => {
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันการลบสินค้าออกจากตะกร้า',
    message: `ต้องการลบ "${item.pdName}" ออกจากตะกร้าใช่หรือไม่?`,
    confirmText: 'ลบรายการนี้',
    cancelText: 'ยกเลิก',
    variant: 'danger',
  })
  if (!confirmed) return

  processing.value = true
  try {
    await api.delete(`/carts/${cartId.value}/items/${item.pdId}`)
    await loadAll()
    cartStore.updateQty()
    await cartStore.syncCart()
    uiStore.showToast(`ลบสินค้าออกจากตะกร้าแล้ว`, 'info')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถลบรายการสินค้าได้', 'error')
  } finally {
    processing.value = false
  }
}

const goToCheckout = () => {
  if (cartDtl.value.length === 0) return
  router.push(`/checkout/${cartId.value}`)
}

onMounted(() => {
  loadAll()
})
</script>
