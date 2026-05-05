import { ReactNode } from "react";
import { Card, Alert } from "./ui";

interface AuthFormProps {
  title: string;
  subtitle?: string;
  icon: string;
  children: ReactNode;
  error?: string | null;
  success?: string | null;
  className?: string;
}

export function AuthForm({ 
  title, 
  subtitle, 
  icon, 
  children, 
  error, 
  success, 
  className = "" 
}: AuthFormProps) {
  return (
    <div className={`mx-auto flex max-w-xl flex-1 flex-col gap-8 px-6 py-16 ${className}`}>
      <div className="text-center space-y-4">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent/80 text-xl font-bold text-white shadow-lg mb-6">
          {icon}
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-lg leading-relaxed text-muted-foreground max-w-md mx-auto">
            {subtitle}
          </p>
        )}
      </div>

      <Card className="w-full">
        {error && <Alert tone="error" className="mb-6">{error}</Alert>}
        {success && <Alert tone="success" className="mb-6">{success}</Alert>}
        {children}
      </Card>
    </div>
  );
}