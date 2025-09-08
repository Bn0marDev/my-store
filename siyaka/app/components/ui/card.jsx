export function Card({ className = "", ...props }) {
  return <div className={`bg-[var(--card-bg)] rounded-2xl border border-[var(--border)] shadow-sm ${className}`} {...props} />;
}

export function CardHeader({ className = "", ...props }) {
  return <div className={`px-5 pt-5 ${className}`} {...props} />;
}

export function CardContent({ className = "", ...props }) {
  return <div className={`px-5 pb-5 ${className}`} {...props} />;
}

export function CardFooter({ className = "", ...props }) {
  return <div className={`px-5 pb-5 ${className}`} {...props} />;
}



