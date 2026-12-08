"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import forgotPasswordResetCode from "@/api/forgotPassword.api";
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
import AuthShell from "../_components/AuthShell/AuthShell";
import RecoveryStepper from "../_components/AuthShell/RecoveryStepper";
import {
  forgotPasswordSchema,
  forgotPasswordSchemaType,
} from "../schema/forgotPassword.schema";

/** Step 1 of password recovery: request an email reset code. */
export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const emailForm = useForm<forgotPasswordSchemaType>({
    defaultValues: { email: "" },
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function sendResetCode(values: forgotPasswordSchemaType) {
    setIsLoading(true);
    try {
      const emailRes = await forgotPasswordResetCode(values);

      if (emailRes?.statusMsg === "success") {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("grabit_reset_email", values.email);
        }
        toast.success(emailRes.message || "Reset code sent to your email", {
          position: "top-center",
        });
        emailForm.reset();
        router.push("/forgotpassword/resetcode");
      } else {
        toast.error(emailRes?.message || "An unexpected error has occurred", {
          position: "top-center",
        });
      }
    } catch {
      toast.error("Unable to send reset code right now", {
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Account Recovery"
      brandTitle="Forgot your password? No problem."
      brandDescription="Enter the email linked to your Grabit account and we will send you a one-time verification code."
      highlights={[
        "Step 1: Enter your account email",
        "Step 2: Verify the emailed code",
        "Step 3: Choose a strong new password",
      ]}
      formTitle="Reset your password"
      formSubtitle="We'll email a 6-digit verification code to get you back in."
      topSlot={<RecoveryStepper currentStep={1} />}
    >
      <Form {...emailForm}>
        <form
          onSubmit={emailForm.handleSubmit(sendResetCode)}
          className="space-y-4"
        >
          <FormField
            control={emailForm.control}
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

          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full cursor-pointer rounded-full text-sm font-semibold"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Sending reset code...</span>
              </>
            ) : (
              <>
                <span>Send reset code</span>
                <ArrowRight className="size-4" />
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
