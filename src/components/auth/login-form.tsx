"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { ApiError } from "@/lib/api/error";
import { validateLoginForm, type LoginFieldErrors } from "@/lib/validators/auth";
import { loginUser } from "@/services/auth.service";
import type { LoginDto } from "@/types/auth";

const INITIAL_VALUES: LoginDto = {
  email: "",
  password: "",
};

export function LoginForm() {
  const router = useRouter();
  const [values, setValues] = React.useState<LoginDto>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<LoginFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function handleChange(field: keyof LoginDto, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateLoginForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      toast.error("Validation error", {
        description: firstError ?? "Please check the highlighted fields."
      });
      return;
    }

    const payload: LoginDto = {
      email: values.email.trim(),
      password: values.password
    };

    setIsSubmitting(true);
    try {
      const { message, user } = await loginUser(payload);
      toast.success(message, {
        description: `Welcome back, ${user.name}.`,
      });
      setValues(INITIAL_VALUES);
      setErrors({});
      router.push(user.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch (error) {
      const description =
        error instanceof ApiError && error.details.length > 1
          ? error.details.join(" • ")
          : error instanceof Error
            ? error.message
            : "Unable to sign in. Please try again.";
      toast.error("Sign in failed", { description });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>
          Enter your email and password to access your support dashboard.
        </CardDescription>
      </CardHeader>

      <form
        onSubmit={handleSubmit}
        noValidate
        autoComplete="off"
        className="flex flex-col gap-6"
      >
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="john.doe@example.com"
              autoComplete="off"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="new-password"
              value={values.password}
              onChange={(e) => handleChange("password", e.target.value)}
              aria-invalid={Boolean(errors.password)}
              disabled={isSubmitting}
            />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn />
                Sign in
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

