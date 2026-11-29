export class PaymentError extends Error {
  constructor(message: string, public status = 400) { super(message) }
}
