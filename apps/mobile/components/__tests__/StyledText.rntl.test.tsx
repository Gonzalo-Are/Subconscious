import { render } from "@testing-library/react-native";
import * as React from "react";

import { MonoText } from "../StyledText";

test("renders children text", () => {
  const { getByText } = render(<MonoText>Hello</MonoText>);
  expect(getByText("Hello")).toBeTruthy();
});
