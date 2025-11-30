import { Text, useTheme } from "@/components/Themed";
import type { Subscription } from "@/types/subscription";
import type React from "react";
import { useEffect, useState } from "react";
import { Modal, TouchableOpacity, View } from "react-native";
import { Calendar, type DateData } from "react-native-calendars";

interface EditSubscriptionDateModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (newDate: string) => void;
  subscription: Subscription | null;
}

export default function EditSubscriptionDateModal({
  visible,
  onClose,
  onConfirm,
  subscription,
}: EditSubscriptionDateModalProps): React.ReactElement {
  const { colors } = useTheme();
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split("T")[0],
  );

  // Reset date when modal opens or subscription changes
  useEffect(() => {
    if (visible && subscription) {
      // Ensure we use the subscription's current start date if valid
      const current = subscription.firstChargeDate.split("T")[0];
      setSelectedDateStr(current);
    }
  }, [visible, subscription]);

  const handleConfirm = (): void => {
    onConfirm(selectedDateStr);
    onClose();
  };

  if (!subscription) return <View />;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center bg-black/40 px-4">
        <View className="w-full bg-white rounded-xl border border-neutral-200 p-4">
          <View className="flex-row items-center gap-3 mb-4">
            <View>
              <Text className="text-lg font-semibold text-neutral-900">Edit Start Date</Text>
              <Text className="text-xs text-neutral-500">{subscription.name}</Text>
            </View>
          </View>

          <Text className="text-sm font-medium text-neutral-900 mb-2">
            Select the date you were first charged for this subscription
          </Text>

          <View className="mb-4">
            <Calendar
              onDayPress={(day: DateData) => setSelectedDateStr(day.dateString)}
              initialDate={selectedDateStr}
              markedDates={{ [selectedDateStr]: { selected: true } }}
              theme={{
                selectedDayBackgroundColor: colors.primary,
                todayTextColor: colors.primary,
                monthTextColor: "#171717", // neutral-900
                dayTextColor: "#171717",
                textDisabledColor: "#a3a3a3", // neutral-400
                arrowColor: "#171717",
              }}
            />
          </View>

          <View className="flex-row justify-end gap-3">
            <TouchableOpacity onPress={onClose} className="py-2.5 px-4 rounded-lg bg-neutral-100">
              <Text className="font-semibold text-neutral-900">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              className="py-2.5 px-4 rounded-lg bg-primary-500"
            >
              <Text className="font-semibold text-white">Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
