import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { History, Loader2, Users, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import type { IUser } from "@/App";
import { Avatar, AvatarFallback } from "../ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import api from "@/utils/axios";
import { toast } from "sonner";
import { Badge } from "../ui/badge";

interface PayToPartnerProps {
  partners: IUser[];
  onPaymnetSuccess: (partner: IUser) => void;
}

interface partnerPayment {
  _id: string;
  partnerId: string;
  partnerName: string;
  partnerEmail: string;
  amount: number;
  status: "success";
  createdAt: string;
  updatedAt?: string
}

function PaytoPartner({ partners, onPaymnetSuccess }: PayToPartnerProps) {
  const [activeTab, setActiveTab] = useState<"partner" | "history">("partner");

  const [selectedPartner, setSelectedPartner] = useState<IUser | null>(null);

  const [payments, setPayments] = useState<partnerPayment[]>([])

  const [loading, setLoading] = useState(false)

  const handlePay = (partner: IUser) => {
    setSelectedPartner(partner);
  };

  const handleHistory = async () => {
    try {
      setLoading(false)
      const response = await api.get("/api/order/all-payments")
      if (response.data.success) {
        setPayments(response.data.partnerPayments)
      }
      setLoading(false)
    } catch (error) {
      console.log(error)
      toast.error("Failed to get all payments")
      setLoading(false)
    }
  }

  useEffect(()=>{
    if (activeTab === "history") {
      handleHistory()
    }
  },[activeTab])

  const eligiblePartners = partners.filter(
    (partner) => partner.totalRevenue >= 10000,
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Partner Payments
          </h1>

          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Manage partner payouts and view your complete payment history.
          </p>
        </div>

        <div className="w-full sm:w-auto flex items-center gap-1 rounded-lg  bg-slate-100 p-1">
          <Button
            size="sm"
            variant={activeTab === "partner" ? "default" : "ghost"}
            onClick={() => setActiveTab("partner")}
            className="flex-1 sm:flex-none gap-2"
          >
            <Users className="h-4 w-4" />
            Partners
          </Button>

          <Button
            size="sm"
            variant={activeTab === "history" ? "default" : "ghost"}
            onClick={() => setActiveTab("history")}
            className="flex-1 sm:flex-none gap-2"
          >
            <History className="h-4 w-4" />
            History
          </Button>
        </div>
      </div>

      {activeTab === "partner" && (
        <Card className="shadow-sm overflow-hidden">
          <CardHeader className="px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                <Wallet className="h-4 w-4 " />
              </div>

              <div>
                <CardTitle className="text-base">
                  Eligible for payment
                </CardTitle>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {eligiblePartners.length} Partner ready to payout
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {eligiblePartners.length === 0 ?
             (
              <div className="py-12 sm:py-14 px-4 text-center">
                <Wallet className="h-9 w-9 mx-auto text-slate-300" />

                <p className="font-medium text-slate-700 mt-3">
                  No partner payments pending
                </p>

                <p className="text-sm text-slate-400 mt-1">
                  Partner need at least ₹10,000 in earnings.
                </p>
              </div>
            ) :
             (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-162.5 text-sm">
                  <thead>
                    <tr className="border-y bg-slate-50 text-slate-500">
                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Partner
                      </th>

                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Total Sales
                      </th>

                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Payable Amount
                      </th>

                      <th className="text-right font-medium px-4 sm:px-5 py-3">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {eligiblePartners.map((partner, index) => (
                      <tr
                        key={index}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {partner.name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>

                            <div>
                              <p className="font-medium text-slate-900">
                                {partner.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {partner.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">{partner.totalSales}</td>

                        <td className="px-5 py-4 font-medium">
                          ₹{partner.totalRevenue.toFixed(2)}
                        </td>

                        <td className="px-4 sm:px-5 py-4 text-right">
                          <Button
                            size="sm"
                            onClick={() => handlePay(partner)}
                            className="whitespace-nowrap"
                          >
                            Pay Partner
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "history" &&
      
      <Card className="shadow-sm overflow-hidden">
          <CardHeader className="px-4 sm:px-6">

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg bg-black text-green-100 flex items-center justify-center">
                <History className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div>
                <CardTitle className="text-base">
                  Payment History
                </CardTitle>

                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  View all completed partner payouts.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loading && 
            (
              <div className="flex items-center justify-center py-14">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              </div>
            )}

            {payments.length === 0 ?
             (
              <div className="py-12 sm:py-14 px-4 text-center">
                <Wallet className="h-9 w-9 mx-auto text-slate-300" />

                <p className="font-medium text-slate-700 mt-3">
                  No payments history
                </p>

                <p className="text-sm text-slate-400 mt-1">
                  Complete partner payments will appear here.
                </p>
              </div>
            ) :
             (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-162.5 text-sm">
                  <thead>
                    <tr className="border-y bg-slate-50 text-slate-500">
                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Partner
                      </th>

                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Amount
                      </th>

                      <th className="text-left font-medium px-4 sm:px-5 py-3">
                        Date
                      </th>

                      <th className="text-leftt font-medium px-4 sm:px-5 py-3">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {payments.map((payment, index) => (
                      <tr
                        key={index}
                        className="hover:bg-slate-50/60 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {payment.partnerName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>

                            <div>
                              <p className="font-medium text-slate-900">
                                {payment.partnerName}
                              </p>
                              <p className="text-xs text-slate-400">
                                {payment.partnerName}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">₹{payment.amount.toFixed(2)}</td>

                        <td className="px-5 py-4 font-medium">
                          {new Date(
                        payment.createdAt
                      ).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric"
                        }
                      )}
                        </td>

                        <td className="px-4 sm:px-5 py-4">
                          <Badge className="bg-green-50 text-green-600 hover:bg-green-50">{payment.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
      </Card>}

      <Dialog
  open={selectedPartner !== null}
  onOpenChange={(open) => !open && setSelectedPartner(null)}
>
  <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-md max-h-[90vh] overflow-y-auto gap-5 rounded-2xl p-4 sm:p-6">
    {selectedPartner && (
      <>
        <DialogHeader>
          <DialogTitle className="text-lg">Partner Payment</DialogTitle>
          <DialogDescription>
            Review the details before marking this payout as completed.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11">
            <AvatarFallback className="bg-indigo-50 text-indigo-600 font-semibold">
              {selectedPartner.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate">
              {selectedPartner.name}
            </p>
            <p className="text-sm text-slate-500 truncate">
              {selectedPartner.email}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-green-100 bg-green-50 py-5 text-center">
          <p className="text-sm text-slate-500">Payment Amount</p>
          <p className="mt-1 text-3xl font-bold text-green-700">
            ₹{selectedPartner.totalRevenue.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>

        <div className="rounded-xl border divide-y text-sm">
          {[
            ["Payment Method", selectedPartner.paymentDetails.method.toUpperCase()],
            ["Account Holder", selectedPartner.paymentDetails.accountHolderName],
            ...(selectedPartner.paymentDetails.method === "upi"
              ? [["UPI ID", selectedPartner.paymentDetails.upiId]]
              : [
                  ["Account Number", selectedPartner.paymentDetails.accountNumber],
                  ["IFSC Code", selectedPartner.paymentDetails.ifscCode],
                ]),
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-slate-500">{label}</span>
              <span className="font-medium text-slate-900 text-right break-all">
                {value || "Not provided"}
              </span>
            </div>
          ))}
        </div>

        <DialogFooter className="-mx-4 -mb-4 sm:-mx-6 sm:-mb-6 rounded-b-2xl border-t bg-slate-50 px-4 py-4 sm:px-6">
          <Button variant="outline" onClick={() => setSelectedPartner(null)}>
            Cancel
          </Button>
          <Button
            onClick={() => {onPaymnetSuccess(selectedPartner);
              setSelectedPartner(null)
            }}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            Complete Payment
          </Button>
        </DialogFooter>
      </>
    )}
  </DialogContent>
</Dialog>
    </div>
  );
}

export default PaytoPartner;
