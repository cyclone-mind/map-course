"use client";

import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";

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

interface DashboardClientProps {
  user?: User | null;
  subscription?: Subscription | null;
  transactions?: Transaction[];
  isSubscriber?: boolean;
}

const STATUS_TEXT: Record<string, string> = {
  PENDING: "待支付",
  SUCCESS: "支付成功",
  CLOSED: "已关闭",
};

const TYPE_TEXT: Record<string, string> = {
  alipay: "支付宝",
  wxpay: "微信支付",
};

export default function DashboardClient({ user, subscription, transactions = [], isSubscriber = false }: DashboardClientProps) {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
  const [currentTransactions, setCurrentTransactions] = useState<Transaction[]>([]);
  const [userIsSubscriber, setUserIsSubscriber] = useState(false);
  const supabase = createClient();

  const fetchSubscriptionData = useCallback(async (userId: string) => {
    const { data: sub } = await supabase
      .from("user_subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .single();

    const { data: allSubs } = await supabase
      .from("user_subscriptions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    const { data: txs } = await supabase
      .from("zpay_transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    setCurrentSubscription(sub);
    setCurrentTransactions(txs || []);
    setUserIsSubscriber(!!(allSubs && allSubs.length > 0));
  }, [supabase]);

  useEffect(() => {
    const initUser = async () => {
      if (user) {
        setCurrentUser(user);
        setCurrentSubscription(subscription || null);
        setCurrentTransactions(transactions);
        setUserIsSubscriber(isSubscriber);
        setLoading(false);
        return;
      }

      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        setCurrentUser(authUser);
      } catch (error) {
        console.error("获取用户信息失败:", error);
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, [user, subscription, transactions, isSubscriber, supabase]);

  useEffect(() => {
    if (!currentUser?.id) return;

    fetchSubscriptionData(currentUser.id);

    const channel = supabase
      .channel("dashboard-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_subscriptions",
          filter: `user_id=eq.${currentUser.id}`,
        },
        () => {
          fetchSubscriptionData(currentUser.id);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "zpay_transactions",
          filter: `user_id=eq.${currentUser.id}`,
        },
        () => {
          fetchSubscriptionData(currentUser.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, supabase, fetchSubscriptionData]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const handleTransactionAction = async (tx: Transaction) => {
    if (tx.trade_status === "PENDING") {
      const response = await fetch("/api/checkout/providers/zpay/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: tx.product_id }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } else if (tx.trade_status === "SUCCESS") {
      const startDate = tx.subscription_start_date
        ? new Date(tx.subscription_start_date).toLocaleDateString("zh-CN")
        : "N/A";
      const endDate = tx.subscription_end_date
        ? new Date(tx.subscription_end_date).toLocaleDateString("zh-CN")
        : "N/A";
      alert(
        `订单详情\n\n` +
        `商品名称: ${tx.name}\n` +
        `订单号: ${tx.out_trade_no}\n` +
        `支付方式: ${TYPE_TEXT[tx.type] || tx.type}\n` +
        `支付金额: ¥${tx.money.toFixed(2)}\n` +
        `交易状态: ${STATUS_TEXT[tx.trade_status] || tx.trade_status}\n` +
        `订阅开始: ${startDate}\n` +
        `订阅结束: ${endDate}`
      );
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center min-h-[40vh]">
          <p className="text-gray-500">加载用户信息中...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col justify-center items-center min-h-[40vh]">
          <p className="text-gray-500 mb-4">您尚未登录或会话已过期</p>
          <Link
            href="/signin?redirect=/dashboard"
            className="btn-sm text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
          >
            登录
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("zh-CN");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 bg-white p-6 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start">
          <div>
            <h2 className="h3 font-cabinet-grotesk mb-2">个人信息</h2>
            <p className="text-gray-600 mb-2">
              <span className="font-medium">邮箱:</span> {currentUser.email}
            </p>
            {userIsSubscriber && currentSubscription ? (
              <p className="text-gray-600 mb-2">
                <span className="font-medium">会员状态:</span>{" "}
                <span className="text-green-600">active</span>
                <span className="text-gray-500 ml-2">
                  (有效期至: {formatDate(currentSubscription.subscription_end_date)})
                </span>
              </p>
            ) : (
              <div className="flex items-center gap-3">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600">
                  免费用户
                </span>
                <Link
                  href="/?#pricing"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  升级到专业版 →
                </Link>
              </div>
            )}
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={handleSignOut}
              className="btn-sm text-white bg-red-500 hover:bg-red-600 shadow-sm"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>

      <div className="mb-8 bg-white p-6 rounded-lg shadow-sm">
        <h2 className="h3 font-cabinet-grotesk mb-4">购买历史</h2>
        {currentTransactions.length === 0 ? (
          <p className="text-gray-500 text-center py-8">暂无购买记录</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">商品名称</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">购买日期</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">价格</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tx.name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(tx.created_at)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                      ¥{tx.money.toFixed(2)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        tx.trade_status === "SUCCESS"
                          ? "bg-green-100 text-green-800"
                          : tx.trade_status === "PENDING"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {STATUS_TEXT[tx.trade_status] || tx.trade_status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleTransactionAction(tx)}
                        className={`${
                          tx.trade_status === "PENDING"
                            ? "text-blue-600 hover:text-blue-800"
                            : "text-gray-600 hover:text-gray-800"
                        }`}
                      >
                        {tx.trade_status === "PENDING" ? "去支付" : "查看详情"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}