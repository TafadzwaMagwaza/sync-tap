export const verifyPayment = async (reference: string) => {
  const res = await fetch(`/api/verify-payment?reference=${reference}`)
  return await res.json()
}
