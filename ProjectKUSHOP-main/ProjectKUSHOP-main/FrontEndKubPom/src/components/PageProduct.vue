<template>
  <div>
    <!-- Header & Filter Bar -->
    <div class="tech-card p-4 mb-4">
      <div class="row align-items-center gy-3 mb-3">
        <div class="col-md-6">
          <h2 class="fw-bold text-main mb-1">
            <i class="bi bi-cpu text-cyan me-2"></i>คลังสินค้าเทคโนโลยี
          </h2>
          <p class="text-muted-tech small mb-0">
            ค้นหา กรองตามแบรนด์และหมวดหมู่ พร้อมตรวจสอบสต็อกคงเหลือ
          </p>
        </div>
        <div class="col-md-6 text-md-end">
          <span class="badge-tech badge-type font-mono">
            พบสินค้าทั้งหมด {{ totalItems }} รายการ
          </span>
        </div>
      </div>

      <form @submit.prevent="applyFilters(1)">
        <div class="row g-3">
          <div class="col-lg-4 col-md-6">
            <label class="form-label small text-muted-tech mb-1">ค้นหาชื่อสินค้า หรือรายละเอียด</label>
            <div class="input-group">
              <span class="input-group-text bg-transparent text-muted-tech" style="border-color: #2B303B;">
                <i class="bi bi-search"></i>
              </span>
              <input v-model.trim="stext" type="text" class="form-control"
                placeholder="พิมพ์ชื่อสินค้า เช่น RTX, ROG, Mouse..." />
            </div>
          </div>

          <div class="col-lg-2 col-md-6">
            <label class="form-label small text-muted-tech mb-1">แบรนด์</label>
            <select v-model="selectedBrand" class="form-select" @change="applyFilters(1)">
              <option value="">ทุกแบรนด์</option>
              <option v-for="b in brands" :key="b.brandId" :value="b.brandId">
                {{ b.brandName }}
              </option>
            </select>
          </div>

          <div class="col-lg-2 col-md-6">
            <label class="form-label small text-muted-tech mb-1">ประเภทสินค้า</label>
            <select v-model="selectedType" class="form-select" @change="applyFilters(1)">
              <option value="">ทุกประเภท</option>
              <option v-for="t in productTypes" :key="t.pdTypeId" :value="t.pdTypeId">
                {{ t.pdTypeName }}
              </option>
            </select>
          </div>

          <div class="col-lg-2 col-md-6">
            <label class="form-label small text-muted-tech mb-1">เรียงลำดับตาม</label>
            <select v-model="selectedSort" class="form-select" @change="applyFilters(1)">
              <option value="newest">สินค้ามาใหม่ล่าสุด</option>
              <option value="price_asc">ราคา: ต่ำ ไป สูง</option>
              <option value="price_desc">ราคา: สูง ไป ต่ำ</option>
              <option value="name">ชื่อสินค้า</option>
            </select>
          </div>

          <div class="col-lg-2 col-md-12 d-flex align-items-end gap-2">
            <button type="submit" class="btn-tech-primary flex-grow-1">
              <i class="bi bi-funnel-fill"></i> ค้นหา
            </button>
            <button type="button" class="btn-tech-outline" title="ล้างตัวกรอง" @click="resetFilters">
              <i class="bi bi-arrow-counterclockwise"></i>
            </button>
          </div>
        </div>
      </form>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="row g-4">
      <div v-for="n in 6" :key="n" class="col-lg-4 col-md-6 col-sm-12">
        <div class="tech-card p-3">
          <div class="skeleton mb-3" style="height: 200px;"></div>
          <div class="skeleton mb-2" style="height: 22px; width: 70%;"></div>
          <div class="skeleton mb-3" style="height: 18px; width: 45%;"></div>
          <div class="skeleton" style="height: 38px; width: 100%;"></div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="errorMsg" class="tech-card p-5 text-center">
      <i class="bi bi-exclamation-octagon text-error-tech fs-1 d-block mb-2"></i>
      <h5 class="text-main">เกิดข้อผิดพลาดในการโหลดรายการสินค้า</h5>
      <p class="text-muted-tech small mb-3">{{ errorMsg }}</p>
      <button type="button" class="btn-tech-primary" @click="applyFilters(currentPage)">
        <i class="bi bi-arrow-clockwise"></i> ลองใหม่
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="products.length === 0" class="tech-card p-5 text-center">
      <i class="bi bi-inbox text-muted-tech fs-1 d-block mb-2"></i>
      <h5 class="text-main">ไม่พบสินค้าที่ตรงกับเงื่อนไขการค้นหา</h5>
      <p class="text-muted-tech small mb-3">ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูสินค้าทั้งหมด</p>
      <button type="button" class="btn-tech-outline" @click="resetFilters">
        แสดงสินค้าทั้งหมด
      </button>
    </div>

    <!-- Product Grid -->
    <div v-else class="row g-4">
      <div v-for="pd in products" :key="pd.pdId" class="col-lg-4 col-md-6 col-sm-12">
        <div class="tech-card tech-card-hover h-100 d-flex flex-column">
          <div class="product-img-wrapper">
            <img :src="getProductImageUrl(pd)" :alt="pd.pdName" @error="(e) => handleProductImgError(e, pd)" />
            <span class="position-absolute top-0 end-0 m-2 badge-tech"
              :class="Number(pd.pdStock) > 0 && pd.pdActive !== false ? 'badge-stock-ok' : 'badge-stock-out'">
              {{
                pd.pdActive === false
                  ? 'ปิดจำหน่าย'
                  : Number(pd.pdStock) > 0
                    ? `คงเหลือ ${pd.pdStock} ชิ้น`
                    : 'สินค้าหมด'
              }}
            </span>
          </div>

          <div class="p-3 d-flex flex-column flex-grow-1">
            <div class="d-flex flex-wrap gap-1 mb-2">
              <span class="badge-tech badge-brand">
                {{ pd.brandName || pd.brand?.brandName || 'ไม่ระบุยี่ห้อ' }}
              </span>
              <span v-if="pd.pdTypeName" class="badge-tech badge-type">
                {{ pd.pdTypeName }}
              </span>
            </div>

            <h5 class="fw-bold text-main mb-1">{{ pd.pdName }}</h5>
            <p class="text-muted-tech small mb-3 flex-grow-1">
              {{ pd.pdRemark || 'ไม่มีคำอธิบายเพิ่มเติม' }}
            </p>

            <div class="d-flex align-items-center justify-content-between pt-3 border-top"
              style="border-color: #2B303B !important;">
              <div>
                <div class="text-muted-tech" style="font-size: 0.75rem;">ราคา</div>
                <div class="fs-5 fw-bold text-cyan font-mono">{{ formatCurrency(pd.pdPrice) }} ฿</div>
              </div>

              <router-link :to="{ name: 'ProductShow', params: { pdId: pd.pdId } }"
                class="btn-tech-primary btn-sm px-3 py-2">
                <i class="bi bi-search"></i> ดูรายละเอียด
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="d-flex justify-content-center align-items-center gap-2 mt-5">
      <button type="button" class="btn-tech-outline btn-sm" :disabled="currentPage <= 1"
        @click="applyFilters(currentPage - 1)">
        <i class="bi bi-chevron-left"></i> ก่อนหน้า
      </button>
      <span class="text-muted-tech small px-3 font-mono">
        หน้า {{ currentPage }} / {{ totalPages }}
      </span>
      <button type="button" class="btn-tech-outline btn-sm" :disabled="currentPage >= totalPages"
        @click="applyFilters(currentPage + 1)">
        ถัดไป <i class="bi bi-chevron-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import api, { getProductImageUrl, handleProductImgError, formatCurrency } from '@/services/api'

const route = useRoute()

const products = ref([])
const brands = ref([])
const productTypes = ref([])

const stext = ref('')
const selectedBrand = ref('')
const selectedType = ref('')
const selectedSort = ref('newest')

const currentPage = ref(1)
const totalPages = ref(1)
const totalItems = ref(0)
const loading = ref(true)
const errorMsg = ref('')

const loadFilterMetadata = async () => {
  try {
    const [bRes, tRes] = await Promise.all([
      api.get('/brands').catch(() => ({ data: [] })),
      api.get('/product-types').catch(() => ({ data: [] })),
    ])
    brands.value = Array.isArray(bRes.data) ? bRes.data : []
    productTypes.value = Array.isArray(tRes.data) ? tRes.data : []
  } catch {
    // ignore metadata error
  }
}

const applyFilters = async (page = 1) => {
  loading.value = true
  errorMsg.value = ''
  currentPage.value = page

  try {
    const params = {
      page,
      limit: 12,
      sort: selectedSort.value,
    }
    if (stext.value) params.search = stext.value
    if (selectedBrand.value) params.brandId = selectedBrand.value
    if (selectedType.value) params.pdTypeId = selectedType.value

    const res = await api.get('/products', { params })
    if (Array.isArray(res.data)) {
      products.value = res.data
      totalItems.value = res.data.length
      totalPages.value = 1
    } else {
      products.value = Array.isArray(res.data?.data) ? res.data.data : []
      totalItems.value = Number(res.data?.pagination?.total ?? products.value.length)
      totalPages.value = Number(res.data?.pagination?.pages ?? 1)
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || err.message || 'ไม่สามารถดึงข้อมูลสินค้าได้'
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  stext.value = ''
  selectedBrand.value = ''
  selectedType.value = ''
  selectedSort.value = 'newest'
  applyFilters(1)
}

watch(
  () => route.query,
  (q) => {
    if (q.search !== undefined) stext.value = String(q.search || '')
    if (q.brandId !== undefined) selectedBrand.value = String(q.brandId || '')
    if (q.pdTypeId !== undefined) selectedType.value = String(q.pdTypeId || '')
    applyFilters(1)
  }
)

onMounted(async () => {
  if (route.query.search) stext.value = String(route.query.search)
  if (route.query.brandId) selectedBrand.value = String(route.query.brandId)
  if (route.query.pdTypeId) selectedType.value = String(route.query.pdTypeId)
  await loadFilterMetadata()
  await applyFilters(1)
})
</script>
