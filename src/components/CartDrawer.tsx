import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, FulfillmentType, StoreSettings } from '../types';
import { submitCustomerOrder } from '../lib/firestoreService';
import { formatINR, LIMITS, REGEX } from '../lib/validation';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  settings: StoreSettings;
}

interface PlacedOrderState {
  orderNumber: string;
  messageText: string;
  whatsappUrl: string | null;
  total: number;
  fulfillmentType: FulfillmentType;
}

function buildWhatsAppOrderMessage(params: {
  businessName: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  notes?: string;
  cart: CartItem[];
  subtotal: number;
}): string {
  const lines = [
    `Hello ${params.businessName}, I would like to place an order request.`,
    `Order Ref: ${params.orderNumber}`,
    '',
    'Items:',
    ...params.cart.map(
      (entry) =>
        `• ${entry.item.name} (${entry.item.isVeg ? 'Veg' : 'Non-Veg'}) x ${entry.quantity} — ${formatINR(
          entry.item.price * entry.quantity
        )}`
    ),
    '',
    `Total Estimate: ${formatINR(params.subtotal)}`,
    `Service: ${params.fulfillmentType === 'delivery' ? 'No-contact Delivery' : 'Kerbside Pickup'}`,
    `Customer: ${params.customerName}`,
    `Phone: ${params.customerPhone}`,
  ];
  if (params.fulfillmentType === 'delivery' && params.deliveryAddress) {
    lines.push(`Address: ${params.deliveryAddress}`);
  }
  if (params.notes?.trim()) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }
  lines.push('', 'Please confirm item availability, final bill, and preparation time.');
  return lines.join('\n');
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  settings,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderState | null>(null);
  const [copied, setCopied] = useState(false);

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart]
  );

  const configuredWhatsapp = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');

  const handleClose = () => {
    setErrorMsg('');
    onClose();
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Please add at least one dish to your cart.');
      return;
    }
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const cleanAddress = deliveryAddress.trim();

    if (cleanName.length < LIMITS.CUSTOMER_NAME_MIN || cleanName.length > LIMITS.CUSTOMER_NAME_MAX) {
      setErrorMsg('Please enter your full name (2–80 characters).');
      return;
    }
    if (!REGEX.PHONE_INPUT.test(cleanPhone)) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }
    if (fulfillmentType === 'delivery' && cleanAddress.length < 5) {
      setErrorMsg('Please enter your delivery address in Prayagraj.');
      return;
    }

    setSubmitting(true);
    try {
      const channel = configuredWhatsapp ? 'whatsapp' : 'web_inquiry';
      const result = await submitCustomerOrder({
        customerName: cleanName,
        customerPhone: cleanPhone,
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? cleanAddress : undefined,
        notes: notes.trim() || undefined,
        items: cart.map((entry) => ({
          itemId: entry.item.id,
          name: entry.item.name,
          price: entry.item.price,
          quantity: entry.quantity,
          isVeg: entry.item.isVeg,
        })),
        subtotal,
        total: subtotal,
        channel,
      });

      const messageText = buildWhatsAppOrderMessage({
        businessName: settings.businessName,
        orderNumber: result.orderNumber,
        customerName: cleanName,
        customerPhone: cleanPhone,
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? cleanAddress : undefined,
        notes,
        cart,
        subtotal,
      });

      const whatsappUrl = configuredWhatsapp
        ? `https://wa.me/${configuredWhatsapp}?text=${encodeURIComponent(messageText)}`
        : null;

      setPlacedOrder({
        orderNumber: result.orderNumber,
        messageText,
        whatsappUrl,
        total: subtotal,
        fulfillmentType,
      });

      onClearCart();
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setNotes('');
    } catch (err) {
      console.error(err);
      setErrorMsg('We could not save your order request right now. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#171717]/65 backdrop-blur-xs flex justify-end"
          onClick={handleClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Order Cart and Checkout"
            className="w-full max-w-md bg-[#FFF8EF] text-[#241A15] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-white border-b border-[#241A15]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#B51F24]" />
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  {placedOrder ? 'Order Request Sent' : 'Your Order'}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close cart drawer"
                className="w-10 h-10 rounded-lg hover:bg-[#241A15]/8 flex items-center justify-center text-[#4A3E37] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {placedOrder ? (
                <div className="space-y-5">
                  <div className="bg-white rounded-xl border border-[#241A15]/10 p-5 text-center">
                    <CheckCircle2 className="w-11 h-11 text-[#1E6B3A] mx-auto mb-3" />
                    <p className="text-xs font-medium text-[#5C4E46] mb-1">
                      Reference {placedOrder.orderNumber}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#171717] mb-2">
                      Order Request Recorded
                    </h3>
                    <p className="text-sm text-[#5C4E46] leading-relaxed">
                      Your request is <strong>pending confirmation</strong>. It is not confirmed until Laal&apos;s Kitchen receives and accepts it.
                    </p>
                    <p className="mt-3 font-display text-lg font-bold text-[#B51F24] tabular-nums">
                      Estimated Total: {formatINR(placedOrder.total)}
                    </p>
                  </div>

                  {placedOrder.whatsappUrl ? (
                    <a
                      href={placedOrder.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-[#1E6B3A] hover:bg-[#17552E] text-white text-sm font-semibold transition-colors"
                    >
                      <span>Send Order on WhatsApp</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="bg-[#F7EDE0] rounded-xl p-4 text-xs text-[#4A3E37] leading-relaxed">
                      WhatsApp ordering will open directly once the business owner configures their verified WhatsApp number in the Admin Dashboard. For immediate confirmation, please copy your order below and call us.
                    </div>
                  )}

                  <div className="bg-white rounded-xl border border-[#241A15]/10 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#171717]">Formatted Order Message</span>
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(placedOrder.messageText)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#B51F24] hover:underline cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs text-[#4A3E37] leading-relaxed max-h-48 overflow-y-auto">
                      {placedOrder.messageText}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#171717] hover:bg-[#2E2926] text-[#FFF8EF] text-sm font-semibold transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call {settings.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setPlacedOrder(null);
                        handleClose();
                      }}
                      className="w-full py-3 px-4 rounded-lg border border-[#241A15]/15 text-sm font-semibold text-[#171717] hover:bg-white transition-colors cursor-pointer"
                    >
                      Back to Menu
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-xl bg-[#F7EDE0] flex items-center justify-center text-[#B51F24] mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#171717] mb-1.5">
                    Your cart is empty
                  </h3>
                  <p className="text-sm text-[#5C4E46] max-w-xs mb-6">
                    Explore Chilli Chicken, crispy rolls, noodles and fried rice to build your order.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <>
                  {/* Itemized cart */}
                  <ul className="divide-y divide-[#241A15]/10 bg-white rounded-xl border border-[#241A15]/10 px-4">
                    {cart.map(({ item, quantity }) => (
                      <li key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-[2px] border shrink-0 flex items-center justify-center ${
                                item.isVeg ? 'border-[#1E7E34]' : 'border-[#A62626]'
                              }`}
                              title={item.isVeg ? 'Veg' : 'Non-Veg'}
                            >
                              <span
                                className={`w-1 h-1 rounded-full ${
                                  item.isVeg ? 'bg-[#1E7E34]' : 'bg-[#A62626]'
                                }`}
                              />
                            </span>
                            <p className="font-display text-sm font-bold text-[#171717] truncate">
                              {item.name}
                            </p>
                          </div>
                          <p className="text-xs text-[#5C4E46] mt-1 tabular-nums">
                            {formatINR(item.price)} each · Line total {formatINR(item.price * quantity)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="inline-flex items-center rounded-md border border-[#241A15]/15 bg-[#FFF8EF]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, -1)}
                              aria-label={`Decrease ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#171717] hover:bg-[#EAE0D3] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="min-w-[24px] text-center text-xs font-bold tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, 1)}
                              aria-label={`Increase ${item.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#171717] hover:bg-[#EAE0D3] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#84756B] hover:text-[#B51F24] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Order details form */}
                  <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <span className="block text-xs font-semibold text-[#171717] mb-2">
                        Service Option
                      </span>
                      <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#EAE0D3]">
                        {(
                          [
                            { id: 'pickup', label: 'Kerbside Pickup' },
                            { id: 'delivery', label: 'No-contact Delivery' },
                          ] as { id: FulfillmentType; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setFulfillmentType(opt.id)}
                            className={`py-2.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              fulfillmentType === opt.id
                                ? 'bg-[#171717] text-[#FFF8EF]'
                                : 'text-[#4A3E37] hover:text-[#171717]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cust-name" className="block text-xs font-semibold text-[#171717] mb-1.5">
                        Your Name *
                      </label>
                      <input
                        id="cust-name"
                        type="text"
                        required
                        maxLength={LIMITS.CUSTOMER_NAME_MAX}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Enter full name"
                        className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#241A15]/15 text-sm text-[#171717] focus:border-[#B51F24] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#171717] mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        id="cust-phone"
                        type="tel"
                        required
                        maxLength={LIMITS.PHONE_MAX}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#241A15]/15 text-sm text-[#171717] focus:border-[#B51F24] focus:outline-none"
                      />
                    </div>

                    {fulfillmentType === 'delivery' && (
                      <div>
                        <label htmlFor="cust-addr" className="block text-xs font-semibold text-[#171717] mb-1.5">
                          Delivery Address *
                        </label>
                        <textarea
                          id="cust-addr"
                          rows={2}
                          required
                          maxLength={LIMITS.ADDRESS_MAX}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="House no., street, landmark in Teliarganj / Govindpur / Prayagraj"
                          className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#241A15]/15 text-sm text-[#171717] focus:border-[#B51F24] focus:outline-none resize-none"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="cust-notes" className="block text-xs font-semibold text-[#171717] mb-1.5">
                        Special Instructions (optional)
                      </label>
                      <input
                        id="cust-notes"
                        type="text"
                        maxLength={LIMITS.NOTES_MAX}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Spice preference, landmark, etc."
                        className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#241A15]/15 text-sm text-[#171717] focus:border-[#B51F24] focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-[#B51F24] bg-[#B51F24]/8 rounded-lg px-3.5 py-2.5">
                        {errorMsg}
                      </p>
                    )}

                    <p className="text-[11px] text-[#6B5B51] leading-relaxed">
                      Order requests are saved directly for Laal&apos;s Kitchen and are confirmed only once accepted by the kitchen. Pay on pickup or delivery (online payment gateway ready for future integration).
                    </p>
                  </form>
                </>
              )}
            </div>

            {/* Sticky checkout footer */}
            {!placedOrder && cart.length > 0 && (
              <div className="px-6 py-4 bg-white border-t border-[#241A15]/10 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5C4E46]">Estimated Subtotal</span>
                  <span className="font-display text-lg font-bold text-[#171717] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] disabled:opacity-60 text-[#FFF8EF] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Submitting Order Request...'
                    : configuredWhatsapp
                    ? 'Place Order & Open WhatsApp'
                    : 'Place Order Request'}
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
