import { useState } from 'react';
import api from '../api/axios';

/**
 * Mock Payment Form Component
 *
 * This is a PLACEHOLDER implementation that simulates Stripe payment flow.
 * When real Stripe keys are available:
 * 1. Uncomment Stripe imports and Elements wrapper
 * 2. Replace mock card form with real Stripe CardElement
 * 3. Use stripe.confirmCardPayment() for real payment processing
 * 4. Handle Apple Pay and Google Pay via Stripe PaymentRequest API
 */

interface PaymentFormProps {
  bookingId: string;
  amount: number;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export const PaymentForm = ({ bookingId, amount, onSuccess, onError }: PaymentFormProps) => {
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple-pay' | 'google-pay'>('card');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // MOCK: Create payment intent
      const { data: paymentIntent } = await api.post('/payments/create-payment-intent', {
        bookingId,
      });

      // MOCK: Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // TODO: Replace with real Stripe API call
      // const { error } = await stripe.confirmCardPayment(paymentIntent.clientSecret, {
      //   payment_method: {
      //     card: elements.getElement(CardElement),
      //   },
      // });
      // if (error) {
      //   throw new Error(error.message);
      // }

      // MOCK: Confirm payment
      await api.post(`/payments/confirm-payment/${paymentIntent.paymentIntentId}`);

      onSuccess();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Errore durante il pagamento');
    } finally {
      setProcessing(false);
    }
  };

  const handleApplePay = async () => {
    setProcessing(true);
    try {
      // MOCK: Simulate Apple Pay flow
      const { data: paymentIntent } = await api.post('/payments/create-payment-intent', {
        bookingId,
      });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // TODO: Replace with real Stripe PaymentRequest API
      // const paymentRequest = stripe.paymentRequest({...});
      // const result = await paymentRequest.show();

      await api.post(`/payments/confirm-payment/${paymentIntent.paymentIntentId}`);
      onSuccess();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Errore durante il pagamento con Apple Pay');
    } finally {
      setProcessing(false);
    }
  };

  const handleGooglePay = async () => {
    setProcessing(true);
    try {
      // MOCK: Simulate Google Pay flow
      const { data: paymentIntent } = await api.post('/payments/create-payment-intent', {
        bookingId,
      });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      // TODO: Replace with real Stripe PaymentRequest API
      // const paymentRequest = stripe.paymentRequest({...});
      // const result = await paymentRequest.show();

      await api.post(`/payments/confirm-payment/${paymentIntent.paymentIntentId}`);
      onSuccess();
    } catch (err: any) {
      onError(err.response?.data?.message || 'Errore durante il pagamento con Google Pay');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-gray-700">Metodo di Pagamento</label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setPaymentMethod('card')}
            disabled={processing}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'card'
                ? 'border-sport-teal bg-sport-teal/5'
                : 'border-gray-300 hover:border-gray-400'
            } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">💳</div>
              <div className="text-sm font-semibold">Carta</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod('apple-pay')}
            disabled={processing}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'apple-pay'
                ? 'border-sport-teal bg-sport-teal/5'
                : 'border-gray-300 hover:border-gray-400'
            } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1"></div>
              <div className="text-sm font-semibold">Apple Pay</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod('google-pay')}
            disabled={processing}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'google-pay'
                ? 'border-sport-teal bg-sport-teal/5'
                : 'border-gray-300 hover:border-gray-400'
            } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">G</div>
              <div className="text-sm font-semibold">Google Pay</div>
            </div>
          </button>
        </div>
      </div>

      {/* Card Payment Form */}
      {paymentMethod === 'card' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* MOCK: Card Number Input */}
          {/* TODO: Replace with Stripe CardElement */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Numero Carta</label>
            <input
              type="text"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              disabled={processing}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal disabled:bg-gray-100"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              MOCK: Usa 4242 4242 4242 4242 per simulare un pagamento riuscito
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Scadenza</label>
              <input
                type="text"
                placeholder="MM/AA"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                disabled={processing}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal disabled:bg-gray-100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CVC</label>
              <input
                type="text"
                placeholder="123"
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value)}
                disabled={processing}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sport-teal disabled:bg-gray-100"
                required
              />
            </div>
          </div>

          {/* Amount Display */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Totale da pagare:</span>
              <span className="text-2xl font-bold text-sport-teal">€{amount.toFixed(2)}</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={processing}
            className="w-full bg-sport-gradient text-white py-4 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Elaborazione...
              </span>
            ) : (
              `Paga €${amount.toFixed(2)}`
            )}
          </button>
        </form>
      )}

      {/* Apple Pay Button */}
      {paymentMethod === 'apple-pay' && (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Totale da pagare:</span>
              <span className="text-2xl font-bold text-sport-teal">€{amount.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleApplePay}
            disabled={processing}
            className="w-full bg-black text-white py-4 rounded-lg font-bold text-lg hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Elaborazione...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span></span> Pay
              </span>
            )}
          </button>
          <p className="text-xs text-gray-500 text-center">
            MOCK: Questo pulsante simula Apple Pay
          </p>
        </div>
      )}

      {/* Google Pay Button */}
      {paymentMethod === 'google-pay' && (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Totale da pagare:</span>
              <span className="text-2xl font-bold text-sport-teal">€{amount.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleGooglePay}
            disabled={processing}
            className="w-full bg-white border-2 border-gray-300 text-gray-800 py-4 rounded-lg font-bold text-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-800 border-t-transparent"></div>
                Elaborazione...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span className="text-2xl">G</span> Pay
              </span>
            )}
          </button>
          <p className="text-xs text-gray-500 text-center">
            MOCK: Questo pulsante simula Google Pay
          </p>
        </div>
      )}

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
            clipRule="evenodd"
          />
        </svg>
        <span>Pagamento sicuro con Stripe</span>
      </div>
    </div>
  );
};
