import express from 'express';
import { Controller, Get, Post, Req, Res } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentSessionDTO } from './dto';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('payments')
export class PaymentsController {

  constructor(
    private readonly paymentsService: PaymentsService
  ) { }

  @MessagePattern('create.payment.session')
  createPaymentSession( @Payload() paymentSessionDTO:PaymentSessionDTO ){
    return this.paymentsService.createPaymentSession(paymentSessionDTO)
  }

  @Get('success')
  success(){
    return 'success'
  }

  @Get('cancelled')
  cancelled(){
    return 'cancelled'
  }

  @Post('webhook')
  strikeWebhook( @Req() req: express.Request, @Res() res: express.Response ){
    return this.paymentsService.webhook(req, res)
  }

}
