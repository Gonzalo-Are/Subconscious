import { create } from "zustand";

interface NotificationState {
  enabled: boolean;
  daysBefore: number;
  setEnabled: (v: boolean) => void;
  setDaysBefore: (v: number) => void;
}

export const useNotificationSettings = create<NotificationState>((set) => ({
  enabled: false,
  daysBefore: 3,
  setEnabled: (v) => set({ enabled: v }),
  setDaysBefore: (v) => set({ daysBefore: v }),
}));
