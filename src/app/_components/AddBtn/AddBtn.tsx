"use client";

import React, { useContext, useState } from "react";
import { useSession } from "next-auth/react";
import { Check, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import AddToCart from "@/CartActions/addToCart.action";
import { Button } from "@/components/ui/button";
import { CartContext } from "@/context/CartContext";

interface AddBtnProps {
  id: string;
  variant?: "default" | "icon";
  disabled?: boolean;
}

export default function AddBtn({
  id,
  variant = "default",
  disabled = false,
}: AddBtnProps) {
  const { data: session } = useSession();
  const context = useContext(CartContext);
  if (!context) throw new Error("CartContext is undefined");

  const { numberOfCartItem, setnumberOfCartItem } = context;
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  async function checkAddProduct(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (disabled || isAdding) return;

    if (!session) {
      toast.error("You must be logged in to perform this action.", {
        position: "top-center",
      });
      return;
    }

    setIsAdding(true);
    try {
      const res = await AddToCart(id);

      if (res?.status === "success") {
        toast.success("Product added successfully", { position: "top-center" });
        setnumberOfCartItem(numberOfCartItem + 1);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1200);
      } else {
        toast.error("Couldn't add product", { position: "top-center" });
      }
    } catch {
      toast.error("Couldn't add product", { position: "top-center" });
    } finally {
      setIsAdding(false);
    }
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={checkAddProduct}
        disabled={disabled || isAdding}
        aria-label={disabled ? "Out of stock" : "Add to cart"}
        title={disabled ? "Out of stock" : "Add to cart"}
        className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:size-9 ${
          justAdded
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
        }`}
      >
        {isAdding ? (
          <Loader2 className="size-4 animate-spin" />
        ) : justAdded ? (
          <Check className="size-4" strokeWidth={2.5} />
        ) : (
          <ShoppingCart className="size-4" strokeWidth={2} />
        )}
      </button>
    );
  }

  return (
    <Button
      type="button"
      onClick={checkAddProduct}
      disabled={disabled || isAdding}
      className="w-full cursor-pointer rounded-full"
    >
      {isAdding ? (
        <Loader2 className="size-4 animate-spin" />
      ) : justAdded ? (
        <>
          <Check className="size-4" />
          <span>Added</span>
        </>
      ) : (
        <>
          <ShoppingCart className="size-4" />
          <span>{disabled ? "Out of Stock" : "Add To Cart"}</span>
        </>
      )}
    </Button>
  );
}