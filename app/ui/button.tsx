import { Slot } from "@radix-ui/react-slot";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
type Props = React.ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "primary" | "outline";
};
export function Button({
  asChild = false,
  variant = "outline",
  className,
  ...props
}: Props) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={twMerge(
        clsx("control", variant === "primary" && variant, className),
      )}
      {...props}
    />
  );
}
