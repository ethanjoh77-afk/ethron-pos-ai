import { create } from 'zustand'
import type { PaymentMethod, ProductWithCategory } from '@/types/database'

export interface CartLine {
  productId: string
  name: string
  sku: string
  unitPrice: number
  quantity: number
  availableStock: number
}

interface CartState {
  lines: CartLine[]
  discountAmount: number
  paymentMethod: PaymentMethod
  customerId: string | null
  notes: string

  addProduct: (product: ProductWithCategory) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeLine: (productId: string) => void
  setDiscount: (amount: number) => void
  setPaymentMethod: (method: PaymentMethod) => void
  setCustomerId: (id: string | null) => void
  setNotes: (notes: string) => void
  clear: () => void

  subtotal: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  lines: [],
  discountAmount: 0,
  paymentMethod: 'cash',
  customerId: null,
  notes: '',

  addProduct: (product) => {
    set((state) => {
      const existing = state.lines.find((l) => l.productId === product.id)

      if (existing) {
        if (existing.quantity >= existing.availableStock) return state
        return {
          lines: state.lines.map((l) =>
            l.productId === product.id ? { ...l, quantity: l.quantity + 1 } : l
          ),
        }
      }

      if (product.current_stock <= 0) return state

      return {
        lines: [
          ...state.lines,
          {
            productId: product.id,
            name: product.name,
            sku: product.sku,
            unitPrice: product.selling_price,
            quantity: 1,
            availableStock: product.current_stock,
          },
        ],
      }
    })
  },

  updateQuantity: (productId, quantity) => {
    set((state) => ({
      lines: state.lines
        .map((l) =>
          l.productId === productId
            ? { ...l, quantity: Math.max(1, Math.min(quantity, l.availableStock)) }
            : l
        )
        .filter((l) => l.quantity > 0),
    }))
  },

  removeLine: (productId) => {
    set((state) => ({ lines: state.lines.filter((l) => l.productId !== productId) }))
  },

  setDiscount: (amount) => set({ discountAmount: Math.max(0, amount) }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setCustomerId: (id) => set({ customerId: id }),
  setNotes: (notes) => set({ notes }),

  clear: () =>
    set({ lines: [], discountAmount: 0, paymentMethod: 'cash', customerId: null, notes: '' }),

  subtotal: () => get().lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
}))