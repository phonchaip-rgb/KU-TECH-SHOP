import { defineStore } from "pinia";
import { ref } from "vue";

export const useUiStore = defineStore("ui", () => {
  const toasts = ref([]);
  let nextId = 1;

  const showToast = (message, type = "info", duration = 3800) => {
    const id = nextId++;
    toasts.value.push({ id, message, type });
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };

  const confirmState = ref({
    open: false,
    title: "ยืนยันการดำเนินการ",
    message: "",
    confirmText: "ยืนยัน",
    cancelText: "ยกเลิก",
    variant: "primary",
    resolve: null,
  });

  const askConfirm = ({
    title = "ยืนยันการดำเนินการ",
    message = "คุณต้องการดำเนินการต่อหรือไม่?",
    confirmText = "ยืนยัน",
    cancelText = "ยกเลิก",
    variant = "primary",
  } = {}) => {
    return new Promise((resolve) => {
      confirmState.value = {
        open: true,
        title,
        message,
        confirmText,
        cancelText,
        variant,
        resolve,
      };
    });
  };

  const handleConfirm = (result) => {
    if (confirmState.value.resolve) {
      confirmState.value.resolve(result);
    }
    confirmState.value.open = false;
    confirmState.value.resolve = null;
  };

  return {
    toasts,
    showToast,
    removeToast,
    confirmState,
    askConfirm,
    handleConfirm,
  };
});
