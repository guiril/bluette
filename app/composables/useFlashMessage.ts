export type ToastType = 'success' | 'neutral' | 'error';

interface FlashMessage {
  message: string;
  type: ToastType;
}

export const useFlashMessage = () =>
  useState<FlashMessage | null>('flash-message', () => null);
