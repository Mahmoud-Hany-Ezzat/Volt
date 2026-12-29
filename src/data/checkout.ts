/**
 * The checkout form's rules. No order is sent anywhere yet: the backend will take these details,
 * and must check them again, along with prices and stock.
 */

export const governorates = [
  'cairo', 'giza', 'alexandria', 'qalyubia', 'sharqia', 'dakahlia', 'beheira', 'gharbia', 'monufia',
  'kafrElSheikh', 'damietta', 'portSaid', 'ismailia', 'suez', 'faiyum', 'beniSuef', 'minya', 'asyut',
  'sohag', 'qena', 'luxor', 'aswan', 'redSea', 'newValley', 'matrouh', 'northSinai', 'southSinai',
] as const
export type Governorate = (typeof governorates)[number]

export const paymentMethods = ['cash', 'card', 'wallet', 'instapay'] as const
export type PaymentMethod = (typeof paymentMethods)[number]

/** What the shopper typed, as typed. */
export interface CheckoutDetails {
  name: string
  phone: string
  governorate: Governorate | ''
  area: string
  address: string
  /** Optional: a landmark, or anything the courier should know. */
  notes: string
  payment: PaymentMethod | ''
}

export const emptyDetails: CheckoutDetails = {
  name: '',
  phone: '',
  governorate: '',
  area: '',
  address: '',
  notes: '',
  payment: '',
}

/** Fields that can stop an order, in the order the form shows them. */
export const requiredFields = ['name', 'phone', 'governorate', 'area', 'address', 'payment'] as const
export type RequiredField = (typeof requiredFields)[number]

/** An Egyptian mobile number as 01XXXXXXXXX, or undefined. Takes +20, spaces, dashes and Arabic digits. */
export function readPhone(typed: string): string | undefined {
  const digits = typed
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[\s().\-\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
  const number = /^(?:(?:\+|00)?20|0)(1[0125]\d{8})$/.exec(digits)?.[1]
  return number && `0${number}`
}

/** The fields that still need an answer. */
export function findProblems(details: CheckoutDetails): RequiredField[] {
  return requiredFields.filter((field) =>
    field === 'phone' ? readPhone(details.phone) === undefined : details[field].trim() === '',
  )
}
