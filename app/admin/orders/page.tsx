"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Package, Phone, Mail, Calendar, Loader2, Trash2, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react"
import api from "@/lib/api"
import useSWR from "swr"

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then(res => res.data)

interface OrderItem {
  product: any
  productTitle: string
  partNumber?: string
  modelNumber?: string
  preferredCondition?: string
  quantity: number
}

interface Order {
  _id: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  deliveryCountry?: string
  deliveryPort?: string
  requiredDate?: string
  attachments?: Array<{ name: string; url: string }>
  items: OrderItem[]
  status:
    | 'new'
    | 'pending'
    | 'under-review'
    | 'supplier-verification'
    | 'quotation-prepared'
    | 'quotation-sent'
    | 'quoted'
    | 'negotiation'
    | 'confirmed'
    | 'completed'
    | 'won'
    | 'lost'
    | 'cancelled'
  notes?: string
  createdAt: string
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  new: { label: "New", color: "bg-sky-100 text-sky-800", icon: Clock },
  pending: { label: "New / Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  'under-review': { label: "Under Review", color: "bg-indigo-100 text-indigo-800", icon: AlertCircle },
  'supplier-verification': { label: "Supplier Verification", color: "bg-purple-100 text-purple-800", icon: AlertCircle },
  'quotation-prepared': { label: "Quotation Prepared", color: "bg-cyan-100 text-cyan-800", icon: AlertCircle },
  'quotation-sent': { label: "Quotation Sent", color: "bg-teal-100 text-teal-800", icon: AlertCircle },
  quoted: { label: "Quoted", color: "bg-teal-100 text-teal-800", icon: AlertCircle },
  negotiation: { label: "Negotiation", color: "bg-amber-100 text-amber-800", icon: AlertCircle },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
  completed: { label: "Completed", color: "bg-green-100 text-green-800", icon: CheckCircle },
  won: { label: "Won", color: "bg-emerald-100 text-emerald-800", icon: CheckCircle },
  lost: { label: "Lost", color: "bg-slate-200 text-slate-700", icon: XCircle },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800", icon: XCircle }
}

export default function AdminOrdersPage() {
  const { data: ordersData, error, mutate } = useSWR<Order[]>("/orders", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10000,
  })
  const orders = useMemo(() => (Array.isArray(ordersData) ? ordersData : []), [ordersData])
  const loading = !error && ordersData === undefined
  const [updating, setUpdating] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  const updateStatus = async (orderId: string, newStatus: string) => {
    const previous = orders
    setUpdating(orderId)
    setErrorMsg('')
    mutate(
      previous.map(order =>
        order._id === orderId ? { ...order, status: newStatus as Order['status'] } : order
      ),
      { revalidate: false }
    )
    try {
      await api.put(`/orders/${orderId}`, { status: newStatus })
    } catch (err: any) {
      console.error("Failed to update order:", err)
      mutate(previous, { revalidate: false })
      setErrorMsg(err.response?.data?.error || 'Failed to update order status.')
    } finally {
      setUpdating(null)
    }
  }

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return
    const previous = orders
    setErrorMsg('')
    mutate(previous.filter(order => order._id !== orderId), { revalidate: false })
    try {
      await api.delete(`/orders/${orderId}`)
    } catch (err: any) {
      console.error("Failed to delete order:", err)
      mutate(previous, { revalidate: false })
      setErrorMsg(err.response?.data?.error || 'Failed to delete order.')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/admin" className="text-sm text-muted-foreground hover:text-accent flex items-center gap-2 mb-4">
              <ArrowLeft className="w-4 h-4" /> Back to Admin
            </Link>
            <h1 className="text-3xl font-bold text-primary uppercase tracking-wider">Enquiries &amp; RFQs</h1>
            <p className="text-sm text-muted-foreground mt-1">{orders.length} total enquiries</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs font-bold uppercase tracking-wider">
            {errorMsg}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white border border-border p-12 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-primary mb-2">No Enquiries Yet</h2>
            <p className="text-sm text-muted-foreground">Customer RFQs and enquiries will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusMeta = statusConfig[order.status] || statusConfig.pending
              const StatusIcon = statusMeta.icon
              return (
                <div key={order._id} className="bg-white border border-border p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    {/* Customer Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className={`px-3 py-1 text-xs font-bold uppercase flex items-center gap-1 ${statusMeta.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusMeta.label}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(order.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-primary mb-2">{order.customerName}</h3>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                        {order.customerPhone && (
                          <a href={`tel:${order.customerPhone}`} className="flex items-center gap-1 hover:text-accent">
                            <Phone className="w-4 h-4" />
                            {order.customerPhone}
                          </a>
                        )}
                        {order.customerEmail && (
                          <a href={`mailto:${order.customerEmail}`} className="flex items-center gap-1 hover:text-accent">
                            <Mail className="w-4 h-4" />
                            {order.customerEmail}
                          </a>
                        )}
                      </div>

                      {/* Items */}
                      <div className="border-t border-border pt-4">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Enquired Equipment</span>
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-border last:border-0">
                            <div>
                              <span className="text-sm font-medium text-primary">{item.productTitle}</span>
                              {(item.partNumber || item.modelNumber || item.preferredCondition) && (
                                <div className="text-xs text-muted-foreground">
                                  {item.partNumber ? `Part: ${item.partNumber} ` : ''}
                                  {item.modelNumber ? `· Model: ${item.modelNumber} ` : ''}
                                  {item.preferredCondition ? `· Condition: ${item.preferredCondition}` : ''}
                                </div>
                              )}
                            </div>
                            <span className="text-sm text-muted-foreground">Qty: {item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {(order.deliveryCountry || order.deliveryPort || order.requiredDate) && (
                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-primary">
                          {(order.deliveryPort || order.deliveryCountry) && (
                            <span>
                              <strong>Delivery:</strong> {[order.deliveryPort, order.deliveryCountry].filter(Boolean).join(', ')}
                            </span>
                          )}
                          {order.requiredDate && (
                            <span>
                              <strong>Required By:</strong> {order.requiredDate}
                            </span>
                          )}
                        </div>
                      )}

                      {Array.isArray(order.attachments) && order.attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <span className="font-bold text-muted-foreground uppercase">Attachments:</span>
                          {order.attachments.map((att, idx) => (
                            <a
                              key={idx}
                              href={att.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent underline font-medium"
                            >
                              {att.name}
                            </a>
                          ))}
                        </div>
                      )}

                      {order.notes && (
                        <div className="mt-4 p-3 bg-muted/50 text-sm text-muted-foreground italic">
                          Note: {order.notes}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 lg:w-48">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        disabled={updating === order._id}
                        className="w-full px-3 py-2 border border-border text-sm focus:border-accent focus:outline-none"
                      >
                        <option value="new">New</option>
                        <option value="pending">Pending</option>
                        <option value="under-review">Under Review</option>
                        <option value="supplier-verification">Supplier Verification</option>
                        <option value="quotation-prepared">Quotation Prepared</option>
                        <option value="quotation-sent">Quotation Sent</option>
                        <option value="quoted">Quoted</option>
                        <option value="negotiation">Negotiation</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="won">Won</option>
                        <option value="completed">Completed</option>
                        <option value="lost">Lost</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      
                      <button
                        onClick={() => deleteOrder(order._id)}
                        className="w-full px-3 py-2 border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
