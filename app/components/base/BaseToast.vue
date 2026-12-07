<script setup lang="ts">
import type { ToastType } from '~/composables/useFlashMessage';

const HIDE_DELAY_MS = 2000;

const message = ref('');
const type = ref<ToastType>('success');
const isVisible = ref(false);

let hideTimeoutId: ReturnType<typeof setTimeout> | undefined;

const show = (toastMessage: string, toastType: ToastType = 'success') => {
  message.value = toastMessage;
  type.value = toastType;
  isVisible.value = true;

  clearTimeout(hideTimeoutId);
  hideTimeoutId = setTimeout(() => {
    isVisible.value = false;
  }, HIDE_DELAY_MS);
};

defineExpose({ show });
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-500"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isVisible"
      class="fixed top-12 left-1/2 z-60 flex items-center gap-3 max-w-[calc(100%-2.5rem)] px-4 py-2.5 -translate-x-1/2 rounded-md drop-shadow-[0_12px_16px_#11111124]"
      :class="type === 'success' ? 'bg-bg-success-emphasis' : 'bg-ink'"
    >
      <span
        v-if="type === 'success'"
        class="flex shrink-0 items-center justify-center size-4.5 text-bg-success-emphasis bg-bg-default rounded-full"
      >
        <Icon name="bluette:tick" class="size-3.5" />
      </span>
      <p
        class="truncate font-sans text-sm/6 font-medium tracking-[0.01em] text-text-on-inverse"
      >
        {{ message }}
      </p>
    </div>
  </Transition>
</template>
