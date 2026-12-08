"use client";

import React, { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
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
import { loginSchema, loginSchemaType } from "../schema/login.schema";

/** Credentials sign-in page using the shared Grabit AuthShell. */
export default function Login() {
  const [loginLoading, setLoginLoading] = useState(false);

  const form = useForm<loginSchemaType>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  async function handleLogin(values: loginSchemaType) {
    setLoginLoading(true);
    try {
      const response = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
        callbackUrl: "/",
      });

      if (response?.ok) {
        toast.success("Welcome back! Signed in successfully.", {
          position: "top-center",
        });
        window.location.href = "/";
      } else {
        toast.error(response?.error || "Invalid email or password", {
          position: "top-center",
        });
        setLoginLoading(false);
      }
    } catch {
      toast.error("Unable to sign in right now", { position: "top-center" });
      setLoginLoading(false);
    }
  }

  return (
    <AuthShell
      badge="Welcome Back"
      brandTitle="Grab everything you love in one place."
      brandDescription="Sign in to track your orders, access your saved wishlist, and check out in seconds."
      highlights={[
        "Fast checkout with saved cart & wishlist",
        "Real-time order tracking & invoice history",
        "Curated deals across top brands daily",
      ]}
      formTitle="Sign in to Grabit"
      formSubtitle="Enter your email and password to continue shopping."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-4">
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

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-xs font-semibold text-foreground">
                    Password
                  </FormLabel>
                  <Link
                    href="/forgotpassword"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            disabled={loginLoading}
            className="mt-2 h-11 w-full cursor-pointer rounded-full text-sm font-semibold"
            type="submit"
          >
            {loginLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-muted-foreground sm:text-sm">
        Don&apos;t have a Grabit account?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create one
        </Link>
      </div>
    </AuthShell>
  );
}
