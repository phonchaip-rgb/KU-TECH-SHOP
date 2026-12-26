import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/services/api";

export const useCartStore = defineStore("cart", () => {
  const theQty = ref(0);
  const cartId = ref(null);
  const totalItems = ref(0);
  const totalMoney = ref(0);

  const updateQty = () => {
    theQty.value++;
  };

  const setId = (id) => {
    cartId.value = id;
  };

  const resetCart = () => {
    cartId.value = null;
    totalItems.value = 0;
    totalMoney.value = 0;
    theQty.value++;
  };

  const syncCart = async () => {
    try {
      const chk = await api.post("/carts/chkcart", {});
      if (chk.data && chk.data.cartExist && chk.data.cartId) {
        cartId.value = chk.data.cartId;
        const sum = await api.get(`/carts/sumcart/${chk.data.cartId}`);
        totalItems.value = Number(sum.data?.qty || 0);
        totalMoney.value = Number(sum.data?.money || 0);
      } else {
        cartId.value = null;
        totalItems.value = 0;
        totalMoney.value = 0;
      }
    } catch {
      cartId.value = null;
      totalItems.value = 0;
      totalMoney.value = 0;
    }
  };

  return {
    theQty,
    cartId,
    totalItems,
    totalMoney,
    updateQty,
    setId,
    resetCart,
    syncCart,
  };
});
