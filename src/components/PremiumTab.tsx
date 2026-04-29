import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, CheckCircle, Loader2, ShieldCheck, Zap, Brain, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// Load Stripe outside of components to avoid recreating the Stripe object on every render.
// In a real app, you would use import.meta.env.VITE_STRIPE_PUBLIC_KEY
const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_mock');

function CheckoutForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      // 1. Create PaymentIntent on the backend
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: 19900, currency: 'krw' }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }

      // 2. Confirm the payment on the frontend
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) throw new Error("카드 정보 입력란을 찾을 수 없습니다.");

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: cardElement as any,
        },
      });

      if (stripeError) {
        setError(stripeError.message || '결제 중 오류가 발생했습니다.');
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || '서버 통신 중 오류가 발생했습니다.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-4">카드 정보 입력</label>
        <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <CardElement 
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#334155',
                  '::placeholder': {
                    color: '#94a3b8',
                  },
                },
                invalid: {
                  color: '#ef4444',
                },
              },
            }}
          />
        </div>
        {error && <div className="mt-4 text-sm text-rose-500 font-medium">{error}</div>}
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
      >
        {processing ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin" />
            결제 처리 중...
          </>
        ) : (
          <>
            <ShieldCheck className="w-6 h-6" />
            ₩19,900 결제하기
          </>
        )}
      </button>
    </form>
  );
}

export default function PremiumTab() {
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'premium'>('premium');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'kakaopay'>('card');
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success'>('idle');

  const handlePayment = () => {
    setPaymentState('processing');
    
    // Mock API call
    setTimeout(() => {
      setPaymentState('success');
    }, 2000);
  };

  if (paymentState === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center p-12 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-emerald-200 dark:border-emerald-800/60 shadow-lg text-center"
      >
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">결제가 완료되었습니다!</h2>
        <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-md">
          이제 슈올즈 AI의 프리미엄 파킨슨병 정밀 분석 및 실시간 모니터링 기능을 모두 이용하실 수 있습니다.
        </p>
        <button 
          onClick={() => setPaymentState('idle')}
          className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
        >
          대시보드로 돌아가기
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <div className="text-center space-y-4 mb-12">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">프리미엄 AI 분석 구독</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          스마트 인솔 데이터를 활용한 최고 수준의 파킨슨병 예측 및 보행 교정 솔루션을 경험해보세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Basic Plan */}
        <div 
          onClick={() => setSelectedPlan('basic')}
          className={cn(
            "relative p-8 rounded-3xl border-2 transition-all cursor-pointer",
            selectedPlan === 'basic' 
              ? "border-slate-900 dark:border-white bg-white dark:bg-slate-800 shadow-xl" 
              : "border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 hover:border-slate-300"
          )}
        >
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">베이직 플랜</h3>
              <p className="text-slate-500 dark:text-slate-400 mt-1">기본적인 걸음수 및 활동량 측정</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">무료</span>
            </div>
          </div>
          <ul className="space-y-4 mb-8">
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-slate-400" />
              <span>일일 걸음수 및 거리 측정</span>
            </li>
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-slate-400" />
              <span>기본 보행 속도 분석</span>
            </li>
            <li className="flex items-center gap-3 text-slate-400 dark:text-slate-600">
              <X className="w-5 h-5" />
              <span>파킨슨병 조기 진단 AI 분석</span>
            </li>
            <li className="flex items-center gap-3 text-slate-400 dark:text-slate-600">
              <X className="w-5 h-5" />
              <span>보행 동결(FoG) 실시간 감지</span>
            </li>
          </ul>
        </div>

        {/* Premium Plan */}
        <div 
          onClick={() => setSelectedPlan('premium')}
          className={cn(
            "relative p-8 rounded-3xl border-2 transition-all cursor-pointer overflow-hidden",
            selectedPlan === 'premium' 
              ? "border-blue-500 bg-blue-50/30 dark:bg-blue-900/10 shadow-xl shadow-blue-500/10" 
              : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300"
          )}
        >
          {selectedPlan === 'premium' && (
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
          )}
          <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full">
            추천
          </div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-500" />
                프리미엄 AI 플랜
              </h3>
              <p className="text-blue-600/80 dark:text-blue-400/80 mt-1">파킨슨병 특화 정밀 분석</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">₩19,900</span>
              <span className="text-slate-500 text-sm">/월</span>
            </div>
          </div>
          <ul className="space-y-4 mb-8">
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span className="font-medium">파킨슨병 조기 진단 AI 분석</span>
            </li>
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span className="font-medium">보행 동결(FoG) 실시간 감지 및 알림</span>
            </li>
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span>의료진 연동 데이터 리포트 생성</span>
            </li>
            <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span>맞춤형 보행 교정 실시간 음성 코칭</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Payment Section */}
      {selectedPlan === 'premium' && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">결제 수단 선택</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setPaymentMethod('card')}
              className={cn(
                "flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all font-bold",
                paymentMethod === 'card'
                  ? "border-slate-900 dark:border-white text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-700"
                  : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300"
              )}
            >
              <CreditCard className="w-5 h-5" />
              신용/체크카드
            </button>
            <button
              onClick={() => setPaymentMethod('kakaopay')}
              className={cn(
                "flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all font-bold",
                paymentMethod === 'kakaopay'
                  ? "border-[#FEE500] text-[#391B1B] bg-[#FEE500]/10"
                  : "border-slate-200 dark:border-slate-700 text-slate-500 hover:border-[#FEE500]/50"
              )}
            >
              <div className="w-5 h-5 bg-[#FEE500] rounded flex items-center justify-center text-[#391B1B] font-black text-xs">
                K
              </div>
              카카오페이
            </button>
          </div>

          {paymentMethod === 'card' && (
            <Elements stripe={stripePromise}>
              <CheckoutForm onSuccess={() => setPaymentState('success')} />
            </Elements>
          )}

          {paymentMethod === 'kakaopay' && (
            <div className="mb-8 p-6 bg-[#FEE500]/10 rounded-2xl border border-[#FEE500]/30 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-[#FEE500] rounded-2xl flex items-center justify-center text-[#391B1B] font-black text-2xl mb-4 shadow-sm">
                pay
              </div>
              <h4 className="font-bold text-[#391B1B] dark:text-white mb-2">카카오페이로 간편하게 결제하세요</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">결제 버튼을 누르면 카카오페이 앱으로 이동합니다.</p>
              
              <button
                onClick={handlePayment}
                disabled={paymentState === 'processing'}
                className="w-full mt-6 py-4 bg-[#FEE500] hover:bg-[#FDD800] text-[#391B1B] rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-[#FEE500]/20"
              >
                {paymentState === 'processing' ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    결제 처리 중...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-6 h-6" />
                    ₩19,900 결제하기
                  </>
                )}
              </button>
            </div>
          )}

          <p className="text-center text-xs text-slate-500 mt-4 flex items-center justify-center gap-1">
            <Zap className="w-3 h-3" />
            안전한 암호화 결제 시스템을 사용합니다. 언제든 해지 가능합니다.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
