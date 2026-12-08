"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios, { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Info, Loader2 } from "lucide-react";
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
import AuthShell from "../_components/AuthShell/AuthShell";
import PasswordInput from "../_components/AuthShell/PasswordInput";
import { registerSchema, registerSchemaType } from "../schema/register.schema";

/** Account registration page using the shared Grabit AuthShell. */
export default function Register() {
  const [registerLoading, setRegisterLoading] = useState(false);
  const router = useRouter();

  const form = useForm<registerSchemaType>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rePassword: "",
      phone: "",
    },
    resolver: zodResolver(registerSchema),
  });

  async function handleRegister(values: registerSchemaType) {
    setRegisterLoading(true);
    try {
      const res = await axios.post(
        "https://ecommerce.routemisr.com/api/v1/auth/signup",
        values
      );
      if (res.data?.message === "success") {
        toast.success("Your account was created successfully", {
          position: "top-center",
        });
        router.push("/login");
      }
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        const data = err.response?.data as
          | { errors?: { msg?: string }; message?: string }
          | undefined;
        toast.error(
          data?.errors?.msg || data?.message || "Something went wrong",
          { position: "top-center" }
        );
      } else {
        toast.error("Something went wrong", { position: "top-center" });
      }
    } finally {
      setRegisterLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Join Grabit"
      brandTitle="Create your free account in seconds."
      brandDescription="Unlock personalized wishlists, faster checkout, and live delivery tracking on every order."
      highlights={[
        "Save favorite items to your wishlist",
        "Pay online by card or cash on delivery",
        "Manage your profile & orders anytime",
      ]}
      formTitle="Create an account"
      formSubtitle="Fill in your details below to get started."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleRegister)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Full Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Yousif Amr"
                      type="text"
                      autoComplete="name"
                      className="h-10 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Mobile Number
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="01012345678"
                      type="tel"
                      autoComplete="tel"
                      className="h-10 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Password
                  </FormLabel>
                  <FormControl>
                    <PasswordInput
                      placeholder="Create password"
                      autoComplete="new-password"
                      toggleLabel="password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rePassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Confirm Password
                  </FormLabel>
                  <FormControl>
                    <PasswordInput
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                      toggleLabel="confirmation password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-secondary/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-secondary-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Password must be at least 6 characters with an uppercase letter,
              lowercase letter, number, and symbol.
            </span>
          </div>

          <Button
            disabled={registerLoading}
            className="h-11 w-full cursor-pointer rounded-full text-sm font-semibold"
            type="submit"
          >
            {registerLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-muted-foreground sm:text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthShell>
  );
}
