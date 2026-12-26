export interface ShellAccount {
  name: string | null;
  email: string | null;
  plan: string;
  admin: boolean;
  accounts: boolean;
  used: number;
  limit: number;
}

export interface ShellNotifications {
  items: { id: string; title: string; href: string; read: boolean }[];
  unread: number;
}
