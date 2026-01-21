import 'dotenv/config'
import * as joi from 'joi'

interface EnvVars {
   PORT: number;
   STRIPE_SECRET_KEY: string;
   ENDPOINT_SECRET: string;
   SUCCESS_URL: string;
   CANCELLED_URL: string;
   NATS_SERVERS: string;
}

const envSchema  = joi.object({
   PORT: joi.number().required(),
   STRIPE_SECRET_KEY: joi.string().required(),
   ENDPOINT_SECRET: joi.string().required(),
   SUCCESS_URL:  joi.string().required(),
   CANCELLED_URL:  joi.string().required(),
   NATS_SERVERS:   joi.string().required(),
}).unknown(true);


const { error, value } = envSchema.validate( {
   ...process.env,
} );

if ( error ) {
   throw new Error(`Config validation error: ${ error.message }`);
}

export const env: EnvVars = {
   PORT: value.PORT,
   STRIPE_SECRET_KEY: value.STRIPE_SECRET_KEY,
   ENDPOINT_SECRET: value.ENDPOINT_SECRET,
   SUCCESS_URL:   value.SUCCESS_URL,
   CANCELLED_URL: value.CANCELLED_URL,
   NATS_SERVERS: value.NATS_SERVERS,
}