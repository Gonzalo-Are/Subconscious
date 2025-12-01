import { Text, TouchableOpacity, type TouchableOpacityProps } from "react-native";

interface AuthButtonProps extends TouchableOpacityProps {
  children: string;
  variant?: "primary" | "secondary";
  isLoading?: boolean;
}

export function AuthButton({
  children,
  variant = "primary",
  isLoading,
  className,
  disabled,
  ...props
}: AuthButtonProps) {
  const baseStyles = "rounded-xl p-4 items-center justify-center";
  const variantStyles =
    variant === "primary" ? "bg-primary-600" : "bg-transparent border border-neutral-200";
  const textStyles =
    variant === "primary" ? "text-white font-bold text-lg" : "text-neutral-900 font-bold text-lg";

  return (
    <TouchableOpacity
      className={`${baseStyles} ${variantStyles} ${
        disabled || isLoading ? "opacity-50" : ""
      } ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      <Text className={textStyles}>{isLoading ? "Loading..." : children}</Text>
    </TouchableOpacity>
  );
}
