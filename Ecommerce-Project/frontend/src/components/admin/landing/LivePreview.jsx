// src/components/admin/landing/LivePreview.jsx
// Shows the real storefront in an iframe and streams the UNSAVED editor data into it.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Monitor, RefreshCw, Smartphone, Tablet, X } from 'lucide-react'

const DEVICES = {
  mobile: { px: 390, label: 'Mobile', Icon: Smartphone },
  tablet: { px: 768, label: 'Tablet', Icon: Tablet },
  desktop: { px: 1280, label: 'Desktop', Icon: Monitor },
}

export default function LivePreview({ data, scrollTo, onClose }) {
  const iframeRef = useRef(null)
  const boxRef = useRef(null)
  const [device, setDevice] = useState('mobile')
  const [ready, setReady] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [boxWidth, setBoxWidth] = useState(440)
  const [height, setHeight] = useState(640)

  const send = useCallback((message) => {
    iframeRef.current?.contentWindow?.postMessage(message, window.location.origin)
  }, [])

  // The storefront tells us when it can receive data
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return
      if (e.data?.type === 'landing-preview-ready') setReady(true)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  // Push editor data (debounced)
  useEffect(() => {
    if (!ready) return undefined
    const t = setTimeout(() => send({ type: 'landing-preview', payload: data }), 120)
    return () => clearTimeout(t)
  }, [data, ready, send])

  // Scroll the preview to the section being edited
  useEffect(() => {
    if (ready && scrollTo) send({ type: 'landing-preview-scroll', id: scrollTo })
  }, [scrollTo, ready, send])

  // Fit the preview to the available width / window height
  useEffect(() => {
    const measure = () => {
      if (boxRef.current) setBoxWidth(boxRef.current.clientWidth)
      setHeight(Math.max(480, window.innerHeight - 190))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (boxRef.current) ro.observe(boxRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const devicePx = DEVICES[device].px
  const scale = Math.min(1, boxWidth / devicePx)

  return (
    <aside className="xl:sticky xl:top-4 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-1">
          {Object.entries(DEVICES).map(([key, { label, Icon }]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDevice(key)}
              title={label}
              className={`p-1.5 rounded-md cursor-pointer ${device === key ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-slate-600">
          Live preview{!ready && ' (loading…)'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => { setReady(false); setReloadKey((k) => k + 1) }}
            title="Reload preview"
            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button type="button" onClick={onClose} title="Close preview" className="p-1.5 rounded-md text-slate-600 hover:bg-slate-200 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={boxRef} className="bg-slate-100 p-0">
        <div style={{ width: devicePx * scale, height, margin: '0 auto', overflow: 'hidden', background: '#fff' }}>
          <iframe
            key={reloadKey}
            ref={iframeRef}
            src="/?preview=1"
            title="Storefront preview"
            style={{
              width: devicePx,
              height: height / scale,
              border: 0,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          />
        </div>
      </div>
      <p className="px-3 py-2 text-[11px] text-slate-500 border-t border-slate-200">
        Shows your unsaved changes. Orders and tracking are disabled here. Product price edits appear after saving.
      </p>
    </aside>
  )
}
