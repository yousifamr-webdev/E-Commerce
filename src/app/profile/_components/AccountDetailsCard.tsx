"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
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
import getMyToken from "@/utilities/getMyToken";
import {
  updateInfoSchema,
  updateInfoSchemaType,
} from "@/app/schema/updateInfo.schema";
import { getApiErrorMessage } from "./profileUtils";

interface AccountDetailsCardProps {
  name: string;
  email: string;
  phone: string;
  role: string;
  isEditing: boolean;
  onEditingChange: (editing: boolean) => void;
  onProfileUpdated: (user: {
    id?: string;
    name: string;
    email: string;
    role?: string;
  }) => Promise<void>;
}

/** Displays personal account details with an inline edit mode toggle. */
export default function AccountDetailsCard({
  name,
  email,
  phone,
  role,
  isEditing,
  onEditingChange,
  onProfileUpdated,
}: AccountDetailsCardProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<updateInfoSchemaType>({
    defaultValues: { name, email, phone },
    resolver: zodResolver(updateInfoSchema),
  });

  useEffect(() => {
    if (isEditing) {
      form.reset({ name, email, phone });
    }
  }, [isEditing, name, email, phone, form]);

  async function handleSubmit(values: updateInfoSchemaType) {
    setSubmitting(true);
    try {
      const token = await getMyToken();
      if (!token) {
        toast.error("Please login first!", { position: "top-center" });
        return;
      }

      const res = await axios.put(
        "https://ecommerce.routemisr.com/api/v1/users/updateMe/",
        values,
        { headers: { token } }
      );

      if (res.data?.message === "success") {
        toast.success("Your profile info was updated", {
          position: "top-center",
        });
        await onProfileUpdated(res.data.user);
        onEditingChange(false);
      }
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err), { position: "top-center" });
    } finally {
      setSubmitting(false);
    }
  }

  const infoItems = [
    { label: "Full Name", value: name || "—", icon: User },
    { label: "Email Address", value: email || "—", icon: Mail },
    {
      label: "Mobile Number",
      value: phone || "Not added yet",
      icon: Phone,
      muted: !phone,
    },
    {
      label: "Account Role",
      value: role ? role.charAt(0).toUpperCase() + role.slice(1) : "User",
      icon: ShieldCheck,
    },
  ];

  return (
    <section
      id="account-details"
      className="scroll-mt-24 rounded-2xl border border-gray-100 bg-white p-5 shadow-2xs sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Account Details
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Manage your name, contact email, and mobile number.
          </p>
        </div>

        {!isEditing ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => onEditingChange(true)}
            className="h-9 cursor-pointer rounded-full border-gray-200 px-4 text-xs font-semibold hover:border-primary/40 hover:bg-secondary/60 hover:text-primary"
          >
            <Pencil className="size-3.5" />
            <span>Edit info</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            disabled={submitting}
            onClick={() => {
              form.reset({ name, email, phone });
              onEditingChange(false);
            }}
            className="h-9 cursor-pointer rounded-full px-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
            <span>Cancel</span>
          </Button>
        )}
      </div>

      {!isEditing ? (
        <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {infoItems.map(({ label, value, icon: Icon, muted }) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <dt className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {label}
                </dt>
                <dd
                  className={`mt-0.5 truncate text-sm font-semibold ${
                    muted ? "text-muted-foreground font-normal" : "text-foreground"
                  }`}
                >
                  {value}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      ) : (
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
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
                        placeholder="Enter your full name"
                        type="text"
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
                name="email"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel className="text-xs font-semibold text-foreground">
                      Email Address
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="you@example.com"
                        type="email"
                        className="h-10 rounded-xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => {
                  form.reset({ name, email, phone });
                  onEditingChange(false);
                }}
                className="h-10 cursor-pointer rounded-full px-5 text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 cursor-pointer rounded-full px-6 text-xs font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="size-4" />
                    <span>Save changes</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </section>
  );
}
