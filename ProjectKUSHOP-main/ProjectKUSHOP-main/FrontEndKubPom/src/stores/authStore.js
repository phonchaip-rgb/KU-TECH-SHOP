import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "@/services/api";

export const useAuthStore = defineStore("auth", () => {
  const isLogin = ref(false);
  const member = ref(null);
  const loading = ref(false);
  const initialized = ref(false);

  const memEmail = computed(() => member.value?.memEmail || null);
  const memName = computed(() => member.value?.memName || null);
  const dutyId = computed(() => Number(member.value?.dutyId || 0));
  const isAdmin = computed(() => isLogin.value && dutyId.value === 1);

  const login = (memberData = null) => {
    isLogin.value = true;
    if (memberData) {
      member.value = memberData;
    }
  };

  const logout = () => {
    isLogin.value = false;
    member.value = null;
  };

  const fetchMember = async () => {
    loading.value = true;
    try {
      const res = await api.get("/members/detail");
      if (res.data && res.data.login) {
        member.value = res.data;
        isLogin.value = true;
      } else {
        member.value = null;
        isLogin.value = false;
      }
    } catch {
      member.value = null;
      isLogin.value = false;
    } finally {
      loading.value = false;
      initialized.value = true;
    }
    return member.value;
  };

  return {
    isLogin,
    member,
    loading,
    initialized,
    memEmail,
    memName,
    dutyId,
    isAdmin,
    login,
    logout,
    fetchMember,
  };
});
