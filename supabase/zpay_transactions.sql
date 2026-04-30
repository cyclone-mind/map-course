-- ZPay Transactions Table
-- 用于存储支付交易记录

CREATE TABLE IF NOT EXISTS public.zpay_transactions (
  id BIGSERIAL PRIMARY KEY,
  out_trade_no VARCHAR(64) UNIQUE NOT NULL,
  trade_no VARCHAR(128),
  user_id UUID NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  money DECIMAL(10, 2) NOT NULL,
  type VARCHAR(32) NOT NULL,
  param TEXT,
  trade_status VARCHAR(32) DEFAULT 'PENDING',
  is_subscription BOOLEAN DEFAULT FALSE,
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_zpay_transactions_user_id ON public.zpay_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_zpay_transactions_out_trade_no ON public.zpay_transactions(out_trade_no);
CREATE INDEX IF NOT EXISTS idx_zpay_transactions_trade_status ON public.zpay_transactions(trade_status);
CREATE INDEX IF NOT EXISTS idx_zpay_transactions_subscription_end_date ON public.zpay_transactions(subscription_end_date);

-- 启用RLS
ALTER TABLE public.zpay_transactions ENABLE ROW LEVEL SECURITY;

-- 允许用户读取自己的交易记录
CREATE POLICY "Users can view own transactions" ON public.zpay_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- 允许服务端角色插入记录
CREATE POLICY "Service role can insert transactions" ON public.zpay_transactions
  FOR INSERT WITH CHECK (true);

-- 允许服务端角色更新记录
CREATE POLICY "Service role can update transactions" ON public.zpay_transactions
  FOR UPDATE USING (true);

-- 添加 comment
COMMENT ON TABLE public.zpay_transactions IS 'ZPay支付交易记录表';
COMMENT ON COLUMN public.zpay_transactions.out_trade_no IS '商户订单号';
COMMENT ON COLUMN public.zpay_transactions.trade_no IS 'ZPay订单号';
COMMENT ON COLUMN public.zpay_transactions.user_id IS '用户ID';
COMMENT ON COLUMN public.zpay_transactions.product_id IS '产品ID';
COMMENT ON COLUMN public.zpay_transactions.money IS '订单金额';
COMMENT ON COLUMN public.zpay_transactions.type IS '支付方式 (alipay/wxpay)';
COMMENT ON COLUMN public.zpay_transactions.trade_status IS '交易状态 (PENDING/SUCCESS/CLOSED)';
COMMENT ON COLUMN public.zpay_transactions.is_subscription IS '是否为订阅';
COMMENT ON COLUMN public.zpay_transactions.subscription_start_date IS '订阅开始日期';
COMMENT ON COLUMN public.zpay_transactions.subscription_end_date IS '订阅结束日期';
COMMENT ON COLUMN public.zpay_transactions.param IS '附加内容，会原样返回';

-- User Subscriptions Table
-- 用于存储用户订阅信息

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  subscription_start_date TIMESTAMPTZ NOT NULL,
  subscription_end_date TIMESTAMPTZ NOT NULL,
  status VARCHAR(32) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON public.user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_product_id ON public.user_subscriptions(product_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_end_date ON public.user_subscriptions(subscription_end_date);

-- 启用RLS
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- 允许用户读取自己的订阅记录
CREATE POLICY "Users can view own subscriptions" ON public.user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- 允许服务端角色插入记录
CREATE POLICY "Service role can insert subscriptions" ON public.user_subscriptions
  FOR INSERT WITH CHECK (true);

-- 允许服务端角色更新记录
CREATE POLICY "Service role can update subscriptions" ON public.user_subscriptions
  FOR UPDATE USING (true);

-- 添加 comment
COMMENT ON TABLE public.user_subscriptions IS '用户订阅表';
COMMENT ON COLUMN public.user_subscriptions.subscription_start_date IS '订阅开始日期';
COMMENT ON COLUMN public.user_subscriptions.subscription_end_date IS '订阅结束日期';
COMMENT ON COLUMN public.user_subscriptions.status IS '订阅状态 (active/expired/cancelled)';