<template>
  <div class="container py-4">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
      <div>
        <h2 class="fw-bold text-main mb-1">
          <i class="bi bi-receipt-cutoff text-cyan me-2"></i>ประวัติการสั่งซื้อ
        </h2>
        <p class="text-muted-tech small mb-0">
          แสดงรายการคำสั่งซื้อที่ยืนยันแล้ว
        </p>
      </div>
      <router-link to="/product" class="btn-tech-primary btn-sm">
        <i class="bi bi-bag-plus"></i> เลือกซื้อสินค้าเพิ่ม
      </router-link>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="tech-card p-5 text-center">
      <div class="spinner-border text-cyan mb-2"></div>
      <div class="text-muted-tech small">กำลังโหลดข้อมูลคำสั่งซื้อ...</div>
    </div>

    <!-- Empty State -->
    <div v-else-if="orders.length === 0" class="tech-card p-5 text-center">
      <i class="bi bi-journal-x text-muted-tech fs-1 d-block mb-2"></i>
      <h5 class="text-main">ยังไม่มีประวัติการสั่งซื้อที่ยืนยันแล้ว</h5>
      <p class="text-muted-tech small mb-3">
        เมื่อคุณหยิบสินค้าลงตะกร้าและกดยืนยันสั่งซื้อ ประวัติคำสั่งซื้อจะแสดงที่นี่
      </p>
      <router-link to="/product" class="btn-tech-primary">
        ไปหน้าเลือกซื้อสินค้า
      </router-link>
    </div>

    <div v-else class="row g-4">
      <!-- Order List Column -->
      <div class="col-lg-5">
        <div class="tech-card p-3">
          <h6 class="text-muted-tech text-uppercase small fw-bold px-2 mb-3">
            รายการคำสั่งซื้อทั้งหมด {{ orders.length }} รายการ
          </h6>
          <div class="d-flex flex-column gap-2">
            <div v-for="ord in orders" :key="ord.orderId" class="order-item-card p-3 rounded-3 cursor-pointer"
              :class="{ 'active-order': selectedOrder?.order?.orderId === ord.orderId }"
              @click="selectOrder(ord.orderId)">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-bold text-cyan font-mono">#{{ ord.orderId }}</span>
                <span class="badge-tech badge-stock-ok">{{ ord.orderStatus || 'confirmed' }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center small text-muted-tech">
                <span><i class="bi bi-calendar3 me-1"></i>{{ formatDateTime(ord.orderDate, true) }}</span>
                <span>{{ ord.itemCount || 0 }} รายการ</span>
              </div>
              <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top"
                style="border-color: #2B303B !important;">
                <span class="small text-muted-tech">ยอดรวมสุทธิ</span>
                <span class="fw-bold text-main font-mono">{{ formatCurrency(ord.totalAmount) }} ฿</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Detail Snapshot Column -->
      <div class="col-lg-7">
        <div v-if="detailLoading" class="tech-card p-5 text-center">
          <div class="spinner-border text-cyan mb-2"></div>
          <div class="text-muted-tech small">กำลังโหลดรายละเอียดคำสั่งซื้อ...</div>
        </div>

        <div v-else-if="selectedOrder" class="tech-card p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 pb-3 mb-3 border-bottom"
            style="border-color: #2B303B !important;">
            <div>
              <h4 class="fw-bold text-main font-mono mb-1">
                คำสั่งซื้อ #{{ selectedOrder.order.orderId }}
              </h4>
              <div class="text-muted-tech small">
                วันที่สั่งซื้อ: {{ formatDateTime(selectedOrder.order.orderDate, true) }}
              </div>
              <div class="text-muted-tech small">
                ผู้ซื้อ: <span class="text-main font-mono">{{ selectedOrder.order.memEmail }}</span>
              </div>
            </div>
            <div class="text-md-end">
              <div class="text-muted-tech small">ยอดชำระสุทธิ</div>
              <div class="fs-3 fw-bold text-cyan font-mono">
                {{ formatCurrency(selectedOrder.order.totalAmount) }} ฿
              </div>
              <span class="badge-tech badge-stock-ok">
                <i class="bi bi-check-circle me-1"></i>{{ selectedOrder.order.orderStatus }}
              </span>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table-tech">
              <thead>
                <tr>
                  <th>สินค้า</th>
                  <th class="text-end">ราคา</th>
                  <th class="text-center">จำนวน</th>
                  <th class="text-end">ยอดรวม</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in selectedOrder.items" :key="item.orderItemId || item.pdId">
                  <td>
                    <div class="fw-semibold text-main">{{ item.pdName }}</div>
                  </td>
                  <td class="text-end font-mono">{{ formatCurrency(item.unitPrice) }} ฿</td>
                  <td class="text-center font-mono">{{ item.qty }}</td>
                  <td class="text-end font-mono fw-bold text-cyan">
                    {{ formatCurrency(Number(item.unitPrice) * Number(item.qty)) }} ฿
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else class="tech-card p-5 text-center">
          <i class="bi bi-hand-index-thumb text-muted-tech fs-1 d-block mb-2"></i>
          <h6 class="text-main">เลือกรายการคำสั่งซื้อเพื่อดูรายละเอียดสินค้า</h6>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import api, { formatCurrency, formatDateTime } from '@/services/api'

const route = useRoute()

const orders = ref([])
const selectedOrder = ref(null)
const loading = ref(true)
const detailLoading = ref(false)

const loadOrders = async () => {
  loading.value = true
  try {
    const res = await api.get('/orders')
    orders.value = Array.isArray(res.data) ? res.data : []

    const targetId = route.params.orderId || orders.value[0]?.orderId
    if (targetId) {
      await selectOrder(targetId)
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const selectOrder = async (orderId) => {
  if (!orderId) return
  detailLoading.value = true
  try {
    const res = await api.get(`/orders/${orderId}`)
    selectedOrder.value = res.data
  } catch (err) {
    console.error(err)
  } finally {
    detailLoading.value = false
  }
}

watch(
  () => route.params.orderId,
  (newId) => {
    if (newId) selectOrder(newId)
  }
)

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-item-card {
  background-color: #202530;
  border: 1px solid #2B303B;
  cursor: pointer;
  transition: all 0.15s ease;
}

.order-item-card:hover {
  border-color: #3B82F6;
}

.active-order {
  border-color: #00C2FF !important;
  background-color: rgba(0, 194, 255, 0.08);
}
</style>
