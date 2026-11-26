"use client";

import React from "react";
import Link from "next/link";
import { Heart, Package, User } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export default function UserMenu({ name }: { name?: string }) {
  return (
    <NavigationMenu viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger className="h-10 rounded-full border border-border bg-white px-3.5 text-sm font-medium text-foreground hover:border-primary/40 hover:bg-secondary/70 hover:text-primary data-[state=open]:border-primary/40 data-[state=open]:bg-secondary/70 data-[state=open]:text-primary">
            <span className="flex items-center gap-1.5">
              <User className="size-4 text-primary" />
              <span className="max-w-[110px] truncate">{name}</span>
            </span>
          </NavigationMenuTrigger>

          <NavigationMenuContent className="left-auto right-0 min-w-[170px] rounded-xl border border-border bg-white p-1.5 shadow-lg">
            <div className="flex flex-col gap-0.5">
              <NavigationMenuLink asChild>
                <Link
                  href="/profile"
                  className="flex flex-row items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary hover:text-primary"
                >
                  <User className="size-4 text-muted-foreground" />
                  <span>Profile</span>
                </Link>
              </NavigationMenuLink>

              <NavigationMenuLink asChild>
                <Link
                  href="/allorders"
                  className="flex flex-row items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary hover:text-primary"
                >
                  <Package className="size-4 text-muted-foreground" />
                  <span>Orders</span>
                </Link>
              </NavigationMenuLink>

              <NavigationMenuLink asChild>
                <Link
                  href="/wishlist"
                  className="flex flex-row items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary hover:text-primary"
                >
                  <Heart className="size-4 text-muted-foreground" />
                  <span>Wishlist</span>
                </Link>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
