import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsPositive, IsString, ValidateNested } from "class-validator";

export class PaymentSessionDTO {

   @IsString()
   @IsNotEmpty()
   public orderId: string

   @IsString()
   @IsNotEmpty()
   public currency: string

   @IsArray()
   @ArrayMinSize( 1 )
   @ValidateNested({ each: true })
   @Type( () => PaymentSessionItemDTO )
   items: PaymentSessionItemDTO[]
}

export class PaymentSessionItemDTO {

   @IsString()
   @IsNotEmpty()
   name: string

   @IsNumber()
   @IsPositive()
   price: number;

   @IsNumber()
   @IsPositive()
   quantity: number;
}