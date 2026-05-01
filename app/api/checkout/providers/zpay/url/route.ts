import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServerSupabaseClient } from "@/utils/supabase/server";

const ZPAY_PID = process.env.ZPAY_PID!;
const ZPAY_KEY = process.env.ZPAY_KEY!;
const ZPAY_URL = "https://zpayz.cn/submit.php";
const NOTIFY_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/api/checkout/providers/zpay/webhook`;
const RETURN_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/payment/success`;

interface Product {
  id: string;
  name: string;
  title: string;
  description: string;
  price: string;
  priceLabel: string;
  isSubscription: boolean;
  subscriptionPeriod?: string;
}

const products: Record<string, Product> = {
  "basic-onetime": {
    id: "basic-onetime",
    name: "基础版地图制作教程",
    title: "基础版",
    description: "探索入门教程，学习地图制作基础知识，参与社区讨论。",
    price: "0.1",
    priceLabel: "/一次性",
    isSubscription: false,
  },
  "pro-monthly": {
    id: "pro-monthly",
    name: "专业版地图制作教程 (月付)",
    title: "专业版",
    description: "获得完整课程内容和项目源码，一年内享受专业答疑服务。",
    price: "0.1",
    priceLabel: "/月",
    isSubscription: true,
    subscriptionPeriod: "monthly",
  },
  "pro-yearly": {
    id: "pro-yearly",
    name: "专业版地图制作教程 (年付)",
    title: "专业版",
    description: "获得完整课程内容和项目源码，一年内享受专业答疑服务。",
    price: "1",
    priceLabel: "/年",
    isSubscription: true,
    subscriptionPeriod: "yearly",
  },
};

// 生成唯一订单号：时间戳 + 随机字符串
function generateOutTradeNo(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `${timestamp}${random}`;
}

// 构建签名：按字典序拼接参数，末尾添加密钥，MD5哈希
// sign_type 不参与签名计算，固定为 MD5
function buildSign(params: Record<string, string>): string {
  const sortedKeys = Object.keys(params).sort();
  const signStr = sortedKeys
    .filter((key) => key !== "sign" && key !== "sign_type" && params[key])
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const signWithKey = signStr + ZPAY_KEY;
  return crypto.createHash("md5").update(signWithKey).digest("hex");
}

export async function POST(request: NextRequest) {
  console.log("ZPAY_KEY:", JSON.stringify(ZPAY_KEY));
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { code: "error", msg: "请先登录" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, type = "alipay" } = body;

    const product = products[productId];
    if (!product) {
      return NextResponse.json(
        { code: "error", msg: "产品不存在" },
        { status: 400 }
      );
    }

    const outTradeNo = generateOutTradeNo();
    const money = product.price;
    const name = product.name;
    // param 用于传递订阅类型，webhook 回调时解析以处理订阅续期
    const param = product.isSubscription
      ? `subscription:${product.subscriptionPeriod}`
      : "onetime";

    // 构建支付参数，sign 稍后生成
    const params: Record<string, string> = {
      name,
      money,
      type,
      out_trade_no: outTradeNo,
      notify_url: NOTIFY_URL,
      pid: ZPAY_PID,
      return_url: RETURN_URL,
      sign_type: "MD5",
    };

    // 订阅产品：计算订阅周期，提前插入带订阅信息的交易记录
    if (product.isSubscription && product.subscriptionPeriod) {
      const days =
        product.subscriptionPeriod === "monthly"
          ? 30
          : product.subscriptionPeriod === "yearly"
          ? 365
          : 30;
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + days);

      const { error: insertError } = await supabase
        .from("zpay_transactions")
        .insert({
          out_trade_no: outTradeNo,
          user_id: user.id,
          product_id: productId,
          name,
          money: parseFloat(money),
          type,
          param,
          trade_status: "PENDING",
          is_subscription: product.isSubscription,
          subscription_start_date: startDate.toISOString(),
          subscription_end_date: endDate.toISOString(),
        });

      if (insertError) {
        console.error("Failed to insert transaction:", insertError);
        return NextResponse.json(
          { code: "error", msg: "创建订单失败" },
          { status: 500 }
        );
      }
    } else {
      const { error: insertError } = await supabase
        .from("zpay_transactions")
        .insert({
          out_trade_no: outTradeNo,
          user_id: user.id,
          product_id: productId,
          name,
          money: parseFloat(money),
          type,
          param,
          trade_status: "PENDING",
          is_subscription: false,
        });

      if (insertError) {
        console.error("Failed to insert transaction:", insertError);
        return NextResponse.json(
          { code: "error", msg: "创建订单失败" },
          { status: 500 }
        );
      }
    }

    params.sign = buildSign(params);

    const paymentUrl = `${ZPAY_URL}?${Object.entries(params)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&")}`;

    return NextResponse.json({
      code: "success",
      url: paymentUrl,
      out_trade_no: outTradeNo,
    });
  } catch (error) {
    console.error("Payment error:", error);
    return NextResponse.json(
      { code: "error", msg: "服务器错误" },
      { status: 500 }
    );
  }
}