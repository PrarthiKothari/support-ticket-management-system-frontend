"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/auth/password-input";
import { ApiError } from "@/lib/api/error";
import { validateRegisterForm, type RegisterFieldErrors } from "@/lib/validators/auth";
import { registerUser } from "@/services/auth.service";
import type { RegisterDto, RegisterFormValues } from "@/types/auth";

const INITIAL_VALUES: RegisterFormValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = React.useState<RegisterFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<RegisterFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function handleChange(field: keyof RegisterFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateRegisterForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      toast.error("Validation error", {
        description: firstError ?? "Please check the highlighted fields.",
      });
      return;
    }

    const payload: RegisterDto = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    };

    setIsSubmitting(true);
    try {
      const { message, user } = await registerUser(payload);
      toast.success(message, {
        description: `Welcome, ${user.name}!`,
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
            : "Unable to create account. Please try again.";
      toast.error("Registration failed", { description });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="space-y-1">
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>
          Enter your details below to register for support access.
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
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="John Doe"
              autoComplete="off"
              maxLength={100}
              value={values.name}
              onChange={(e) => handleChange("name", e.target.value)}
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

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
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              maxLength={72}
              value={values.password}
              onChange={(e) => handleChange("password", e.target.value)}
              aria-invalid={Boolean(errors.password)}
              disabled={isSubmitting}
            />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              maxLength={72}
              value={values.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
              aria-invalid={Boolean(errors.confirmPassword)}
              disabled={isSubmitting}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">
                {errors.confirmPassword}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus />
                Create account
              </>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

