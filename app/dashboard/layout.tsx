import Link from "next/link";
import { createServerSupabaseClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import React from "react";

export async function generateMetadata() {
  const supabase = createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    title: user
      ? `${user.email} 的个人中心 - 地图制作学习`
      : "个人中心 - 地图制作学习",
    description: "地图制作学习平台个人中心页面",
  };
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/signin?redirect=/dashboard");
  }

  (global as any).__dashboardUser = user;

  const { data: subscription } = await supabase
    .from("user_subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .single();

  // 获取用户所有订阅记录，用于判断是否是会员
  const { data: allSubscriptions } = await supabase
    .from("user_subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const isSubscriber = allSubscriptions && allSubscriptions.length > 0;

  (global as any).__dashboardSubscription = subscription;
  (global as any).__dashboardIsSubscriber = isSubscriber;

  const { data: transactions } = await supabase
    .from("zpay_transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  (global as any).__dashboardTransactions = transactions;

  return (
    <section className="relative">
      <div className="bg-white shadow-sm py-4 fixed w-full z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              href="/"
              className="text-gray-600 hover:text-blue-600 flex items-center"
            >
              <div className="flex items-center">
                <svg
                  viewBox="0 0 1448 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-8 h-8 mr-2"
                >
                  <path
                    d="M830.69204102 777.369332l202.7441114 56.71889982-121.01084855-238.24035081 183.64319921-225.03735499-274.93274359 65.81173664-134.8132156-222.91560675-54.13888506 278.11212959-273.86863313 93.41258714 201.68388457 87.04345884-136.93108022 92.35106576-162.41277156-68.99759534s-89.1665016-40.33651801-89.1665016-110.39563472 91.28954437-94.47281398 91.28954436-94.47281399l270.68406899-84.21100911 45.29330505-263.25083022s21.23042765-104.73720795 93.41258714-104.73720794 101.90475821 83.50548575 138.70589219 138.70589219l75.01202014 125.96504652 268.91572969-70.76852369s220.78997491-46.7056463 89.16650162 141.52928016l-191.07255435 223.62630826 113.22290631 220.7899749s87.75157129 179.7531117-118.88910033 155.68505617l-195.31475626-62.27635263-21.23042765-134.46110119z"
                    fill="#3b82f6"
                  ></path>
                </svg>
                <h1 className="text-xl font-cabinet-grotesk font-bold">
                  个人中心
                </h1>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="pt-32 pb-12 md:pt-40 md:pb-20">
          {children}
        </div>
      </div>
    </section>
  );
}