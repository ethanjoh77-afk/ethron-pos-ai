import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImagePlus, X, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

interface ProductImageUploadProps {
  value: string | null
  onChange: (url: string | null) => void
}

const MAX_SIZE_MB = 5
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function ProductImageUpload({ value, onChange }: ProductImageUploadProps) {
  const { t } = useTranslation()
  const businessId = useAuthStore((s) => s.business?.id)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file || !businessId) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast(t('products.imageUpload.invalidType'), 'error')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast(t('products.imageUpload.tooLarge', { size: MAX_SIZE_MB }), 'error')
      return
    }

    setIsUploading(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `${businessId}/${crypto.randomUUID()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('product-images').getPublicUrl(path)
      onChange(data.publicUrl)
    } catch (err) {
      toast(err instanceof Error ? err.message : t('products.imageUpload.uploadFailed'), 'error')
    } finally {
      setIsUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div
        className={cn(
          'relative h-24 w-24 shrink-0 rounded-2xl border border-dashed border-input bg-muted/40 overflow-hidden',
          'flex items-center justify-center'
        )}
      >
        {value ? (
          <>
            <img src={value} alt={t('products.imageUpload.alt')} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
              aria-label={t('products.imageUpload.remove')}
            >
              <X className="h-3 w-3" />
            </button>
          </>
        ) : isUploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <ImagePlus className="h-5 w-5 text-muted-foreground" />
        )}
      </div>

      <div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-input hover:bg-muted transition disabled:opacity-50"
        >
          {value ? t('products.imageUpload.change') : t('products.imageUpload.upload')}
        </button>
        <p className="text-xs text-muted-foreground mt-1.5">{t('products.imageUpload.hint', { size: MAX_SIZE_MB })}</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  )
}