export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastOptions {
  description?: string;
  duration?: number;
}

export interface ToastMessage extends ToastOptions {
  id: string;
  title: string;
  variant: ToastVariant;
  createdAt: number;
}

type ToastListener = () => void;

const DEFAULT_TOAST_DURATION = 5_000;
let messages: ToastMessage[] = [];
const listeners = new Set<ToastListener>();
const dismissalTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const listener of listeners) listener();
}

function createToast(variant: ToastVariant, title: string, options: ToastOptions = {}) {
  const message: ToastMessage = {
    id: crypto.randomUUID(),
    title,
    variant,
    createdAt: Date.now(),
    duration: DEFAULT_TOAST_DURATION,
    ...options,
  };

  messages = [message, ...messages];
  emit();

  if (message.duration > 0) {
    dismissalTimers.set(
      message.id,
      setTimeout(() => {
        toast.dismiss(message.id);
      }, message.duration),
    );
  }

  return message.id;
}

export const toast = {
  success(title: string, options?: ToastOptions) {
    return createToast("success", title, options);
  },

  error(title: string, options?: ToastOptions) {
    return createToast("error", title, options);
  },

  info(title: string, options?: ToastOptions) {
    return createToast("info", title, options);
  },

  warning(title: string, options?: ToastOptions) {
    return createToast("warning", title, options);
  },

  dismiss(id: string) {
    const timer = dismissalTimers.get(id);
    if (timer) {
      clearTimeout(timer);
      dismissalTimers.delete(id);
    }
    messages = messages.filter((message) => message.id !== id);
    emit();
  },

  clear() {
    for (const timer of dismissalTimers.values()) clearTimeout(timer);
    dismissalTimers.clear();
    messages = [];
    emit();
  },

  subscribe(listener: ToastListener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot() {
    return messages;
  },
};
