// src/components/admin/landing/SiteTabs.jsx — Theme, Header, Checkout and extra Footer editors
import { Plus, Trash2 } from 'lucide-react'
import { ColorField, ImageField, NumberField, SelectField, TextField, ToggleField } from './fields'
import StyleEditor from './StyleEditor'
import LinkListEditor from './LinkListEditor'
import { FONT_OPTIONS, buildPalette, newId } from '../../../utils/siteStyle'

const card = 'bg-white rounded-xl border border-slate-200 p-6 space-y-5'
const h2 = 'text-base font-bold text-slate-900'
const h4 = 'text-xs font-bold uppercase tracking-wider text-slate-500'

export function ThemeTab({ value, onChange }) {
  const t = value || {}
  const palette = t.primaryColor ? buildPalette(t.primaryColor) : null
  return (
    <div className={card}>
      <div>
        <h2 className={h2}>Global Theme</h2>
        <p className="text-xs text-slate-500 mt-1">Applies to the whole storefront: header, landing page, footer, cart and checkout. Empty = original design.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ColorField label="Primary colour (buttons, icons, dark sections)" value={t.primaryColor} onChange={(v) => onChange({ primaryColor: v })} />
        <ColorField label="Accent colour (badges, highlights)" value={t.accentColor} onChange={(v) => onChange({ accentColor: v })} />
        <ColorField label="Page background" value={t.pageBgColor} onChange={(v) => onChange({ pageBgColor: v })} />
        <ColorField label="Main heading colour" value={t.textColor} onChange={(v) => onChange({ textColor: v })} />
      </div>

      {palette && (
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-1">Generated shades</p>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 w-full max-w-md">
            {Object.entries(palette).map(([k, hex]) => (
              <div key={k} title={`${k}: ${hex}`} style={{ backgroundColor: hex }} className="h-8 flex-1" />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h4 className={h4}>Typography &amp; shape</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField
            label="Font"
            value={t.fontFamily}
            onChange={(v) => onChange({ fontFamily: v })}
            options={[['', 'Default (Inter)'], ...Object.entries(FONT_OPTIONS).map(([k, f]) => [k, f.label])]}
          />
          <NumberField label="Base text size (scales all text)" value={t.baseFontSize} onChange={(v) => onChange({ baseFontSize: v })} min={12} max={22} placeholder="16" />
          <SelectField
            label="Corner roundness"
            value={t.radius}
            onChange={(v) => onChange({ radius: v })}
            options={[['', 'Default'], ['none', 'Square'], ['sm', 'Slightly rounded'], ['lg', 'Rounded'], ['xl', 'More rounded'], ['2xl', 'Very rounded'], ['full', 'Pill / extra round']]}
          />
          <SelectField
            label="Page width"
            value={t.containerWidth}
            onChange={(v) => onChange({ containerWidth: v })}
            options={[['', 'Default'], ['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide'], ['full', 'Full width']]}
          />
        </div>
      </div>
    </div>
  )
}

export function HeaderTab({ value, onChange }) {
  const h = value || {}
  const cta = h.cta || {}
  const ann = h.announcement || {}
  return (
    <div className={card}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className={h2}>Header</h2>
        <div className="flex gap-4">
          <ToggleField label="Show header" checked={h.visible !== false} onChange={(v) => onChange({ visible: v })} />
          <ToggleField label="Sticky (stays on top)" checked={h.sticky !== false} onChange={(v) => onChange({ sticky: v })} />
        </div>
      </div>

      <div className="space-y-3">
        <h4 className={h4}>Bar</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ColorField label="Background" value={h.bgColor} onChange={(v) => onChange({ bgColor: v })} />
          <ColorField label="Text colour" value={h.textColor} onChange={(v) => onChange({ textColor: v })} />
          <NumberField label="Height" value={h.height} onChange={(v) => onChange({ height: v })} min={40} max={140} placeholder="64" />
        </div>
      </div>

      <div className="space-y-3">
        <h4 className={h4}>Logo</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField label="Logo style" value={h.logoType || 'icon'} onChange={(v) => onChange({ logoType: v })} options={[['icon', 'Leaf icon + store name'], ['image', 'Logo image'], ['text', 'Text only']]} />
          <TextField label="Logo text (empty = store name from Settings)" value={h.logoText} onChange={(v) => onChange({ logoText: v })} maxLength={80} />
        </div>
        {h.logoType === 'image' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageField label="Logo image" value={h.logoImage} onChange={(v) => onChange({ logoImage: v })} previewClass="w-40 h-16" />
            <div className="space-y-3">
              <NumberField label="Logo height" value={h.logoHeight} onChange={(v) => onChange({ logoHeight: v })} min={16} max={120} placeholder="36" />
              <ToggleField label="Also show store name next to logo" checked={h.showStoreName !== false} onChange={(v) => onChange({ showStoreName: v })} />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h4 className={h4}>Menu links</h4>
        <LinkListEditor items={h.nav || []} onChange={(nav) => onChange({ nav })} max={10} addLabel="Add menu link" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField label="Menu text size" value={h.navSize} onChange={(v) => onChange({ navSize: v })} min={10} max={28} placeholder="14" />
          <SelectField label="Menu text weight" value={h.navWeight} onChange={(v) => onChange({ navWeight: v })} options={[['', 'Default'], ['normal', 'Normal'], ['medium', 'Medium'], ['semibold', 'Semi-bold'], ['bold', 'Bold']]} />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ToggleField label="Show “Track Order” link" checked={h.showTrackOrder !== false} onChange={(v) => onChange({ showTrackOrder: v })} />
          <ToggleField label="Show phone number" checked={h.showPhone !== false} onChange={(v) => onChange({ showPhone: v })} />
        </div>
        {h.showTrackOrder !== false && (
          <div className="max-w-xs"><TextField label="Track Order label" value={h.trackOrderLabel} onChange={(v) => onChange({ trackOrderLabel: v })} placeholder="Track Order" maxLength={40} /></div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between"><h4 className={h4}>Order button</h4>
          <ToggleField label="Show button" checked={cta.visible !== false} onChange={(v) => onChange({ cta: { ...cta, visible: v } })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Button text" value={cta.text} onChange={(v) => onChange({ cta: { ...cta, text: v } })} placeholder="Order Now" maxLength={40} />
          <TextField label="Button link" value={cta.href} onChange={(v) => onChange({ cta: { ...cta, href: v.trim() } })} placeholder="/#checkout-form" />
          <ColorField label="Button colour" value={cta.bgColor} onChange={(v) => onChange({ cta: { ...cta, bgColor: v } })} />
          <ColorField label="Button text colour" value={cta.textColor} onChange={(v) => onChange({ cta: { ...cta, textColor: v } })} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between"><h4 className={h4}>Announcement bar</h4>
          <ToggleField label="Show bar" checked={ann.visible !== false} onChange={(v) => onChange({ announcement: { ...ann, visible: v } })} />
        </div>
        <TextField label="Text (empty = use the announcement from Settings)" value={ann.text} onChange={(v) => onChange({ announcement: { ...ann, text: v } })} maxLength={300} />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <TextField label="Link (optional)" value={ann.href} onChange={(v) => onChange({ announcement: { ...ann, href: v.trim() } })} placeholder="/#offers" />
          <ColorField label="Background" value={ann.bgColor} onChange={(v) => onChange({ announcement: { ...ann, bgColor: v } })} />
          <ColorField label="Text colour" value={ann.textColor} onChange={(v) => onChange({ announcement: { ...ann, textColor: v } })} />
          <NumberField label="Text size" value={ann.size} onChange={(v) => onChange({ announcement: { ...ann, size: v } })} min={10} max={24} placeholder="12" />
        </div>
      </div>
    </div>
  )
}

export function CheckoutTab({ value, onChange }) {
  const c = value || {}
  return (
    <div className={card}>
      <div>
        <h2 className={h2}>Order Form Section</h2>
        <p className="text-xs text-slate-500 mt-1">Texts and design of the checkout form at the bottom of the landing page. Empty text = original wording.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Small label" value={c.eyebrow} onChange={(v) => onChange({ eyebrow: v })} placeholder="Quick Cash on Delivery Order" maxLength={120} />
        <TextField label="Title" value={c.title} onChange={(v) => onChange({ title: v })} placeholder="Complete Your Order in 30 Seconds" maxLength={200} />
        <TextField label="Delivery box title" value={c.deliveryTitle} onChange={(v) => onChange({ deliveryTitle: v })} placeholder="2. Delivery Information" maxLength={100} />
        <TextField label="Order summary title" value={c.summaryTitle} onChange={(v) => onChange({ summaryTitle: v })} placeholder="Your Order Summary" maxLength={100} />
        <TextField label="Confirm button text (price is added automatically)" value={c.buttonText} onChange={(v) => onChange({ buttonText: v })} placeholder="Confirm Order" maxLength={60} />
        <TextField label="Cash on delivery note" value={c.codNote} onChange={(v) => onChange({ codNote: v })} placeholder="Pay 100% Cash on Delivery after receiving your parcel." maxLength={300} />
      </div>
      <TextField label="Subtitle" value={c.subtitle} onChange={(v) => onChange({ subtitle: v })} textarea rows={2} maxLength={400} />
      <StyleEditor value={c.style} onChange={(style) => onChange({ style })} withCards={false} />
    </div>
  )
}

const SOCIALS = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok'], ['whatsapp', 'WhatsApp'], ['messenger', 'Messenger'], ['telegram', 'Telegram'], ['twitter', 'X / Twitter'], ['linkedin', 'LinkedIn']]

export function FooterExtras({ value, onChange }) {
  const f = value || {}
  const social = f.social || []
  const updateSocial = (i, patch) => onChange({ social: social.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) })
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className={h4}>Logo &amp; titles</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Footer name (empty = store name)" value={f.logoText} onChange={(v) => onChange({ logoText: v })} maxLength={80} />
          <TextField label="Links column title" value={f.quickLinksTitle} onChange={(v) => onChange({ quickLinksTitle: v })} placeholder="Quick Links" maxLength={60} />
          <TextField label="Support column title" value={f.supportTitle} onChange={(v) => onChange({ supportTitle: v })} placeholder="Customer Support" maxLength={60} />
          <div className="pt-5"><ToggleField label="Show delivery charges in footer" checked={f.showDeliveryCharges !== false} onChange={(v) => onChange({ showDeliveryCharges: v })} /></div>
        </div>
        <ImageField label="Footer logo image (optional)" value={f.logoImage} onChange={(v) => onChange({ logoImage: v })} previewClass="w-40 h-16" />
      </div>

      <div className="space-y-3">
        <h4 className={h4}>Footer links</h4>
        <LinkListEditor items={f.links || []} onChange={(links) => onChange({ links })} max={12} addLabel="Add footer link" />
      </div>

      <div className="space-y-3">
        <h4 className={h4}>Social media</h4>
        {social.map((s, i) => (
          <div key={s.id || i} className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
            <select value={s.platform} onChange={(e) => updateSocial(i, { platform: e.target.value })} className="input-field sm:w-40">
              {SOCIALS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <input type="text" value={s.url || ''} onChange={(e) => updateSocial(i, { url: e.target.value.trim() })} placeholder="https://facebook.com/yourpage" className="input-field flex-1 min-w-[10rem]" />
            <button type="button" onClick={() => onChange({ social: social.filter((_, idx) => idx !== i) })} className="p-1.5 rounded text-rose-600 hover:bg-rose-50 cursor-pointer" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {social.length < 8 && (
          <button type="button" onClick={() => onChange({ social: [...social, { id: newId('soc'), platform: 'facebook', url: '' }] })} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 px-3 py-2 rounded-lg cursor-pointer">
            <Plus className="h-4 w-4" /> Add social link
          </button>
        )}
      </div>

      <StyleEditor value={f.style} onChange={(style) => onChange({ style })} withCards={false} />
    </div>
  )
}
