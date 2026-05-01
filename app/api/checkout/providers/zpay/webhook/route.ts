import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createServerAdminClient } from "@/utils/supabase/server";

export const dynamic = 'force-dynamic';

const ZPAY_KEY = process.env.ZPAY_KEY!;

// 验证 ZPay 回调签名：排除 sign/sign_type 后按字典序拼接参数，末尾加密钥，MD5 比对
function verifySign(params: Record<string, string>): boolean {
  const { sign, sign_type, ...rest } = params;

  if (!sign) return false;

  const sortedKeys = Object.keys(rest).sort();
  const signStr = sortedKeys
    .filter((key) => rest[key] !== undefined && rest[key] !== "")
    .map((key) => `${key}=${rest[key]}`)
    .join("&");

  const expectedSign = crypto
    .createHash("md5")
    .update(signStr + ZPAY_KEY)
    .digest("hex");

  return expectedSign === sign;
}

function getDaysFromPeriod(period: string): number {
  switch (period) {
    case "monthly":
      return 30;
    case "yearly":
      return 365;
    default:
      return 30;
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const pid = searchParams.get("pid");
    const name = searchParams.get("name");
    const money = searchParams.get("money");
    const out_trade_no = searchParams.get("out_trade_no");
    const trade_no = searchParams.get("trade_no");
    const param = searchParams.get("param");
    const trade_status = searchParams.get("trade_status");
    const type = searchParams.get("type");
    const sign = searchParams.get("sign");
    const sign_type = searchParams.get("sign_type");

    if (!pid || !out_trade_no || !trade_status || !sign) {
      return new NextResponse("fail", { status: 400 });
    }

    const params: Record<string, string> = {
      pid: pid || "",
      name: name || "",
      money: money || "",
      out_trade_no: out_trade_no || "",
      trade_no: trade_no || "",
      param: param || "",
      trade_status: trade_status || "",
      type: type || "",
      sign: sign || "",
      sign_type: sign_type || "",
    };

    if (!verifySign(params)) {
      console.error("Sign verification failed");
      return new NextResponse("fail", { status: 400 });
    }

    const adminClient = createServerAdminClient();

    // 查询本地交易记录，验证订单是否存在
    const { data: transaction, error: fetchError } = await adminClient
      .from("zpay_transactions")
      .select("*")
      .eq("out_trade_no", out_trade_no!)
      .single();

    if (fetchError || !transaction) {
      console.error("Transaction not found:", out_trade_no);
      return new NextResponse("fail", { status: 404 });
    }

    // 验证回调金额与本地记录一致，防止数据篡改
    const storedMoney = parseFloat(transaction.money).toFixed(2);
    const receivedMoney = parseFloat(money!).toFixed(2);
    if (storedMoney !== receivedMoney) {
      console.error(
        `Money mismatch: stored=${storedMoney}, received=${receivedMoney}`
      );
      return new NextResponse("fail", { status: 400 });
    }

    // 幂等性检查：已成功的交易直接返回，避免重复处理
    if (transaction.trade_status === "SUCCESS") {
      console.log("Transaction already processed:", out_trade_no);
      return new NextResponse("success", { status: 200 });
    }

    // 支付失败：更新交易状态为 CLOSED
    if (trade_status !== "TRADE_SUCCESS") {
      await adminClient
        .from("zpay_transactions")
        .update({ trade_status: "CLOSED", updated_at: new Date().toISOString() })
        .eq("out_trade_no", out_trade_no!);

      return new NextResponse("success", { status: 200 });
    }

    await adminClient
      .from("zpay_transactions")
      .update({
        trade_status: "SUCCESS",
        trade_no: trade_no,
        updated_at: new Date().toISOString(),
      })
      .eq("out_trade_no", out_trade_no!);

    // 订阅处理：支付成功后更新/创建用户订阅记录
    if (transaction.is_subscription && transaction.param) {
      const [_, period] = transaction.param.split(":");
      if (period) {
        const days = getDaysFromPeriod(period);

        const { data: existingSubscription } = await adminClient
          .from("user_subscriptions")
          .select("*")
          .eq("user_id", transaction.user_id)
          .eq("product_id", transaction.product_id)
          .single();

        if (existingSubscription) {
          // 订阅未过期：续期从当前结束日期计算
          const currentEndDate = new Date(existingSubscription.subscription_end_date);
          const now = new Date();

          if (currentEndDate > now) {
            const newStartDate = new Date(existingSubscription.subscription_end_date);
            const newEndDate = new Date(existingSubscription.subscription_end_date);
            newEndDate.setDate(newEndDate.getDate() + days);

            await adminClient
              .from("user_subscriptions")
              .update({
                subscription_start_date: newStartDate.toISOString(),
                subscription_end_date: newEndDate.toISOString(),
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingSubscription.id);
          } else {
            // 订阅已过期：从当前日期重新开始计算
            const newStartDate = new Date();
            const newEndDate = new Date();
            newEndDate.setDate(newEndDate.getDate() + days);

            await adminClient
              .from("user_subscriptions")
              .update({
                subscription_start_date: newStartDate.toISOString(),
                subscription_end_date: newEndDate.toISOString(),
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingSubscription.id);
          }
        } else {
          // 无现有订阅：创建新订阅记录
          const startDate = new Date();
          const endDate = new Date();
          endDate.setDate(endDate.getDate() + days);

          await adminClient.from("user_subscriptions").insert({
            user_id: transaction.user_id,
            product_id: transaction.product_id,
            subscription_start_date: startDate.toISOString(),
            subscription_end_date: endDate.toISOString(),
            status: "active",
          });
        }
      }
    }

    return new NextResponse("success", { status: 200 });
  } catch (error) {
    console.error("Webhook error:", error);
    return new NextResponse("fail", { status: 500 });
  }
}