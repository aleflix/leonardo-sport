import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from '../bookings/entities/booking.entity';
// import Stripe from 'stripe';

/**
 * PaymentsService handles Stripe payment integration
 *
 * NOTE: This is a MOCK/PLACEHOLDER implementation since we don't have actual Stripe API keys.
 * When real Stripe keys are available:
 * 1. Uncomment the Stripe import and initialization
 * 2. Replace mock methods with real Stripe API calls
 * 3. Configure webhook endpoint for payment confirmations
 * 4. Update frontend to use real Stripe Elements
 */
@Injectable()
export class PaymentsService {
  // TODO: Uncomment when real Stripe keys are available
  // private stripe: Stripe;

  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
  ) {
    // TODO: Initialize Stripe with secret key when available
    // const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    // if (stripeSecretKey && stripeSecretKey.startsWith('sk_')) {
    //   this.stripe = new Stripe(stripeSecretKey, {
    //     apiVersion: '2024-12-18.acacia',
    //   });
    // }
  }

  /**
   * Create a payment intent for a booking
   * MOCK implementation - returns fake payment intent
   */
  async createPaymentIntent(bookingId: string, userId: string) {
    const booking = await this.bookingsRepository.findOne({
      where: { id: bookingId },
      relations: ['user', 'event'],
    });

    if (!booking) {
      throw new NotFoundException('Prenotazione non trovata');
    }

    if (booking.user.id !== userId) {
      throw new BadRequestException('Non autorizzato ad effettuare questo pagamento');
    }

    if (booking.paymentStatus === 'completed') {
      throw new BadRequestException('Pagamento già completato');
    }

    // MOCK: Simulate Stripe PaymentIntent creation
    // TODO: Replace with real Stripe API call
    // const paymentIntent = await this.stripe.paymentIntents.create({
    //   amount: Math.round(booking.amount * 100), // Convert to cents
    //   currency: 'eur',
    //   metadata: {
    //     bookingId: booking.id,
    //     userId: userId,
    //     eventId: booking.event.id,
    //   },
    // });

    // MOCK: Return fake payment intent
    const mockPaymentIntent = {
      id: `pi_mock_${Date.now()}`,
      client_secret: `pi_mock_${Date.now()}_secret_${Math.random().toString(36).substring(7)}`,
      amount: Math.round(booking.amount * 100),
      currency: 'eur',
      status: 'requires_payment_method',
    };

    // Store payment intent ID in booking
    booking.stripePaymentIntentId = mockPaymentIntent.id;
    await this.bookingsRepository.save(booking);

    return {
      clientSecret: mockPaymentIntent.client_secret,
      paymentIntentId: mockPaymentIntent.id,
      amount: booking.amount,
    };
  }

  /**
   * Confirm payment and update booking status
   * MOCK implementation - simulates successful payment
   */
  async confirmPayment(paymentIntentId: string) {
    const booking = await this.bookingsRepository.findOne({
      where: { stripePaymentIntentId: paymentIntentId },
      relations: ['user', 'event', 'event.bookings', 'event.bookings.guests', 'guests'],
    });

    if (!booking) {
      throw new NotFoundException('Prenotazione non trovata');
    }

    // Check if event has reached max capacity (only count confirmed/paid bookings + guests)
    const confirmedBookings = booking.event.bookings ? booking.event.bookings.filter(b => (b.status === 'confirmed' || b.paymentStatus === 'completed') && b.id !== booking.id) : [];
    const totalParticipants = confirmedBookings.reduce((sum, b) => sum + 1 + (b.guests ? b.guests.length : 0), 0);
    const requestedSpots = 1 + (booking.guests ? booking.guests.length : 0);

    if (totalParticipants + requestedSpots > booking.event.maxParticipants) {
      throw new BadRequestException('Spiacenti, l\'evento ha raggiunto la capacità massima mentre completavi il pagamento. Verrai rimborsato automaticamente.');
      // TODO: Trigger automatic refund here
    }

    // MOCK: Simulate payment verification
    // TODO: Replace with real Stripe API call
    // const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    // if (paymentIntent.status !== 'succeeded') {
    //   throw new BadRequestException('Pagamento non completato');
    // }

    // Update booking status
    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
    await this.bookingsRepository.save(booking);

    return {
      success: true,
      booking: {
        id: booking.id,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        event: {
          title: booking.event.title,
          dateTime: booking.event.dateTime,
        },
      },
    };
  }

  /**
   * Handle Stripe webhook events
   * This will be called by Stripe when payment status changes
   */
  async handleWebhook(signature: string, payload: any) {
    // TODO: Implement real webhook verification when Stripe keys are available
    // const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    // let event: Stripe.Event;

    // try {
    //   event = this.stripe.webhooks.constructEvent(
    //     payload,
    //     signature,
    //     webhookSecret,
    //   );
    // } catch (err) {
    //   throw new BadRequestException(`Webhook Error: ${err.message}`);
    // }

    // switch (event.type) {
    //   case 'payment_intent.succeeded':
    //     const paymentIntent = event.data.object as Stripe.PaymentIntent;
    //     await this.confirmPayment(paymentIntent.id);
    //     break;
    //   case 'payment_intent.payment_failed':
    //     // Handle failed payment
    //     break;
    // }

    return { received: true };
  }

  /**
   * Process a refund for a cancelled booking
   * MOCK implementation - simulates refund
   */
  async processRefund(bookingId: string) {
    const booking = await this.bookingsRepository.findOne({
      where: { id: bookingId },
      relations: ['event'],
    });

    if (!booking) {
      throw new NotFoundException('Prenotazione non trovata');
    }

    if (booking.paymentStatus !== 'completed') {
      throw new BadRequestException('Nessun pagamento da rimborsare');
    }

    // MOCK: Simulate refund
    // TODO: Replace with real Stripe API call
    // if (booking.stripePaymentIntentId) {
    //   await this.stripe.refunds.create({
    //     payment_intent: booking.stripePaymentIntentId,
    //     amount: Math.round(booking.amount * 100),
    //   });
    // }

    booking.paymentStatus = 'refunded';
    await this.bookingsRepository.save(booking);

    return {
      success: true,
      refundAmount: booking.amount,
    };
  }
}
