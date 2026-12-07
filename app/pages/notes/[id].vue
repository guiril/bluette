<script setup lang="ts">
import type { Note, UserBook } from '~/types/database';

interface NoteWithBook extends Note {
  user_book: Pick<UserBook, 'id' | 'title' | 'author' | 'cover_url'> | null;
}

definePageMeta({
  hideHeaderBelowLg: true,
});

const route = useRoute('notes-id');
const router = useRouter();
const flashMessage = useFlashMessage();

const toastRef = useTemplateRef('toastRef');

const isConfirmingDelete = ref(false);
const isDeleting = ref(false);

const { data: note, error } = await useFetch<NoteWithBook>(
  `/api/notes/${route.params.id}`,
);

if (error.value) {
  throw createError({
    status: error.value.status ?? 500,
    statusText: error.value.status === 404 ? '找不到這則筆記' : '載入失敗',
    fatal: true,
  });
}

const memoText = computed(() => note.value?.thought || note.value?.content);

const goBack = () => {
  if (router.options.history.state.back) {
    router.back();
    return;
  }

  const fallbackPath = note.value?.user_book
    ? `/books/${note.value.user_book.id}`
    : '/my-books';

  navigateTo(fallbackPath, { replace: true });
};

const openDeleteConfirm = () => {
  isConfirmingDelete.value = true;
};

const handleCancelDelete = () => {
  if (isDeleting.value) return;

  isConfirmingDelete.value = false;
};

const handleConfirmDelete = async () => {
  isDeleting.value = true;

  try {
    await $fetch(`/api/notes/${route.params.id}`, { method: 'DELETE' });

    flashMessage.value = { message: '已刪除 1 則筆記', type: 'neutral' };
    isConfirmingDelete.value = false;
    goBack();
  } catch {
    isConfirmingDelete.value = false;
    toastRef.value?.show('刪除失敗，請稍後再試', 'error');
  } finally {
    isDeleting.value = false;
  }
};
</script>

<template>
  <div v-if="note" class="flex flex-1 flex-col">
    <div class="sticky top-0 z-30 bg-bg-default lg:top-20.25">
      <div class="page-container">
        <div class="mx-auto max-w-200">
          <div class="flex items-center pt-3 pb-2.5 md:py-3.5 lg:pt-5">
            <button
              type="button"
              @click="goBack"
              aria-label="返回"
              class="flex w-11 py-3 pr-3 text-text-nav cursor-pointer md:w-12 md:pt-3.75 md:pr-3.5 md:pb-3.25"
            >
              <Icon name="bluette:arrow-left" class="size-5" />
            </button>
            <div class="flex ml-auto">
              <button
                type="button"
                aria-label="刪除筆記"
                @click="openDeleteConfirm"
                class="flex w-11 pl-6 py-3 text-text-nav cursor-pointer md:w-12 md:pl-7 md:py-3.5"
              >
                <Icon name="bluette:trash" class="size-5" />
              </button>
              <!-- Hidden until note editing is built -->
              <button
                v-if="false"
                type="button"
                aria-label="編輯筆記"
                class="flex w-11 pl-6 py-3 text-text-nav cursor-pointer md:w-12 md:pl-7 md:py-3.5"
              >
                <Icon name="bluette:edit" class="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="page-container pb-24">
      <div class="mx-auto max-w-200">
        <div class="pt-5">
          <div class="flex flex-col items-start gap-4">
            <span
              class="px-1 py-0.75 font-sans text-xs/3.5 font-semibold tracking-[0.02em] text-text-default rounded-[3px]"
              :class="note.excerpt ? 'bg-[#ADC4FA]' : 'bg-[#FAADB3]'"
            >
              {{ note.excerpt ? '書摘' : '隨記' }}
            </span>
            <p
              v-if="note.excerpt"
              class="font-serif text-accent-sm/[1.6] whitespace-pre-line text-text-default"
            >
              {{ note.excerpt }}
            </p>
            <p
              v-else
              class="font-sans text-xl/relaxed whitespace-pre-line text-text-default"
            >
              {{ memoText }}
            </p>
          </div>
          <div v-if="note.excerpt && note.thought" class="mt-10">
            <p
              class="font-sans text-body-sm font-medium tracking-[0.01em] text-text-default"
            >
              我的想法：
            </p>
            <p
              class="mt-1 font-sans text-lg/[1.6] tracking-[0.01em] whitespace-pre-line text-text-nav"
            >
              {{ note.thought }}
            </p>
          </div>
        </div>
      </div>
    </div>
    <div
      class="fixed inset-x-0 bottom-0 z-30 border-t border-border-disabled/60 bg-bg-muted"
    >
      <div class="page-container">
        <div
          class="flex gap-4 mx-auto max-w-200 py-4 font-sans text-xs/4.5 text-text-muted"
        >
          <p class="truncate">
            <span v-if="note.user_book" class="text-text-nav">
              《{{ note.user_book.title }}》
            </span>
            <template v-if="note.page !== null">第 {{ note.page }} 頁</template>
          </p>
          <time :datetime="note.created_at" class="ml-auto shrink-0">
            {{ formatNoteDate(note.created_at) }}
          </time>
        </div>
      </div>
    </div>
    <BaseConfirmModal
      :open="isConfirmingDelete"
      title="要刪除這則筆記嗎？"
      message="刪除後，這則筆記將從本書的筆記列表中移除"
      confirm-label="刪除筆記"
      variant="danger"
      :is-confirming="isDeleting"
      @confirm="handleConfirmDelete"
      @cancel="handleCancelDelete"
    />
    <BaseToast ref="toastRef" />
  </div>
</template>
