"use client"

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Warehouse, Building2 } from 'lucide-react';
import api from '@/lib/api';

interface ProductSourcingPanelProps {
  productId: string;
}

export function ProductSourcingPanel({ productId }: ProductSourcingPanelProps) {
  const [stockRecords, setStockRecords] = useState<any[]>([]);
  const [supplierOffers, setSupplierOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [stockForm, setStockForm] = useState({
    quantity: '1',
    condition: 'refurbished-tested',
    location: 'Bhavnagar / Alang Yard',
    serialNumber: '',
    testingNotes: '',
  });

  const [offerForm, setOfferForm] = useState({
    supplierName: '',
    supplierContact: '',
    condition: 'used-tested',
    unitCost: '',
    currency: 'USD',
    leadTimeDays: '',
    moq: '1',
    notes: '',
  });

  const fetchSourcing = async () => {
    try {
      const { data } = await api.get(`/products/${productId}/sourcing`);
      setStockRecords(data.stockRecords || []);
      setSupplierOffers(data.supplierOffers || []);
    } catch (err) {
      console.error('Failed to load sourcing data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) fetchSourcing();
  }, [productId]);

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/products/${productId}/sourcing`, {
        kind: 'stock',
        ...stockForm,
      });
      setStockForm(prev => ({ ...prev, serialNumber: '', testingNotes: '' }));
      fetchSourcing();
    } catch (err) {
      console.error('Error adding stock record:', err);
    }
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerForm.supplierName.trim()) return;
    try {
      await api.post(`/products/${productId}/sourcing`, {
        kind: 'offer',
        ...offerForm,
      });
      setOfferForm({
        supplierName: '',
        supplierContact: '',
        condition: 'used-tested',
        unitCost: '',
        currency: 'USD',
        leadTimeDays: '',
        moq: '1',
        notes: '',
      });
      fetchSourcing();
    } catch (err) {
      console.error('Error adding supplier offer:', err);
    }
  };

  const handleDeleteRecord = async (kind: 'stock' | 'offer', recordId: string) => {
    try {
      await api.delete(`/products/${productId}/sourcing?kind=${kind}&recordId=${recordId}`);
      fetchSourcing();
    } catch (err) {
      console.error('Error deleting sourcing record:', err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
      {/* Own Warehouse Stock */}
      <div className="bg-white p-8 border border-border space-y-6">
        <div className="border-b border-border pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Warehouse className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Own Stock Records ({stockRecords.length})
            </h2>
          </div>
        </div>

        <form onSubmit={handleAddStock} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              placeholder="Qty"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={stockForm.quantity}
              onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
            />
            <select
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs font-bold uppercase"
              value={stockForm.condition}
              onChange={(e) => setStockForm({ ...stockForm, condition: e.target.value })}
            >
              <option value="refurbished-tested">Refurbished Tested</option>
              <option value="brand-new-sealed">Brand New Sealed</option>
              <option value="new-open-box">New Open Box</option>
              <option value="used-tested">Used Tested</option>
              <option value="reconditioned">Reconditioned</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Warehouse / Rack Location"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={stockForm.location}
              onChange={(e) => setStockForm({ ...stockForm, location: e.target.value })}
            />
            <input
              type="text"
              placeholder="Serial Number (Optional)"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={stockForm.serialNumber}
              onChange={(e) => setStockForm({ ...stockForm, serialNumber: e.target.value })}
            />
          </div>
          <input
            type="text"
            placeholder="Inspection / bench test notes"
            className="w-full px-3 py-2.5 bg-muted/20 border border-border text-xs"
            value={stockForm.testingNotes}
            onChange={(e) => setStockForm({ ...stockForm, testingNotes: e.target.value })}
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary hover:bg-accent text-white text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" /> Add Stock Unit
          </button>
        </form>

        <div className="space-y-2 max-h-56 overflow-y-auto">
          {!loading && stockRecords.length === 0 && (
            <p className="text-xs text-muted-foreground italic">No own stock logged (product can still be sourced via supplier offers).</p>
          )}
          {stockRecords.map((rec) => (
            <div key={rec._id} className="p-3 bg-muted/10 border border-border flex items-start justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-primary">
                  Qty: {rec.quantity} · <span className="uppercase">{rec.condition}</span>
                </div>
                <div className="text-muted-foreground">
                  {rec.location || 'Unspecified location'}
                  {rec.serialNumber ? ` · SN: ${rec.serialNumber}` : ''}
                </div>
                {rec.testingNotes && <div className="text-[11px] mt-1">{rec.testingNotes}</div>}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteRecord('stock', rec._id)}
                className="text-red-500 hover:text-red-700 p-1"
                title="Delete stock record"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Supplier Offers */}
      <div className="bg-white p-8 border border-border space-y-6">
        <div className="border-b border-border pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
              Supplier Sourcing Offers ({supplierOffers.length})
            </h2>
          </div>
        </div>

        <form onSubmit={handleAddOffer} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Supplier Company *"
              required
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={offerForm.supplierName}
              onChange={(e) => setOfferForm({ ...offerForm, supplierName: e.target.value })}
            />
            <input
              type="text"
              placeholder="Contact / Email / WhatsApp"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={offerForm.supplierContact}
              onChange={(e) => setOfferForm({ ...offerForm, supplierContact: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Unit Cost"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={offerForm.unitCost}
              onChange={(e) => setOfferForm({ ...offerForm, unitCost: e.target.value })}
            />
            <select
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs font-bold"
              value={offerForm.currency}
              onChange={(e) => setOfferForm({ ...offerForm, currency: e.target.value })}
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="INR">INR</option>
              <option value="AED">AED</option>
            </select>
            <input
              type="number"
              min="0"
              placeholder="Lead Time (Days)"
              className="px-3 py-2.5 bg-muted/20 border border-border text-xs"
              value={offerForm.leadTimeDays}
              onChange={(e) => setOfferForm({ ...offerForm, leadTimeDays: e.target.value })}
            />
          </div>
          <input
            type="text"
            placeholder="Supplier condition, warranty or freight notes"
            className="w-full px-3 py-2.5 bg-muted/20 border border-border text-xs"
            value={offerForm.notes}
            onChange={(e) => setOfferForm({ ...offerForm, notes: e.target.value })}
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary hover:bg-accent text-white text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" /> Add Supplier Offer
          </button>
        </form>

        <div className="space-y-2 max-h-56 overflow-y-auto">
          {!loading && supplierOffers.length === 0 && (
            <p className="text-xs text-muted-foreground italic">No supplier offers logged yet.</p>
          )}
          {supplierOffers.map((offer) => (
            <div key={offer._id} className="p-3 bg-muted/10 border border-border flex items-start justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-primary">
                  {offer.supplierName}
                  {offer.unitCost !== undefined ? ` · ${offer.unitCost} ${offer.currency || 'USD'}` : ''}
                  {offer.leadTimeDays !== undefined ? ` · ${offer.leadTimeDays}d lead` : ''}
                </div>
                {offer.supplierContact && <div className="text-muted-foreground">{offer.supplierContact}</div>}
                {offer.notes && <div className="text-[11px] mt-1">{offer.notes}</div>}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteRecord('offer', offer._id)}
                className="text-red-500 hover:text-red-700 p-1"
                title="Delete supplier offer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
