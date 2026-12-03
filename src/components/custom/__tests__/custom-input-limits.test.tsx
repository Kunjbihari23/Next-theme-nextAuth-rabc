import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import CustomInput from "@/components/custom/CustomInput";

function Harness(props: {
  integerOnly?: boolean;
  allowNegative?: boolean;
  maxIntegerDigits?: number;
  maxDecimalPlaces?: number;
  isTextArea?: boolean;
  maxLength?: number;
}) {
  const { control } = useForm({ defaultValues: { v: "" } });
  const { maxLength, isTextArea, ...rest } = props;
  return (
    <CustomInput
      name="v"
      control={control}
      label="Value"
      type={isTextArea ? "text" : "number"}
      isTextArea={isTextArea}
      additionalPropsInput={maxLength ? { maxLength } : undefined}
      {...rest}
    />
  );
}

const field = () =>
  document.querySelector('[data-field-name="v"] input, [data-field-name="v"] textarea') as
    | HTMLInputElement
    | HTMLTextAreaElement;

describe("CustomInput typing limits", () => {
  it("cuts whole digits at maxIntegerDigits", () => {
    render(<Harness integerOnly maxIntegerDigits={8} />);
    fireEvent.change(field(), { target: { value: "1".repeat(60) } });
    expect(field()).toHaveValue(11111111);
  });

  it("keeps the minus sign for negative values", () => {
    render(<Harness integerOnly allowNegative maxIntegerDigits={8} />);
    fireEvent.change(field(), { target: { value: "-123456789" } });
    expect(field()).toHaveValue(-12345678);
  });

  it("cuts decimals at maxDecimalPlaces", () => {
    render(<Harness maxIntegerDigits={6} maxDecimalPlaces={2} />);
    fireEvent.change(field(), { target: { value: "1234567.891" } });
    expect(field()).toHaveValue(123456.89);
  });

  it("passes maxLength to a textarea", () => {
    render(<Harness isTextArea maxLength={300} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "300");
  });

  it("textarea has no maxlength when none is given", () => {
    render(<Harness isTextArea />);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("maxlength");
  });
});
