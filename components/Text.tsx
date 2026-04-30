import React from "react";
import { Text as RnText, TextProps } from "react-native";

interface CustomTextProps extends TextProps {
  children: React.ReactNode;
  style?: TextProps["style"];
}

const Text = ({ children, style, ...props }: CustomTextProps) => {
  return (
    <RnText style={[{ color: "white" }, style]} {...props}>
      {children}
    </RnText>
  );
};

export default Text;
