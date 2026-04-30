import { Secondary } from "@/utils/colors";
import React from "react";
import { StyleSheet, TextInput, TextInputProps } from "react-native";

const Input = (props: TextInputProps) => {
  const { style, ...rest } = props;

  return (
    <TextInput
      style={StyleSheet.flatten([
        {
          padding: 18,
          fontSize: 16,
          borderRadius: 10,
          backgroundColor: Secondary,
          color: "white",
        },
        style,
      ])}
      {...rest}
    />
  );
};

export default Input;
