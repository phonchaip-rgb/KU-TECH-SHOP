import { createRouter, createWebHistory } from "vue-router";
import TheProduct from "@/components/TheProduct.vue";
import TheLogin from "@/components/TheLogin.vue";
import TheHome from "@/components/TheHome.vue";
import TheRegister from "@/components/TheRegister.vue";
import PageMember from "@/components/PageMember.vue";
import ProductShow from "@/components/ProductShow.vue";
import CartShow from "@/components/CartShow.vue";
import OrderHistory from "@/components/OrderHistory.vue";
import AdminDashboard from "@/components/AdminDashboard.vue";
import CheckoutPayment from "@/components/CheckoutPayment.vue";
import { useAuthStore } from "@/stores/authStore";
import { useUiStore } from "@/stores/uiStore";

const routes = [
  {
    path: "/",
    name: "home",
    component: TheHome,
  },
  {
    path: "/product",
    name: "product",
    component: TheProduct,
  },
  {
    path: "/login",
    name: "Login",
    component: TheLogin,
  },
  {
    path: "/register",
    name: "Register",
    component: TheRegister,
  },
  {
    path: "/pagemember",
    name: "PageMember",
    component: PageMember,
    meta: { requiresAuth: true },
  },
  {
    path: "/ProductShow/:pdId",
    alias: ["/productshow/:pdId"],
    name: "ProductShow",
    component: ProductShow,
  },
  {
    path: "/cart",
    name: "CartShow",
    component: CartShow,
    meta: { requiresAuth: true },
  },
  {
    path: "/checkout/:cartId",
    name: "CheckoutPayment",
    component: CheckoutPayment,
    meta: { requiresAuth: true },
  },
  {
    path: "/orders/:orderId?",
    name: "OrderHistory",
    component: OrderHistory,
    meta: { requiresAuth: true },
  },
  {
    path: "/admin",
    name: "AdminDashboard",
    component: AdminDashboard,
    meta: { requiresAuth: true, requiresAdmin: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();
  const uiStore = useUiStore();

  if (!authStore.initialized) {
    await authStore.fetchMember();
  }

  if (to.meta.requiresAuth && !authStore.isLogin) {
    uiStore.showToast("กรุณาเข้าสู่ระบบก่อนใช้งานหน้านี้", "info");
    return next({ name: "Login", query: { redirect: to.fullPath } });
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    uiStore.showToast(
      "เฉพาะผู้ดูแลระบบเท่านั้นที่มีสิทธิ์เข้าถึงหน้านี้",
      "error",
    );
    return next({ name: "home" });
  }

  return next();
});

export default router;
