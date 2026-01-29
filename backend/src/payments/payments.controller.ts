import { Controller, Post, Body, Param, UseGuards, Request, Headers, Req } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * Create a payment intent for a booking
   * This is called before showing the payment form to the user
   */
  @Post('create-payment-intent')
  @UseGuards(JwtAuthGuard)
  async createPaymentIntent(
    @Body('bookingId') bookingId: string,
    @Request() req: any,
  ) {
    return this.paymentsService.createPaymentIntent(bookingId, req.user.userId);
  }

  /**
   * Confirm a payment manually (for testing/mock purposes)
   * In production, this would be handled by webhook
   */
  @Post('confirm-payment/:paymentIntentId')
  @UseGuards(JwtAuthGuard)
  async confirmPayment(@Param('paymentIntentId') paymentIntentId: string) {
    return this.paymentsService.confirmPayment(paymentIntentId);
  }

  /**
   * Stripe webhook endpoint
   * This receives notifications from Stripe about payment status changes
   *
   * NOTE: This is a placeholder. Real implementation requires:
   * 1. Webhook signature verification with Stripe
   * 2. Raw body parsing (not JSON)
   * 3. Idempotency handling
   */
  @Post('webhook')
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() request: any,
  ) {
    // TODO: Implement real webhook verification when Stripe is configured
    // const payload = request.rawBody;
    return this.paymentsService.handleWebhook(signature, request.body);
  }
}
