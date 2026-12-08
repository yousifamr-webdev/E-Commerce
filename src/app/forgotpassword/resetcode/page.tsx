"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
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
import RecoveryStepper from "../../_components/AuthShell/RecoveryStepper";
import {
  resetCodeSchema,
  resetCodeSchemaType,
} from "../../schema/resetCode.schema";

/** Step 2 of password recovery: verify the emailed reset code. */
export default function ResetCode() {
  const [isLoading, setIsLoading] = useState(false);
  const [savedEmail, setSavedEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSavedEmail(sessionStorage.getItem("grabit_reset_email") ?? "");
    }
  }, []);

  const resetCodeForm = useForm<resetCodeSchemaType>({
    defaultValues: { resetCode: "" },
    resolver: zodResolver(resetCodeSchema),
  });

  async function handleVerifyResetCode(values: resetCodeSchemaType) {
    setIsLoading(true);
    try {
      const res = await fetch("/api/verifyResetCode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (data.status === "Success") {
        toast.success("Reset code verified", { position: "top-center" });
        resetCodeForm.reset();
        router.push("/forgotpassword/resetpassword");
      } else {
        toast.error(data.message || "Invalid reset code", {
          position: "top-center",
        });
      }
    } catch {
      toast.error("An unexpected error occurred", { position: "top-center" });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Step 2 of 3"
      brandTitle="Check your inbox for the reset code."
      brandDescription="Enter the verification code we sent to confirm your identity before choosing a new password."
      highlights={[
        "Code verification expires in 10 minutes",
        "Check spam or promotions if not received",
        "Your existing password stays safe until step 3",
      ]}
      formTitle="Verify reset code"
      formSubtitle="Paste or type the verification code sent to your email."
      topSlot={<RecoveryStepper currentStep={2} />}
    >
      {savedEmail && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/15 bg-secondary/60 px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 text-secondary-foreground">
            <MailCheck className="size-4 shrink-0 text-primary" />
            <span>
              Code sent to <strong>{savedEmail}</strong>
            </span>
          </span>
          <Link
            href="/forgotpassword"
            className="font-semibold text-primary hover:underline"
          >
            Use a different email
          </Link>
        </div>
      )}

      <Form {...resetCodeForm}>
        <form
          onSubmit={resetCodeForm.handleSubmit(handleVerifyResetCode)}
          className="space-y-4"
        >
          <FormField
            control={resetCodeForm.control}
            name="resetCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-semibold text-foreground">
                  Verification Code
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your reset code"
                    type="text"
                    inputMode="numeric"
                    className="h-10 rounded-xl font-mono tracking-widest"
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
                <span>Verifying code...</span>
              </>
            ) : (
              <>
                <span>Verify code</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5 text-xs sm:text-sm">
        <Link
          href="/forgotpassword"
          className="font-semibold text-muted-foreground hover:text-primary hover:underline"
        >
          Use a different email
        </Link>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </AuthShell>
  );
}
