<template>
  <div class="container py-4">
    <div class="mb-3">
      <router-link to="/product" class="btn-tech-outline btn-sm">
        <i class="bi bi-arrow-left"></i> กลับไปหน้ารายการสินค้า
      </router-link>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="tech-card p-4">
      <div class="row g-4">
        <div class="col-md-5">
          <div class="skeleton" style="height: 320px;"></div>
        </div>
        <div class="col-md-7">
          <div class="skeleton mb-3" style="height: 32px; width: 65%;"></div>
          <div class="skeleton mb-2" style="height: 24px; width: 40%;"></div>
          <div class="skeleton mb-4" style="height: 90px; width: 100%;"></div>
          <div class="skeleton" style="height: 44px; width: 200px;"></div>
        </div>
      </div>
    </div>

    <!-- Error / Not Found -->
    <div v-else-if="!product" class="tech-card p-5 text-center">
      <i class="bi bi-exclamation-circle text-error-tech fs-1 d-block mb-2"></i>
      <h4 class="text-main">ไม่พบข้อมูลสินค้า</h4>
      <p class="text-muted-tech">{{ errorMsg || 'สินค้านี้อาจถูกปิดการจำหน่ายหรือไม่มีอยู่ในระบบ' }}</p>
      <router-link to="/product" class="btn-tech-primary mt-2">
        ดูสินค้าอื่นทั้งหมด
      </router-link>
    </div>

    <!-- Product Detail -->
    <div v-else class="tech-card p-4 p-lg-5">
      <div class="row g-4 align-items-start">
        <div class="col-md-5">
          <div class="tech-surface-2 p-4 d-flex align-items-center justify-content-center" style="min-height: 340px;">
            <img :src="getProductImageUrl(product)" :alt="product.pdName" class="img-fluid rounded"
              style="max-height: 300px; object-fit: contain;" @error="(e) => handleProductImgError(e, product)" />
          </div>
        </div>

        <div class="col-md-7">
          <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span class="badge-tech badge-brand">
              {{ product.brandName || product.brand?.brandName || 'ไม่ระบุยี่ห้อ' }}
            </span>
            <span v-if="product.pdTypeName" class="badge-tech badge-type">
              {{ product.pdTypeName }}
            </span>
            <span class="badge-tech" :class="canBuy ? 'badge-stock-ok' : 'badge-stock-out'">
              {{
                product.pdActive === false
                  ? 'ปิดการจำหน่าย'
                  : Number(product.pdStock) > 0
                    ? `พร้อมจำหน่าย คงเหลือ ${product.pdStock} ชิ้น`
                    : 'สินค้าหมดสต็อก'
              }}
            </span>
          </div>

          <h2 class="fw-bold text-main mb-2">{{ product.pdName }}</h2>

          <div class="tech-surface-2 p-3 my-3 d-flex align-items-baseline justify-content-between">
            <span class="text-muted-tech">ราคาจำหน่าย</span>
            <span class="fs-2 fw-bold text-cyan font-mono">{{ formatCurrency(product.pdPrice) }} ฿</span>
          </div>

          <div class="mb-4">
            <h6 class="text-muted-tech text-uppercase small fw-semibold mb-2">รายละเอียดสินค้า</h6>
            <p class="text-main mb-0" style="line-height: 1.65; white-space: pre-line;">
              {{ product.pdRemark || 'ไม่มีรายละเอียดเพิ่มเติมสำหรับสินค้านี้' }}
            </p>
          </div>

          <!-- Quantity & Add to Cart -->
          <div class="d-flex flex-wrap align-items-center gap-3 pt-3 border-top"
            style="border-color: #2B303B !important;">
            <div v-if="canBuy" class="d-flex align-items-center gap-2">
              <span class="text-muted-tech small">จำนวน:</span>
              <div class="input-group input-group-sm" style="width: 130px;">
                <button type="button" class="btn btn-outline-secondary text-main" :disabled="qty <= 1 || submitting"
                  @click="qty = Math.max(1, qty - 1)">
                  <i class="bi bi-dash"></i>
                </button>
                <input v-model.number="qty" type="number" class="form-control text-center font-mono" min="1"
                  :max="product.pdStock" />
                <button type="button" class="btn btn-outline-secondary text-main"
                  :disabled="qty >= Number(product.pdStock) || submitting"
                  @click="qty = Math.min(Number(product.pdStock), qty + 1)">
                  <i class="bi bi-plus"></i>
                </button>
              </div>
            </div>

            <button type="button" class="btn-tech-primary px-4 py-2" :disabled="!canBuy || submitting"
              @click="chkLogin">
              <span v-if="submitting" class="spinner-border spinner-border-sm"></span>
              <i v-else class="bi bi-cart-plus-fill"></i>
              <span>{{ canBuy ? 'หยิบใส่ตะกร้า' : 'ไม่สามารถสั่งซื้อได้' }}</span>
            </button>

            <router-link v-if="authStore.isAdmin"
              :to="{ path: '/admin', query: { tab: 'products', editId: product.pdId } }"
              class="btn-tech-cyan px-3 py-2 ms-auto">
              <i class="bi bi-pencil-square"></i> แก้ไขสินค้า
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api, { getProductImageUrl, handleProductImgError, formatCurrency } from '@/services/api'
import { useCartStore } from '@/stores/cartStore'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const product = ref(null)
const loading = ref(true)
const submitting = ref(false)
const errorMsg = ref('')
const qty = ref(1)

const id = ref(null)
const login = ref(false)
const memEmail = ref(null)
const cartId = ref(null)

const canBuy = computed(() => {
  if (!product.value) return false
  return product.value.pdActive !== false && Number(product.value.pdStock) > 0
})

const loadProduct = async () => {
  loading.value = true
  errorMsg.value = ''
  id.value = route.params.pdId
  try {
    const res = await api.get(`/products/${id.value}`)
    product.value = Array.isArray(res.data) ? res.data[0] || null : res.data
    qty.value = 1
  } catch (err) {
    product.value = null
    errorMsg.value = err.response?.data?.message || 'ไม่พบสินค้ารายการนี้ในระบบ'
  } finally {
    loading.value = false
  }
}

const chkLogin = async () => {
  if (!canBuy.value) {
    uiStore.showToast('สินค้านี้หมดสต็อกหรือปิดการจำหน่าย', 'error')
    return
  }

  submitting.value = true
  try {
    const memRes = await api.get('/members/detail').catch(() => ({ data: { login: false } }))
    login.value = Boolean(memRes.data?.login)
    memEmail.value = memRes.data?.memEmail || null

    if (!login.value) {
      uiStore.showToast('กรุณาเข้าสู่ระบบก่อนหยิบสินค้าใส่ตะกร้า', 'info')
      router.push({ name: 'Login', query: { redirect: route.fullPath } })
      return
    }

    await chkCart()
    if (!cartId.value) {
      await addCart()
    }
    await addCartDtl()
  } finally {
    submitting.value = false
  }
}

const chkCart = async () => {
  try {
    const response = await api.post('/carts/chkcart', { memEmail: memEmail.value })
    cartId.value = response.data?.cartId || null
  } catch (err) {
    console.error(err)
  }
}

const addCart = async () => {
  try {
    const response = await api.post('/carts/addcart', { cusId: memEmail.value })
    cartId.value = response.data?.cartId || response.data?.messageAddCart || null
  } catch (err) {
    console.error(err)
  }
}

const addCartDtl = async () => {
  const desiredQty = Math.max(1, Math.min(Number(product.value.pdStock), Number(qty.value) || 1))
  const payload = {
    cartId: cartId.value,
    pdId: id.value,
    qty: desiredQty,
    pdPrice: product.value.pdPrice,
  }

  try {
    const response = await api.post('/carts/addcartdtl', payload)
    if (response.data?.cartId) {
      cartId.value = response.data.cartId
    }
    cartStore.setId(cartId.value)
    cartStore.updateQty()
    await cartStore.syncCart()
    uiStore.showToast(`เพิ่ม "${product.value.pdName}" จำนวน ${desiredQty} ชิ้น ลงตะกร้าแล้ว`, 'success')
  } catch (err) {
    uiStore.showToast(
      err.response?.data?.messageAddCartDtl || err.response?.data?.message || 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้',
      'error'
    )
  }
}

onMounted(() => {
  loadProduct()
})
</script>
