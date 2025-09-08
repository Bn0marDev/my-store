"use client";

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

export default function Button({ className = "", variant = "default", size = "md", asChild = false, ...props }) {
  const Comp = asChild ? "span" : "button";
  const base = "inline-flex items-center justify-center rounded-md font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    default: "bg-neutral-900 text-white hover:opacity-90 dark:bg-neutral-100 dark:text-neutral-900",
    outline: "border border-[var(--border)] bg-transparent hover:bg-neutral-50 dark:hover:bg-neutral-800",
    ghost: "bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800",
  };
  const sizes = {
    sm: "h-9 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-11 px-5 text-base",
  };
  return <Comp className={cx(base, variants[variant], sizes[size], className)} {...props} />;
}


