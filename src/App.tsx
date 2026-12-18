/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';

type JudgmentType = '무료배송' | '추가 구매 안내' | '배송비 부과';

interface CalculationResult {
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  judgment: JudgmentType;
  shortageAmount: number;
}

const NEAR_THRESHOLD_GAP = 5000;

function formatCurrency(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountAmountInput, setDiscountAmountInput] = useState<string>('');
  const [freeShippingThresholdInput, setFreeShippingThresholdInput] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedPrice = originalPriceInput.trim();
    const trimmedDiscount = discountAmountInput.trim();
    const trimmedThreshold = freeShippingThresholdInput.trim();

    if (trimmedPrice === '' || trimmedDiscount === '' || trimmedThreshold === '') {
      setResult(null);
      setErrorMessage('값을 확인해 주세요');
      return;
    }

    const originalPrice = Number(trimmedPrice);
    const discountAmount = Number(trimmedDiscount);
    const freeShippingThreshold = Number(trimmedThreshold);

    if (
      !Number.isFinite(originalPrice) ||
      !Number.isFinite(discountAmount) ||
      !Number.isFinite(freeShippingThreshold) ||
      originalPrice < 0 ||
      discountAmount < 0 ||
      freeShippingThreshold < 0 ||
      discountAmount > originalPrice
    ) {
      setResult(null);
      setErrorMessage('값을 확인해 주세요');
      return;
    }

    const normalizedOriginalPrice = originalPrice === 0 ? 0 : originalPrice;
    const normalizedDiscountAmount = discountAmount === 0 ? 0 : discountAmount;
    const normalizedThreshold = freeShippingThreshold === 0 ? 0 : freeShippingThreshold;
    const rawPaymentAmount = normalizedOriginalPrice - normalizedDiscountAmount;
    const paymentAmount = rawPaymentAmount === 0 ? 0 : rawPaymentAmount;

    let judgment: JudgmentType;
    if (paymentAmount >= freeShippingThreshold) {
      judgment = '무료배송';
    } else if (
      paymentAmount >= freeShippingThreshold - NEAR_THRESHOLD_GAP &&
      paymentAmount < freeShippingThreshold
    ) {
      judgment = '추가 구매 안내';
    } else {
      judgment = '배송비 부과';
    }

    const shortageAmount =
      judgment === '무료배송' ? 0 : Math.max(0, freeShippingThreshold - paymentAmount);

    setErrorMessage(null);
    setResult({
      originalPrice: normalizedOriginalPrice,
      discountAmount: normalizedDiscountAmount,
      freeShippingThreshold: normalizedThreshold,
      paymentAmount,
      judgment,
      shortageAmount,
    });
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountAmountInput('');
    setFreeShippingThresholdInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const progressPercentage =
    result && result.freeShippingThreshold > 0
      ? Math.min(100, Math.max(0, (result.paymentAmount / result.freeShippingThreshold) * 100))
      : result && result.judgment === '무료배송'
        ? 100
        : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Title Row (Mandatory Exact Title, Type, and Creator Name) */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 min-h-16 py-3 flex items-center justify-between gap-3 sm:gap-6">
          <h1 className="text-sm sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
            무료배송.결제 금액 계산기 (B형)
          </h1>
          <span className="text-xs sm:text-base font-semibold text-slate-700 whitespace-nowrap shrink-0">
            제작자: 박기훈
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input Form */}
          <section
            aria-labelledby="input-section-heading"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="pb-6 border-b border-slate-100">
              <h2
                id="input-section-heading"
                className="text-lg font-bold text-slate-900 tracking-tight"
              >
                금액 입력
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                상품 정가, 할인 금액, 무료배송 기준 금액을 입력한 뒤 계산하기 버튼을 누르세요.
              </p>
            </div>

            <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
              {/* Input 1: 상품 정가 */}
              <div>
                <label
                  htmlFor="original-price"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  상품 정가
                </label>
                <div className="relative">
                  <input
                    id="original-price"
                    name="originalPrice"
                    type="number"
                    step="any"
                    inputMode="numeric"
                    value={originalPriceInput}
                    onChange={(e) => setOriginalPriceInput(e.target.value)}
                    placeholder="예: 35000"
                    className="w-full h-12 pl-4 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              {/* Input 2: 할인 금액 */}
              <div>
                <label
                  htmlFor="discount-amount"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  할인 금액
                </label>
                <div className="relative">
                  <input
                    id="discount-amount"
                    name="discountAmount"
                    type="number"
                    step="any"
                    inputMode="numeric"
                    value={discountAmountInput}
                    onChange={(e) => setDiscountAmountInput(e.target.value)}
                    placeholder="예: 5000"
                    className="w-full h-12 pl-4 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              {/* Input 3: 무료배송 기준 */}
              <div>
                <label
                  htmlFor="free-shipping-threshold"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  무료배송 기준
                </label>
                <div className="relative">
                  <input
                    id="free-shipping-threshold"
                    name="freeShippingThreshold"
                    type="number"
                    step="any"
                    inputMode="numeric"
                    value={freeShippingThresholdInput}
                    onChange={(e) => setFreeShippingThresholdInput(e.target.value)}
                    placeholder="예: 30000"
                    className="w-full h-12 pl-4 pr-12 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-12 px-6 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700 whitespace-nowrap cursor-pointer"
                >
                  <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-12 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Result & Rules */}
          <section
            aria-labelledby="result-section-heading"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="pb-6 border-b border-slate-100">
              <h2
                id="result-section-heading"
                className="text-lg font-bold text-slate-900 tracking-tight"
              >
                계산 결과
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                결제 금액과 배송 판정 결과 및 무료배송 부족분을 표시합니다.
              </p>
            </div>

            <div className="mt-6">
              {/* Validation Error State */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-5 py-6 flex items-start gap-3.5"
                >
                  <AlertCircle
                    className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-base font-bold text-rose-900">{errorMessage}</p>
                    <p className="mt-1 text-sm text-rose-700">
                      모든 입력칸에 0 이상의 숫자를 입력하고, 할인 금액이 상품 정가 이하인지 확인해
                      주세요.
                    </p>
                  </div>
                </div>
              )}

              {/* Empty Initial State */}
              {!errorMessage && !result && (
                <div className="py-10 text-center">
                  <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <Truck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-slate-700">
                    아직 계산된 결과가 없습니다.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    왼쪽 입력칸에 금액을 입력하고 ‘계산하기’ 버튼을 클릭하세요.
                  </p>
                </div>
              )}

              {/* Calculated Result State */}
              {!errorMessage && result && (
                <div className="space-y-6">
                  {/* Primary Payment Amount & Judgment */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
                    <div>
                      <span className="text-xs font-semibold text-slate-500">결제 금액</span>
                      <p className="mt-1 text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-slate-900">
                        {formatCurrency(result.paymentAmount)}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span className="text-xs font-semibold text-slate-500 block">판정</span>
                      <div
                        className={`mt-1 inline-flex items-center gap-2 text-lg font-bold ${
                          result.judgment === '무료배송'
                            ? 'text-emerald-700'
                            : result.judgment === '추가 구매 안내'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {result.judgment === '무료배송' && (
                          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                        )}
                        {result.judgment === '추가 구매 안내' && (
                          <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
                        )}
                        {result.judgment === '배송비 부과' && (
                          <Package className="w-5 h-5 shrink-0" aria-hidden="true" />
                        )}
                        <span>{result.judgment}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shortage Notice (Only shown when NOT 무료배송) */}
                  {result.judgment !== '무료배송' && (
                    <div
                      className={`rounded-lg border px-4 py-4 flex items-start gap-3 ${
                        result.judgment === '추가 구매 안내'
                          ? 'border-amber-200 bg-amber-50 text-amber-950'
                          : 'border-rose-200 bg-rose-50 text-rose-950'
                      }`}
                    >
                      <Truck
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          result.judgment === '추가 구매 안내' ? 'text-amber-700' : 'text-rose-700'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <p className="text-sm font-bold tabular-nums">
                          {formatCurrency(result.shortageAmount)}만큼 더 구매하면 무료배송
                        </p>
                        <p className="text-xs opacity-80 font-mono tabular-nums">
                          부족 금액 = {formatCurrency(result.freeShippingThreshold)} -{' '}
                          {formatCurrency(result.paymentAmount)} ={' '}
                          {formatCurrency(result.shortageAmount)}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Free Shipping Progress Meter */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>무료배송 달성률</span>
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {formatCurrency(result.paymentAmount)} /{' '}
                        {formatCurrency(result.freeShippingThreshold)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          result.judgment === '무료배송'
                            ? 'bg-emerald-600'
                            : result.judgment === '추가 구매 안내'
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                        }`}
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Calculation Breakdown Table */}
                  <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
                    <div className="py-3 flex items-center justify-between">
                      <dt className="text-slate-600">상품 정가</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        {formatCurrency(result.originalPrice)}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <dt className="text-slate-600">할인 금액</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        -{formatCurrency(result.discountAmount)}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <dt className="text-slate-600">무료배송 기준</dt>
                      <dd className="font-mono tabular-nums font-medium text-slate-900">
                        {formatCurrency(result.freeShippingThreshold)}
                      </dd>
                    </div>
                    <div className="py-3 flex items-center justify-between font-semibold">
                      <dt className="text-slate-900">최종 결제 금액</dt>
                      <dd className="font-mono tabular-nums text-blue-700">
                        {formatCurrency(result.paymentAmount)}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>

            {/* Judgment Criteria Reference */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 mb-3">판정 기준 안내</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center justify-between gap-4">
                  <span>결제 금액 ≥ 무료배송 기준</span>
                  <span className="font-semibold text-emerald-700 whitespace-nowrap">무료배송</span>
                </li>
                <li className="flex items-center justify-between gap-4">
                  <span>기준 - 5,000원 ≤ 결제 금액 &lt; 기준</span>
                  <span className="font-semibold text-amber-700 whitespace-nowrap">
                    추가 구매 안내
                  </span>
                </li>
                <li className="flex items-center justify-between gap-4">
                  <span>결제 금액 &lt; 기준 - 5,000원</span>
                  <span className="font-semibold text-rose-700 whitespace-nowrap">배송비 부과</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
