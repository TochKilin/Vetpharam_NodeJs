import {
  Activity,
  Boxes,
  Building2,
  ClipboardList,
  LayoutDashboard,
  KeyRound,
  Package,
  Tag,
  ShoppingBag,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
export const navigation = [
  {
    title: "Workspace",
    items: [
      ["Overview", LayoutDashboard],
      ["Inventory", Boxes],
      ["Products", Package],
      ["Variants", Tag],
      ["Sales", ShoppingBag],
      ["Purchases", ShoppingCart],
    ],
  },
  {
    title: "Manage",
    items: [
      ["Categories", ClipboardList],
      ["Brands", Building2],
      ["Suppliers", Truck],
      ["Team & access", Users],
      ["Roles", ShieldCheck],
      ["Permissions", KeyRound],
    ],
  },
];
export const paths = {
  Inventory: "/stock",
  Products: "/products",
  Sales: "/sales",
  Purchases: "/purchase-orders",
  Categories: "/categories",
  Brands: "/brands",
  Suppliers: "/suppliers",
  "Team & access": "/users",
  Variants: "/variants",
  Roles: "/roles",
  Permissions: "/permissions",
};
