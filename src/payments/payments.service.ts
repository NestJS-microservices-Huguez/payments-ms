import { BadRequestException, Injectable } from '@nestjs/common';
import express from 'express';
import { env } from 'src/config';
import Stripe from 'stripe';
import { PaymentSessionDTO } from './dto';

@Injectable()
export class PaymentsService {

   private readonly stripe = new Stripe(env.STRIPE_SECRET_KEY)

   async createPaymentSession(paymentSessionDTO: PaymentSessionDTO) {
      const { currency, items, orderId } = paymentSessionDTO

      const line_items = items.map(item => ({
         price_data: {
            currency,
            product_data: {
               name: item.name,
            },
            unit_amount: Math.round(item.price * 100),
         },
         quantity: item.quantity
      }))

      const session = await this.stripe.checkout.sessions.create({
         payment_intent_data: {
            metadata: {
               orderId
            }
         },
         line_items,
         mode: 'payment',
         success_url: 'http://localhost:3003/api/payments/success',
         cancel_url: 'http://localhost:3003/api/payments/cancelled'
      })

      return session
   }

   async webhook(req: express.Request, res: express.Response) {
      const sig = req.headers['stripe-signature'] 

      if (!sig) {
         throw new BadRequestException();
      }

      let event: Stripe.Event;

      const endpointSecret = env.STRIPE_SECRET_KEY;

      try {
         event = this.stripe.webhooks.constructEvent(
            req['rawBody'],
            sig,
            endpointSecret,
         );
      } catch (err) {
         return res
      }

      switch (event.type) {
         case 'charge.succeeded':
            const charge = event.data

            console.log({
               orderId: charge.object.metadata.orderId,
               metadata: charge.object.metadata,
            });
            break;

         default:
            console.log(`Event ${event.type} not handled`);
      }
      
      return res.status(200).json({ sig });
   }

}
