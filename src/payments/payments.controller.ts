import express from 'express';
import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentSessionDTO } from './dto';

@Controller('payments')
export class PaymentsController {

  constructor(
    private readonly paymentsService: PaymentsService
  ) { }

  @Post('create-payment-session')
  createPaymentSession( @Body() paymentSessionDTO:PaymentSessionDTO ){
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
