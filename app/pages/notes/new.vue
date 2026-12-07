<script setup lang="ts">
import type { Note } from '~/types/database';

const EXCERPT_MAX_LENGTH = 200;
const THOUGHT_MAX_LENGTH = 300;
const COUNTER_VISIBLE_RATIO = 0.8;

definePageMeta({
  hideHeaderBelowLg: true,
});

const route = useRoute('notes-new');
const router = useRouter();
const flashMessage = useFlashMessage();

const toastRef = useTemplateRef('toastRef');
const excerptRef = useTemplateRef('excerptRef');
const thoughtRef = useTemplateRef('thoughtRef');

const excerpt = ref('');
const page = ref('');
const thought = ref('');
const isExcerptMissing = ref(false);
const isSaving = ref(false);
const keyboardOffset = ref(0);

const userBookId = computed(() =>
  typeof route.query.book === 'string' ? route.query.book : null,
);

const isExcerptCounterVisible = computed(
  () => excerpt.value.length >= EXCERPT_MAX_LENGTH * COUNTER_VISIBLE_RATIO,
);
const isThoughtCounterVisible = computed(
  () => thought.value.length >= THOUGHT_MAX_LENGTH * COUNTER_VISIBLE_RATIO,
);

const resizeTextarea = (textarea: HTMLTextAreaElement | null) => {
  if (!textarea) return;

  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
};

const handleExcerptInput = () => {
  isExcerptMissing.value = false;
  resizeTextarea(excerptRef.value);
};

const handlePageInput = () => {
  page.value = page.value.replace(/\D/g, '');
};

const goBack = () => {
  if (router.options.history.state.back) {
    router.back();
    return;
  }

  const fallbackPath = userBookId.value
    ? `/books/${userBookId.value}`
    : '/my-books';

  navigateTo(fallbackPath, { replace: true });
};

const clearAll = async () => {
  excerpt.value = '';
  page.value = '';
  thought.value = '';
  isExcerptMissing.value = false;

  await nextTick();
  resizeTextarea(excerptRef.value);
  resizeTextarea(thoughtRef.value);
  excerptRef.value?.focus();
};

const handleSubmit = async () => {
  if (!excerpt.value.trim()) {
    isExcerptMissing.value = true;
    excerptRef.value?.focus();
    return;
  }

  isSaving.value = true;

  try {
    await $fetch<Note>('/api/notes', {
      method: 'POST',
      body: {
        user_book_id: userBookId.value,
        excerpt: excerpt.value,
        page: page.value ? Number(page.value) : null,
        thought: thought.value,
      },
    });

    flashMessage.value = { message: '新增 1 則筆記', type: 'success' };
    goBack();
  } catch {
    toastRef.value?.show('儲存失敗，請稍後再試', 'error');
  } finally {
    isSaving.value = false;
  }
};

const updateKeyboardOffset = () => {
  const viewport = window.visualViewport;

  if (!viewport) return;

  keyboardOffset.value = Math.max(
    0,
    window.innerHeight - viewport.height - viewport.offsetTop,
  );
};

onMounted(() => {
  excerptRef.value?.focus();

  window.visualViewport?.addEventListener('resize', updateKeyboardOffset);
  window.visualViewport?.addEventListener('scroll', updateKeyboardOffset);
});

onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener('resize', updateKeyboardOffset);
  window.visualViewport?.removeEventListener('scroll', updateKeyboardOffset);
});
</script>

<template>
  <form class="flex flex-1 flex-col" @submit.prevent="handleSubmit">
    <div class="sticky top-0 z-30 bg-bg-default lg:top-20.25">
      <div
        class="page-container grid grid-cols-[1fr_auto_1fr] items-center pt-3 pb-2.5 md:py-3.5"
      >
        <button
          type="button"
          @click="goBack"
          aria-label="返回"
          class="flex w-11 py-3 pr-3 text-text-nav cursor-pointer md:w-12 md:pt-3.75 md:pr-3.5 md:pb-3.25"
        >
          <Icon name="bluette:arrow-left" class="size-5" />
        </button>
        <h1 class="font-sans text-body-md font-medium text-text-default">
          寫下筆記
        </h1>
        <button
          type="button"
          @click="goBack"
          class="justify-self-end w-11 py-2.5 pl-3 font-sans text-body-md text-right text-text-muted cursor-pointer"
        >
          取消
        </button>
      </div>
    </div>
    <div class="page-container flex flex-col pb-24">
      <div role="tablist" class="flex gap-6 py-2.5 font-sans text-body-sm">
        <button
          type="button"
          role="tab"
          aria-selected="true"
          class="flex items-center h-11 text-text-default border-b-2 border-border-emphasis cursor-pointer"
        >
          書中摘句
        </button>
        <!-- Hidden until the free-form note tab is built -->
        <button
          v-if="false"
          type="button"
          role="tab"
          aria-selected="false"
          class="flex items-center h-11 font-medium tracking-[0.01em] text-text-muted border-b-2 border-transparent cursor-pointer"
        >
          隨手寫下
        </button>
      </div>
      <div class="flex flex-col gap-5 py-4">
        <div class="flex flex-col">
          <label
            for="note-excerpt"
            class="font-sans text-xs/4.5 font-bold"
            :class="excerpt ? 'text-text-muted' : 'text-text-default'"
          >
            摘句（必填）
          </label>
          <textarea
            id="note-excerpt"
            ref="excerptRef"
            v-model="excerpt"
            :maxlength="EXCERPT_MAX_LENGTH"
            :aria-invalid="isExcerptMissing"
            :aria-describedby="
              isExcerptMissing ? 'note-excerpt-error' : undefined
            "
            rows="1"
            placeholder="輸入書裡的句子…"
            class="min-h-23 mt-1 font-sans text-body-md font-medium text-text-default bg-transparent caret-text-brand resize-none outline-none placeholder:text-body-sm placeholder:text-text-placeholder"
            @input="handleExcerptInput"
          ></textarea>
          <p
            v-if="isExcerptMissing"
            id="note-excerpt-error"
            class="mt-1 font-sans text-ui-caption text-text-danger"
          >
            請輸入摘句
          </p>
          <p
            v-if="isExcerptCounterVisible"
            class="mt-1 self-end font-sans text-ui-caption"
            :class="
              excerpt.length >= EXCERPT_MAX_LENGTH
                ? 'text-text-danger'
                : 'text-text-muted'
            "
          >
            {{ excerpt.length }}/{{ EXCERPT_MAX_LENGTH }}
          </p>
        </div>
        <div class="flex flex-col">
          <label
            for="note-page"
            class="font-sans text-xs/4.5 font-bold"
            :class="page ? 'text-text-muted' : 'text-text-default'"
          >
            頁碼（選填）
          </label>
          <input
            id="note-page"
            v-model="page"
            type="text"
            inputmode="numeric"
            maxlength="5"
            placeholder="例如 42"
            class="h-6 mt-1 font-sans text-body-md font-medium text-text-default bg-transparent caret-text-brand outline-none placeholder:text-body-sm placeholder:text-text-placeholder"
            @input="handlePageInput"
          />
        </div>
        <div class="flex flex-col">
          <label
            for="note-thought"
            class="font-sans text-xs/4.5 font-bold"
            :class="thought ? 'text-text-muted' : 'text-text-default'"
          >
            我的想法（選填）
          </label>
          <textarea
            id="note-thought"
            ref="thoughtRef"
            v-model="thought"
            :maxlength="THOUGHT_MAX_LENGTH"
            rows="1"
            placeholder="這句話讓你想到什麼？"
            class="min-h-18 mt-1 font-sans text-body-md font-medium text-text-default bg-transparent caret-text-brand resize-none outline-none placeholder:text-body-sm placeholder:text-text-placeholder"
            @input="resizeTextarea(thoughtRef)"
          ></textarea>
          <p
            v-if="isThoughtCounterVisible"
            class="mt-1 self-end font-sans text-ui-caption"
            :class="
              thought.length >= THOUGHT_MAX_LENGTH
                ? 'text-text-danger'
                : 'text-text-muted'
            "
          >
            {{ thought.length }}/{{ THOUGHT_MAX_LENGTH }}
          </p>
        </div>
      </div>
    </div>
    <div
      class="fixed inset-x-0 bottom-0 z-30 border-t border-border-disabled/60 bg-bg-default"
      :style="{ transform: `translateY(-${keyboardOffset}px)` }"
    >
      <div class="page-container flex items-center justify-between py-2">
        <button
          type="button"
          class="flex items-center gap-1 font-sans text-xs/4.5 font-medium text-text-nav cursor-pointer"
          @click="clearAll"
        >
          <Icon name="bluette:trash" class="size-3.5" />
          全部清除
        </button>
        <BaseButton type="submit" size="sm" :is-loading="isSaving">
          儲存筆記
        </BaseButton>
      </div>
    </div>
    <BaseToast ref="toastRef" />
  </form>
</template>
