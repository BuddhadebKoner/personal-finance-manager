import { useSyncExternalStore } from "react";

import { toast } from "@/lib/toast";

export function useToasts() {
  return useSyncExternalStore(toast.subscribe, toast.getSnapshot, toast.getSnapshot);
}
