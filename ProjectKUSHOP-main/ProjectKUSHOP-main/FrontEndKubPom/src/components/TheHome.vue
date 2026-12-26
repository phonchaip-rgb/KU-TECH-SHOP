<template>
  <div class="container py-4">
    <!-- Hero Section -->
    <section class="hero-banner tech-card p-4 p-lg-5 mb-5 position-relative overflow-hidden">
      <div class="row align-items-center gy-4">
        <div class="col-lg-7">
          <div class="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3"
            style="background: rgba(0, 194, 255, 0.1); border: 1px solid rgba(0, 194, 255, 0.3);">
            <i class="bi bi-lightning-charge-fill text-cyan"></i>
            <span class="text-cyan small fw-semibold">NEXT-GEN IT HARDWARE &amp; GAMING GEAR</span>
          </div>
          <h1 class="display-5 fw-bold text-main mb-3">
            ยกระดับขุมพลังเทคโนโลยี <span class="text-cyan">KUSHOP TECH</span>
          </h1>
          <p class="text-muted-tech fs-6 mb-4" style="max-width: 600px;">
            ศูนย์รวม Laptop, CPU, GPU, Monitor, Gaming Gear และสมาร์ทดีไวซ์จากแบรนด์ชั้นนำ
            พร้อมตรวจสอบสต็อกและสั่งซื้อได้ทันที
          </p>
          <div class="d-flex flex-wrap gap-3">
            <router-link to="/product" class="btn-tech-primary px-4 py-2">
              <i class="bi bi-bag-fill"></i> เลือกชมสินค้าทั้งหมด
            </router-link>
            <router-link v-if="!authStore.isLogin" to="/register" class="btn-tech-outline px-4 py-2">
              <i class="bi bi-person-plus"></i> สมัครสมาชิกฟรี
            </router-link>
            <router-link v-else to="/orders" class="btn-tech-outline px-4 py-2">
              <i class="bi bi-clock-history"></i> ประวัติการสั่งซื้อของฉัน
            </router-link>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="row g-3">
            <div class="col-6">
              <div class="tech-surface-2 p-3 text-center">
                <i class="bi bi-gpu-card fs-2 text-cyan d-block mb-1"></i>
                <div class="fw-bold text-main">Hardware แท้ 100%</div>
                <div class="small text-muted-tech">CPU / GPU / Mainboard</div>
              </div>
            </div>
            <div class="col-6">
              <div class="tech-surface-2 p-3 text-center">
                <i class="bi bi-controller fs-2 text-primary-blue d-block mb-1"></i>
                <div class="fw-bold text-main">Gaming Gear</div>
                <div class="small text-muted-tech">Keyboard / Mouse / Headset</div>
              </div>
            </div>
            <div class="col-6">
              <div class="tech-surface-2 p-3 text-center">
                <i class="bi bi-shield-check fs-2 text-success-tech d-block mb-1"></i>
                <div class="fw-bold text-main">สต็อกแม่นยำ</div>
                <div class="small text-muted-tech">อัปเดตสถานะเรียลไทม์</div>
              </div>
            </div>
            <div class="col-6">
              <div class="tech-surface-2 p-3 text-center">
                <i class="bi bi-laptop fs-2 text-cyan d-block mb-1"></i>
                <div class="fw-bold text-main">Laptop &amp; Monitor</div>
                <div class="small text-muted-tech">ครบทุกแบรนด์ชั้นนำ</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Product Categories Section -->
    <section v-if="productTypes.length" class="mb-5">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 class="fw-bold text-main mb-0">หมวดหมู่สินค้าเทคโนโลยี</h4>
          <p class="text-muted-tech small mb-0">เลือกกรองสินค้าตามประเภทอุปกรณ์ที่คุณต้องการ</p>
        </div>
        <router-link to="/product" class="text-cyan small text-decoration-none">
          ดูทั้งหมด <i class="bi bi-arrow-right"></i>
        </router-link>
      </div>
      <div class="row g-3">
        <div v-for="pt in productTypes" :key="pt.pdTypeId" class="col-6 col-sm-4 col-md-3 col-lg-2">
          <router-link :to="{ path: '/product', query: { pdTypeId: pt.pdTypeId } }"
            class="tech-card tech-card-hover p-3 d-flex flex-column align-items-center justify-content-center text-center text-decoration-none h-100">
            <i class="bi fs-3 text-cyan mb-2" :class="getCategoryIcon(pt.pdTypeName)"></i>
            <span class="fw-semibold text-main small">{{ pt.pdTypeName }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Featured / New Arrivals -->
    <section class="mb-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h4 class="fw-bold text-main mb-0">
            <i class="bi bi-stars text-cyan me-1"></i>สินค้าแนะนำ / มาใหม่ล่าสุด
          </h4>
          <p class="text-muted-tech small mb-0">รายการสินค้าอัปเดตล่าสุดในร้าน</p>
        </div>
        <router-link to="/product" class="btn-tech-outline btn-sm">
          ดูสินค้าทั้งหมด <i class="bi bi-arrow-right"></i>
        </router-link>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="row g-4">
        <div v-for="n in 3" :key="n" class="col-lg-4 col-md-6">
          <div class="tech-card p-3">
            <div class="skeleton mb-3" style="height: 200px;"></div>
            <div class="skeleton mb-2" style="height: 24px; width: 75%;"></div>
            <div class="skeleton mb-3" style="height: 18px; width: 50%;"></div>
            <div class="skeleton" style="height: 38px; width: 100%;"></div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="errorMsg" class="tech-card p-4 text-center border-danger">
        <i class="bi bi-exclamation-triangle-fill text-error-tech fs-2 d-block mb-2"></i>
        <h5 class="text-main">ไม่สามารถโหลดข้อมูลสินค้าได้</h5>
        <p class="text-muted-tech small">{{ errorMsg }}</p>
        <button type="button" class="btn-tech-primary" @click="loadHomeData">
          <i class="bi bi-arrow-clockwise"></i> ลองใหม่อีกครั้ง
        </button>
      </div>

      <!-- Empty State -->
      <div v-else-if="products.length === 0" class="tech-card p-5 text-center">
        <i class="bi bi-box-seam text-muted-tech fs-1 d-block mb-2"></i>
        <h5 class="text-main">ยังไม่มีรายการสินค้าในระบบ</h5>
        <p class="text-muted-tech small mb-3">ผู้ดูแลระบบสามารถเพิ่มสินค้าใหม่ได้ที่หน้าจัดการระบบ</p>
        <router-link v-if="authStore.isAdmin" to="/admin" class="btn-tech-primary">
          <i class="bi bi-plus-circle"></i> ไปหน้าจัดการสินค้า
        </router-link>
      </div>

      <!-- Product Grid -->
      <div v-else class="row g-4">
        <div v-for="pd in products" :key="pd.pdId" class="col-lg-4 col-md-6 col-sm-12">
          <div class="tech-card tech-card-hover h-100 d-flex flex-column">
            <div class="product-img-wrapper">
              <img :src="getProductImageUrl(pd)" :alt="pd.pdName" @error="(e) => handleProductImgError(e, pd)" />
              <span class="position-absolute top-0 end-0 m-2 badge-tech"
                :class="Number(pd.pdStock) > 0 ? 'badge-stock-ok' : 'badge-stock-out'">
                {{ Number(pd.pdStock) > 0 ? `คงเหลือ ${pd.pdStock}` : 'สินค้าหมด' }}
              </span>
            </div>

            <div class="p-3 d-flex flex-column flex-grow-1">
              <div class="d-flex flex-wrap gap-1 mb-2">
                <span class="badge-tech badge-brand">
                  {{ pd.brandName || pd.brand?.brandName || 'ไม่ระบุแบรนด์' }}
                </span>
                <span v-if="pd.pdTypeName" class="badge-tech badge-type">
                  {{ pd.pdTypeName }}
                </span>
              </div>

              <h5 class="fw-bold text-main mb-1">{{ pd.pdName }}</h5>
              <p class="text-muted-tech small mb-3 flex-grow-1">
                {{ pd.pdRemark || 'อุปกรณ์เทคโนโลยีคุณภาพสูง มาตรฐานศูนย์ไทย' }}
              </p>

              <div class="d-flex align-items-center justify-content-between pt-2 border-top"
                style="border-color: #2B303B !important;">
                <div>
                  <div class="text-muted-tech" style="font-size: 0.75rem;">ราคาจำหน่าย</div>
                  <div class="fs-5 fw-bold text-cyan font-mono">{{ formatCurrency(pd.pdPrice) }} ฿</div>
                </div>
                <router-link :to="{ name: 'ProductShow', params: { pdId: pd.pdId } }"
                  class="btn-tech-primary btn-sm px-3 py-2">
                  <i class="bi bi-eye"></i> ดูรายละเอียด
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import api, { getProductImageUrl, handleProductImgError, formatCurrency } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
const products = ref([])
const productTypes = ref([])
const loading = ref(true)
const errorMsg = ref('')

const getCategoryIcon = (name = '') => {
  const n = name.toLowerCase()
  if (n.includes('laptop') || n.includes('notebook')) return 'bi-laptop'
  if (n.includes('cpu') || n.includes('processor')) return 'bi-cpu'
  if (n.includes('gpu') || n.includes('vga') || n.includes('graphic')) return 'bi-gpu-card'
  if (n.includes('monitor') || n.includes('display')) return 'bi-display'
  if (n.includes('keyboard')) return 'bi-keyboard'
  if (n.includes('mouse')) return 'bi-mouse2'
  if (n.includes('phone') || n.includes('mobile') || n.includes('tablet')) return 'bi-phone'
  if (n.includes('head') || n.includes('audio')) return 'bi-headphones'
  return 'bi-motherboard'
}

const loadHomeData = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const [threeRes, typesRes] = await Promise.all([
      api.get('/products/three'),
      api.get('/product-types').catch(() => ({ data: [] })),
    ])
    products.value = Array.isArray(threeRes.data) ? threeRes.data : []
    productTypes.value = Array.isArray(typesRes.data) ? typesRes.data : []
  } catch (err) {
    errorMsg.value = err.response?.data?.message || err.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadHomeData()
})
</script>

<style scoped>
.hero-banner {
  background: radial-gradient(circle at top right, rgba(59, 130, 246, 0.16), rgba(24, 27, 33, 0.98) 60%);
}
</style>
