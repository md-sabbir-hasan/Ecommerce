// src/components/checkout/CheckoutForm.jsx
import { Banknote, Loader2 } from 'lucide-react'
import { storeConfig } from '../../config/storeConfig'
import { formatPrice } from '../../utils/formatters'
import { useStore } from '../../context/StoreContext'

export default function CheckoutForm({
  form,
  errors,
  submitting,
  disabled,
  onChange,
  onSubmit,
}) {
  const { settings } = useStore()
  const currency = settings?.currency || 'BDT'

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5">
      <h2 className="text-lg font-bold text-gray-900">Customer & Delivery Details</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="customer-name" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="customer-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={onChange}
            placeholder="e.g. Rahim Uddin"
            className="input-field"
          />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="customer-phone" className="block text-sm font-medium text-gray-700 mb-1">
            Bangladesh Mobile Number <span className="text-red-500">*</span>
          </label>
          <input
            id="customer-phone"
            name="phone"
            type="tel"
            required
            value={form.phone}
            onChange={onChange}
            placeholder="01XXXXXXXXX"
            className="input-field"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="customer-district" className="block text-sm font-medium text-gray-700 mb-1">
            District <span className="text-red-500">*</span>
          </label>
          <input
            id="customer-district"
            name="district"
            type="text"
            list="bd-districts"
            required
            value={form.district}
            onChange={onChange}
            placeholder="e.g. Dhaka"
            className="input-field"
          />
          <datalist id="bd-districts">
            {storeConfig.bdDistricts.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          {errors.district && <p className="text-xs text-red-600 mt-1">{errors.district}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Delivery Area <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              {
                value: 'INSIDE_DHAKA',
                label: 'Inside Dhaka',
                charge: settings?.insideDhakaCharge,
              },
              {
                value: 'OUTSIDE_DHAKA',
                label: 'Outside Dhaka',
                charge: settings?.outsideDhakaCharge,
              },
            ].map((opt) => (
              <label
                key={opt.value}
                className={`border rounded-lg px-3 py-2 text-xs sm:text-sm cursor-pointer flex flex-col transition-all ${
                  form.deliveryArea === opt.value
                    ? 'border-primary-600 bg-primary-50 text-primary-700 font-semibold'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                <input
                  type="radio"
                  name="deliveryArea"
                  value={opt.value}
                  checked={form.deliveryArea === opt.value}
                  onChange={onChange}
                  className="sr-only"
                />
                <span>{opt.label}</span>
                {opt.charge !== null && opt.charge !== undefined && (
                  <span className="text-xs opacity-80">{formatPrice(opt.charge, currency)}</span>
                )}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="customer-address" className="block text-sm font-medium text-gray-700 mb-1">
          Full Delivery Address <span className="text-red-500">*</span>
        </label>
        <textarea
          id="customer-address"
          name="address"
          rows={3}
          required
          value={form.address}
          onChange={onChange}
          placeholder="House, road, area/thana, landmark..."
          className="input-field"
        />
        {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
      </div>

      <div>
        <label htmlFor="order-note" className="block text-sm font-medium text-gray-700 mb-1">
          Order Note (Optional)
        </label>
        <input
          id="order-note"
          name="note"
          type="text"
          value={form.note}
          onChange={onChange}
          placeholder="Any special delivery instructions..."
          className="input-field"
        />
      </div>

      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-3 text-sm text-emerald-900">
        <Banknote className="h-5 w-5 text-emerald-600 shrink-0" />
        <div>
          <p className="font-semibold">Cash on Delivery (COD)</p>
          <p className="text-xs text-emerald-700">Pay in cash when your order is delivered.</p>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || disabled}
        className="w-full btn-primary py-3 text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? 'Placing Order...' : 'Confirm Order (Cash on Delivery)'}</span>
      </button>
    </form>
  )
}
