"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Check, Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import setNewPassword from "@/api/resetPassword.api";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import AuthShell from "../../_components/AuthShell/AuthShell";
import PasswordInput from "../../_components/AuthShell/PasswordInput";
import RecoveryStepper from "../../_components/AuthShell/RecoveryStepper";
import {
  resetPasswordSchema,
  resetPasswordSchemaType,
} from "../../schema/resetPassword.schema";

/** Step 3 of password recovery: set a new password after code verification. */
export default function ResetPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const resetForm = useForm<resetPasswordSchemaType>({
    defaultValues: {
      email: "",
      newPassword: "",
    },
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("grabit_reset_email");
      if (saved) {
        resetForm.setValue("email", saved);
      }
    }
  }, [resetForm]);

  async function handleResetPassword(values: resetPasswordSchemaType) {
    setIsLoading(true);
    try {
      const codeRes = await setNewPassword(values);

      if (codeRes?.token) {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("grabit_reset_email");
        }
        toast.success("Your password was updated successfully", {
          position: "top-center",
        });
        resetForm.reset();
        router.push("/login");
      } else {
        toast.error(codeRes?.message || "An unexpected error has occurred", {
          position: "top-center",
        });
      }
    } catch {
      toast.error("Unable to update password right now", {
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Step 3 of 3"
      brandTitle="Choose a fresh, strong password."
      brandDescription="Once saved, you can immediately sign back into your Grabit account with your new password."
      highlights={[
        "At least 6 characters long",
        "Mix uppercase, lowercase, number & symbol",
        "Instant redirect to Sign In on success",
      ]}
      formTitle="Set new password"
      formSubtitle="Confirm your email and enter your new Grabit password."
      topSlot={<RecoveryStepper currentStep={3} />}
    >
      <Form {...resetForm}>
        <form
          onSubmit={resetForm.handleSubmit(handleResetPassword)}
          className="space-y-4"
        >
          <FormField
            control={resetForm.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-foreground">
                  Email Address
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    className="h-10 rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={resetForm.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-foreground">
                  New Password
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    toggleLabel="new password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-secondary/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-secondary-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Use at least 6 characters including an uppercase letter, lowercase
              letter, number, and symbol.
            </span>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full cursor-pointer rounded-full text-sm font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Updating password...</span>
              </>
            ) : (
              <>
                <Check className="size-4" />
                <span>Save new password</span>
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-6 border-t border-gray-100 pt-5 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline sm:text-sm"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthShell>
  );
}
