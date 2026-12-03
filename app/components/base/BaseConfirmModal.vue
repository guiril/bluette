<script setup lang="ts">
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue';

type ConfirmVariant = 'primary' | 'danger';

const confirmVariantClass: Record<ConfirmVariant, string> = {
  primary: 'bg-button-primary-bg-rest',
  danger: 'bg-button-danger-bg-rest',
};

const {
  open,
  title,
  message,
  confirmLabel = '確認',
  isConfirming = false,
  variant = 'primary',
} = defineProps<{
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  isConfirming?: boolean;
  variant?: ConfirmVariant;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const cancelButtonRef = useTemplateRef('cancelButtonRef');
</script>

<template>
  <TransitionRoot appear :show="open" as="template">
    <Dialog
      class="relative z-50"
      :initial-focus="cancelButtonRef"
      @close="emit('cancel')"
    >
      <TransitionChild
        as="template"
        enter="duration-150 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-100 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-bg-backdrop" />
      </TransitionChild>
      <div class="fixed inset-0 flex items-center justify-center p-5">
        <TransitionChild
          as="template"
          enter="duration-150 ease-out"
          enter-from="scale-95 opacity-0"
          enter-to="scale-100 opacity-100"
          leave="duration-100 ease-in"
          leave-from="scale-100 opacity-100"
          leave-to="scale-95 opacity-0"
        >
          <DialogPanel
            class="relative flex flex-col gap-9 w-full max-w-120 pt-9 px-5 pb-5 text-text-default bg-bg-default rounded-xl shadow-[0_12px_32px_0_#11111124]"
            @keydown="preventImeEscape"
          >
            <div class="flex flex-col gap-1.5 font-sans">
              <DialogTitle class="text-lg/6 font-bold">
                <slot name="title">{{ title }}</slot>
              </DialogTitle>
              <p class="text-sm/5 text-text-muted">{{ message }}</p>
            </div>
            <div class="flex justify-end gap-3">
              <button
                ref="cancelButtonRef"
                type="button"
                :disabled="isConfirming"
                class="flex items-center justify-center h-13 px-5.5 font-sans text-body-md border border-border-default rounded-md shadow-xs outline-button-focus cursor-pointer focus-visible:outline-2 disabled:cursor-default"
                @click="emit('cancel')"
              >
                取消
              </button>
              <button
                type="button"
                :disabled="isConfirming"
                :aria-busy="isConfirming"
                class="flex items-center justify-center gap-2 h-13 px-5.5 font-sans text-body-md text-text-on-inverse rounded-md shadow-xs outline-offset-2 outline-button-focus cursor-pointer focus-visible:outline-2 disabled:cursor-default"
                :class="confirmVariantClass[variant]"
                @click="emit('confirm')"
              >
                <Icon
                  v-if="isConfirming"
                  name="bluette:spinner"
                  class="size-4 animate-spin"
                />
                {{ confirmLabel }}
              </button>
            </div>
            <button
              type="button"
              aria-label="關閉"
              class="absolute top-1 right-1 flex items-center h-10 px-2.5 opacity-60 rounded-md outline-button-focus cursor-pointer focus-visible:outline-2"
              @click="emit('cancel')"
            >
              <Icon name="bluette:close" class="size-5" />
            </button>
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </TransitionRoot>
</template>
