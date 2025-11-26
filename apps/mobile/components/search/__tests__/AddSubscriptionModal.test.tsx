import { fireEvent, render } from "@testing-library/react-native";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

jest.mock("react-native/Libraries/Modal/Modal", () => {
  const React = require("react");
  const Modal = ({ children }: { children: unknown }) => children as unknown as JSX.Element;
  Modal.displayName = "Modal";
  return { __esModule: true, default: Modal };
});

import AddSubscriptionModal from "../AddSubscriptionModal";

jest.mock("react-native-calendars", () => {
  const React = require("react");
  const { View, Text, TouchableOpacity } = require("react-native");
  return {
    Calendar: ({
      onDayPress,
      initialDate,
      markedDates,
    }: {
      onDayPress: (day: { dateString: string }) => void;
      initialDate: string;
      markedDates: Record<string, unknown>;
    }) => {
      return (
        <View>
          <Text testID="initialDate">{initialDate}</Text>
          <Text testID="markedDate">{Object.keys(markedDates)[0]}</Text>
          <TouchableOpacity onPress={() => onDayPress({ dateString: "2030-01-02" })}>
            <Text>pick-2030-01-02</Text>
          </TouchableOpacity>
        </View>
      );
    },
  };
});

describe("AddSubscriptionModal", () => {
  const baseHit = {
    name: "Netflix",
    merchant_slug: "netflix",
    billing: { price: 12.34, interval: "monthly" as const },
  };

  it("renders details with merchant_slug when merchantName not provided", () => {
    const { getByText } = render(
      <AddSubscriptionModal visible onClose={jest.fn()} onConfirm={jest.fn()} hit={baseHit} />,
    );

    expect(getByText("Netflix")).toBeTruthy();
    expect(getByText("netflix • $12.34 / monthly")).toBeTruthy();
  });

  it("shows today's date as default initial and marked", () => {
    const today = new Date().toISOString().split("T")[0];
    const { getByTestId } = render(
      <AddSubscriptionModal visible onClose={jest.fn()} onConfirm={jest.fn()} hit={baseHit} />,
    );
    expect(getByTestId("initialDate").props.children).toBe(today);
    expect(getByTestId("markedDate").props.children).toBe(today);
  });

  it("calls onConfirm with selected date after picking and pressing Add", () => {
    const onConfirm = jest.fn();
    const { getByText } = render(
      <AddSubscriptionModal visible onClose={jest.fn()} onConfirm={onConfirm} hit={baseHit} />,
    );
    fireEvent.press(getByText("pick-2030-01-02"));
    fireEvent.press(getByText("Add"));
    expect(onConfirm).toHaveBeenCalledWith("2030-01-02");
  });

  it("calls onClose when pressing Cancel", () => {
    const onClose = jest.fn();
    const { getByText } = render(
      <AddSubscriptionModal visible onClose={onClose} onConfirm={jest.fn()} hit={baseHit} />,
    );
    fireEvent.press(getByText("Cancel"));
    expect(onClose).toHaveBeenCalled();
  });

  it("renders a logo Image when logoBase64 is provided", () => {
    const { getByTestId } = render(
      <AddSubscriptionModal
        visible
        onClose={jest.fn()}
        onConfirm={jest.fn()}
        hit={baseHit}
        logoBase64="abcd"
      />,
    );
    const img = getByTestId("subscription-logo");
    expect(img.props.source.uri).toBe("data:image/webp;base64,abcd");
  });
});
