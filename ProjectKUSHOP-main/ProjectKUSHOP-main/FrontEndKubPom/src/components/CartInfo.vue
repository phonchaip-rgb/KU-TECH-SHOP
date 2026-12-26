<template>
  <div class="d-inline-block">
    <button v-if="cartId && qty > 0" type="button" class="btn-tech-cyan py-1 px-3 small text-nowrap"
      @click="router.push('/cart')">
      <i class="bi bi-cart3"></i>
      <span class="badge bg-primary rounded-pill">{{ qty }}</span>
      <span class="font-mono fw-semibold">{{ formatCurrency(money) }}฿</span>
    </button>
    <button v-else type="button" class="btn-tech-outline py-1 px-3 small text-muted-tech text-nowrap"
      @click="router.push('/cart')">
      <i class="bi bi-cart3"></i>
      <span>ตะกร้า ({{ qty }})</span>
    </button>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import api, { formatCurrency } from '@/services/api'
import { useCartStore } from '@/stores/cartStore'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()

const memEmail = ref(null)
const cartId = ref(null)
const qty = ref(0)
const money = ref(0)

watch(
  () => cartStore.theQty,
  async () => {
    await refreshCartSummary()
  }
)

watch(
  () => authStore.isLogin,
  async (loggedIn) => {
    if (loggedIn) {
      await refreshCartSummary()
    } else {
      cartId.value = null
      qty.value = 0
      money.value = 0
    }
  }
)

onMounted(async () => {
  await refreshCartSummary()
})

const refreshCartSummary = async () => {
  try {
    const memRes = await api.get('/members/detail')
    memEmail.value = memRes.data?.memEmail || null
    if (!memEmail.value) return

    const chkRes = await api.post('/carts/chkcart', { memEmail: memEmail.value })
    cartId.value = chkRes.data?.cartId || null

    if (cartId.value) {
      cartStore.setId(cartId.value)
      const sumRes = await api.get(`/carts/sumcart/${cartId.value}`)
      qty.value = Number(sumRes.data?.qty || 0)
      money.value = Number(sumRes.data?.money || 0)
    } else {
      qty.value = 0
      money.value = 0
    }
  } catch {
    cartId.value = null
    qty.value = 0
    money.value = 0
  }
}
</script>
