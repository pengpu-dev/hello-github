// 支付功能演示模块
const PAYMENT_METHODS = ['alipay', 'wechat', 'card'];

function selectPayment(method) {
  if (!PAYMENT_METHODS.includes(method)) {
    throw new Error('Unsupported payment method: ' + method);
  }
  return { method, status: 'pending' };
}

function confirmOrder(order, payment) {
  return { ...order, paid: true, payment };
}

module.exports = { selectPayment, confirmOrder, PAYMENT_METHODS };
