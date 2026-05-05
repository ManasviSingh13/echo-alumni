import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        "rounded-2xl border border-gray-200 bg-white p-8 shadow-sm",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function Badge({ 
  children, 
  variant = "default",
  className = ""
}: { 
  children: ReactNode;
  variant?: "default" | "accent" | "success" | "warning";
  className?: string;
}) {
  const styles = {
    default: "bg-muted text-muted-foreground border-border",
    accent: "bg-accent/10 text-accent border-accent/20",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800",
    warning: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800"
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function Button({
  className = "",
  variant = "primary",
  size = "default",
  asChild = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: "primary" | "secondary" | "ghost" | "outline";
  size?: "sm" | "default" | "lg";
  asChild?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 " +
    "disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    primary: "bg-accent text-accent-foreground hover:bg-accent/90 shadow-md hover:shadow-lg",
    secondary: "bg-muted text-foreground hover:bg-muted/80",
    outline: "border border-border bg-transparent hover:bg-muted",
    ghost: "hover:bg-muted"
  };

  const sizes = {
    sm: "h-9 px-3 text-sm",
    default: "h-11 px-6 text-sm",
    lg: "h-12 px-8 text-base"
  };

  if (asChild && props.children && typeof props.children === 'object') {
    // For asChild functionality - clone the child element with button styles
    return <span className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>{props.children}</span>;
  }
  
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground shadow-sm outline-none transition-colors",
        "placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        props.className || "",
      ].join(" ")}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[
        "min-h-32 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground shadow-sm outline-none transition-colors resize-none",
        "placeholder:text-muted-foreground focus:border-accent focus:ring-2 focus:ring-accent/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        props.className || "",
      ].join(" ")}
    />
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error ? (
        <div className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</div>
      ) : hint ? (
        <div className="text-xs text-muted-foreground">{hint}</div>
      ) : null}
    </div>
  );
}

export function Alert({ tone, children, title, className = "" }: { 
  tone: "info" | "error" | "success" | "warning"; 
  children: ReactNode;
  title?: string;
  className?: string;
}) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-900 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-100",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-100",
    warning: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100",
    info: "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-100"
  };

  const icons = {
    error: "⚠️",
    success: "✅",
    warning: "⚠️", 
    info: "ℹ️"
  };

  return (
    <div className={`rounded-xl border px-4 py-4 ${styles[tone]} ${className}`}>
      <div className="flex gap-3">
        <span className="text-base">{icons[tone]}</span>
        <div className="flex-1 space-y-1">
          {title && <div className="font-semibold text-sm">{title}</div>}
          <div className="text-sm leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}
