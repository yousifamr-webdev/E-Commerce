"use client";

import React, { useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import getMyToken from "@/utilities/getMyToken";
import {
  updatePasswordSchema,
  updatePasswordSchemaType,
} from "@/app/schema/updatePassword.schema";
import { getApiErrorMessage } from "./profileUtils";

type PasswordFieldName = keyof updatePasswordSchemaType;

const PASSWORD_FIELDS: {
  name: PasswordFieldName;
  label: string;
  placeholder: string;
}[] = [
  {
    name: "currentPassword",
    label: "Current Password",
    placeholder: "Enter current password",
  },
  {
    name: "password",
    label: "New Password",
    placeholder: "Enter new password",
  },
  {
    name: "rePassword",
    label: "Confirm New Password",
    placeholder: "Re-enter new password",
  },
];

interface ChangePasswordSheetProps {
  onPasswordChanged: () => void;
  className?: string;
}

/** Slide-over Sheet drawer for updating the user's account password. */
export default function ChangePasswordSheet({
  onPasswordChanged,
  className,
}: ChangePasswordSheetProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [visibleFields, setVisibleFields] = useState<
    Record<PasswordFieldName, boolean>
  >({
    currentPassword: false,
    password: false,
    rePassword: false,
  });

  const form = useForm<updatePasswordSchemaType>({
    defaultValues: {
      currentPassword: "",
      password: "",
      rePassword: "",
    },
    resolver: zodResolver(updatePasswordSchema),
  });

  function toggleVisibility(field: PasswordFieldName) {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  async function handleSubmit(values: updatePasswordSchemaType) {
    setSubmitting(true);
    try {
      const token = await getMyToken();
      if (!token) {
        toast.error("Please login first!", { position: "top-center" });
        return;
      }

      const res = await axios.put(
        "https://ecommerce.routemisr.com/api/v1/users/changeMyPassword",
        values,
        { headers: { token } }
      );

      if (res.data?.message === "success") {
        toast.success("Password updated. Please sign in again.", {
          position: "top-center",
        });
        form.reset();
        setOpen(false);
        onPasswordChanged();
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err), { position: "top-center" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          form.reset();
        }
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          className={cn(
            "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white/15 px-5 text-xs font-medium text-white/90 capitalize shadow-xs backdrop-blur-xs transition-all hover:bg-white/15 hover:brightness-95 active:scale-[0.98] sm:text-sm",
            className
          )}
        >
          <KeyRound className="size-3.5" />
          <span>Change password</span>
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-gray-100 px-6 py-5">
          <SheetTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-primary">
              <KeyRound className="size-4" />
            </span>
            <span>Change Password</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Update your password to keep your Grabit account secure.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-primary/15 bg-secondary/70 p-3.5 text-xs text-secondary-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              Use at least <strong>6 characters</strong> including an uppercase
              letter, lowercase letter, number, and special symbol. You&apos;ll
              be signed out after updating.
            </p>
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-4"
            >
              {PASSWORD_FIELDS.map(({ name, label, placeholder }) => {
                const isVisible = visibleFields[name];
                return (
                  <FormField
                    key={name}
                    control={form.control}
                    name={name}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold text-foreground">
                          {label}
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder={placeholder}
                              type={isVisible ? "text" : "password"}
                              className="h-10 rounded-xl pr-10"
                              {...field}
                            />
                            <button
                              type="button"
                              onClick={() => toggleVisibility(name)}
                              aria-label={
                                isVisible
                                  ? `Hide ${label.toLowerCase()}`
                                  : `Show ${label.toLowerCase()}`
                              }
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                            >
                              {isVisible ? (
                                <EyeOff className="size-4" />
                              ) : (
                                <Eye className="size-4" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                );
              })}

              <Button
                type="submit"
                disabled={submitting}
                className="mt-2 h-10 w-full cursor-pointer rounded-full text-xs font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <span>Update password</span>
                )}
              </Button>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
