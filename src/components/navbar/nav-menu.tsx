"use client";

import { Link } from "react-router-dom";
import type { ComponentProps } from "react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu.tsx";

const navigationItems = [
  { title: "Home", href: "/" },
  { title: "Browse Studies", href: "/opportunities" },
  { title: "Applications", href: "/applications" },
  { title: "Current Studies", href: "/current-studies" },
];

export const NavMenu = (props: ComponentProps<typeof NavigationMenu>) => (
  <NavigationMenu {...props}>
    <NavigationMenuList className="data-[orientation=vertical]:-ms-2 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-start data-[orientation=vertical]:justify-start">
      {navigationItems.map((item) => (
        <NavigationMenuItem key={item.href}>
          <NavigationMenuLink className={navigationMenuTriggerStyle()} render={<Link to={item.href} />}>
            {item.title}
          </NavigationMenuLink>
        </NavigationMenuItem>
      ))}
    </NavigationMenuList>
  </NavigationMenu>
);
