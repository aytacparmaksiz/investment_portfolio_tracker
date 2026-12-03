export interface CashAccountItem {
  id: string
  portfolio_id?: string
  name: string
  type: string
  symbol?: string | null
  quantity?: number | string | null
  avg_cost?: number | string | null
}

/**
 * Portföydeki uygun para birimine ait tüm nakit / döviz hesaplarını döner.
 * isUsd = true  -> USD döviz ve eski usd_nakit hesapları (örn. IBKR USD, USD Nakit, Fiziki USD)
 * isUsd = false -> TRY nakit hesapları
 */
export function getCashAccounts<T extends CashAccountItem>(
  assets: T[],
  portfolioId: string | null | undefined,
  isUsd: boolean
): T[] {
  if (!Array.isArray(assets) || assets.length === 0) return []
  return assets.filter((a) => {
    if (portfolioId && a.portfolio_id && a.portfolio_id !== portfolioId) return false
    if (isUsd) {
      return (
        a.type === 'usd_nakit' ||
        (a.type === 'doviz' && (a.symbol || '').trim().toUpperCase() === 'USD')
      )
    }
    return a.type === 'nakit'
  })
}

/**
 * Seçili hesap ID'sine göre hedef hesabı bulur; bulunamazsa listedeki ilk hesabı döner.
 */
export function resolveSelectedCashAccount<T extends CashAccountItem>(
  accounts: T[],
  selectedId?: string | null
): T | null {
  if (!accounts || accounts.length === 0) return null
  if (selectedId) {
    const found = accounts.find((a) => a.id === selectedId)
    if (found) return found
  }
  return accounts[0]
}

/**
 * Nakit bakiyesini 2 ondalık hassasiyetle günceller (delta pozitif = ekleme, negatif = düşüm).
 */
export function calculateUpdatedCashBalance(currentQty: number | string | null | undefined, delta: number): number {
  const base = Number(currentQty || 0)
  return Math.round((base + delta) * 100) / 100
}
