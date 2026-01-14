import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PaymentSuccess({ reference }: { reference: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0c1015] text-white">
      <h1 className="text-2xl font-bold mb-3">Payment Successful 🎉</h1>
      <CheckCircle className="text-green-500 w-16 h-16 mb-4" />
      <p>Your <span className="text-green-400 font-medium">Pro Subscription</span> is now active.</p>
      <p className="text-gray-400 mt-1 text-sm">Reference: {reference}</p>
      <Button className="mt-6 bg-green-600 hover:bg-green-700 px-6" onClick={() => window.location.href = "/dashboard"}>
        Continue
      </Button>

      <div className="mt-8 text-gray-500 text-xs flex items-center space-x-2">
        <span>🔒 Payments are secured by Paystack</span>
      </div>
    </div>
  )
}
