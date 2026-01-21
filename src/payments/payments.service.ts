import { BadRequestException, Inject, Injectable, Logger, Session } from '@nestjs/common';
import express from 'express';
import { env, NATS_SERVICES } from 'src/config';
import Stripe from 'stripe';
import { PaymentSessionDTO } from './dto';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class PaymentsService {

   private readonly stripe = new Stripe(env.STRIPE_SECRET_KEY)
   private readonly logger = new Logger("PaymentsService");
   
   constructor(
      @Inject(NATS_SERVICES)
      private readonly client: ClientProxy,
   ){}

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
         success_url: env.SUCCESS_URL,
         cancel_url:  env.CANCELLED_URL
      })

      return {
         url: session.url,
         cancelled_url: session.cancel_url,
         success_url: session.success_url,
      }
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
      
      this.logger.log({ event });

      switch (event.type) {
         case 'charge.succeeded':
            const charge = event.data.object

            const payload = {
               stripePaymentId: charge.id,
               orderId: charge.metadata.orderId,
               receiptUrl: charge.receipt_url,
            }

            this.logger.log({ payload });

            this.client.emit( "payment.succeed", payload )
            break;
         default:
            console.log(`Event ${event.type} not handled`);
      }
      
      return res.status(200).json({ sig });
   }

}
