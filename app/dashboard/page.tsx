import { User } from "@supabase/supabase-js";
import DashboardClient from "./client";

interface Subscription {
  id: string;
  user_id: string;
  product_id: string;
  subscription_start_date: string;
  subscription_end_date: string;
  status: string;
}

interface Transaction {
  id: string;
  out_trade_no: string;
  user_id: string;
  product_id: string;
  name: string;
  money: number;
  type: string;
  param: string;
  trade_status: string;
  is_subscription: boolean;
  created_at: string;
  subscription_start_date?: string;
  subscription_end_date?: string;
}

export default function Dashboard() {
  const user = (global as any).__dashboardUser as User;
  const subscription = (global as any).__dashboardSubscription as Subscription | null;
  const transactions = (global as any).__dashboardTransactions as Transaction[] | null;
  const isSubscriber = (global as any).__dashboardIsSubscriber as boolean;

  return <DashboardClient user={user} subscription={subscription} transactions={transactions || []} isSubscriber={isSubscriber} />;
}
