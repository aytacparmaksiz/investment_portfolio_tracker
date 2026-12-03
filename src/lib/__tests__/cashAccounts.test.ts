import { getCashAccounts, resolveSelectedCashAccount, calculateUpdatedCashBalance } from '../cashAccounts.ts'

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`FAIL: ${msg}`)
    process.exit(1)
  }
  console.log(`PASS: ${msg}`)
}

console.log('--- TEST SUITE: Multi-Account Cash Selection ---\n')

const mockAssets = [
  { id: 'usd-1', portfolio_id: 'p1', name: 'IBKR USD', type: 'doviz', symbol: 'USD', quantity: 2500 },
  { id: 'usd-2', portfolio_id: 'p1', name: 'USD Nakit', type: 'doviz', symbol: 'usd', quantity: 1000 },
  { id: 'usd-3', portfolio_id: 'p1', name: 'Fiziki USD', type: 'usd_nakit', symbol: null, quantity: 500 },
  { id: 'eur-1', portfolio_id: 'p1', name: 'Euro', type: 'doviz', symbol: 'EUR', quantity: 800 },
  { id: 'try-1', portfolio_id: 'p1', name: 'Banka TL', type: 'nakit', symbol: null, quantity: 50000 },
  { id: 'try-2', portfolio_id: 'p1', name: 'Midas TL', type: 'nakit', symbol: 'TL', quantity: 15000 },
  { id: 'usd-other', portfolio_id: 'p2', name: 'Diğer Portföy USD', type: 'doviz', symbol: 'USD', quantity: 999 },
  { id: 'stock-1', portfolio_id: 'p1', name: 'Apple', type: 'usd_hisse', symbol: 'AAPL', quantity: 10 },
]

// 1. USD account discovery (multiple USD accounts, excludes EUR and other portfolios)
const usdAccounts = getCashAccounts(mockAssets, 'p1', true)
assert(usdAccounts.length === 3, `Found 3 USD accounts in p1 (got ${usdAccounts.length})`)
assert(usdAccounts.map(a => a.id).join(',') === 'usd-1,usd-2,usd-3', 'Includes doviz USD, lowercase usd, and legacy usd_nakit')

// 2. TRY account discovery
const tryAccounts = getCashAccounts(mockAssets, 'p1', false)
assert(tryAccounts.length === 2, `Found 2 TRY accounts in p1 (got ${tryAccounts.length})`)
assert(tryAccounts.map(a => a.id).join(',') === 'try-1,try-2', 'Includes all TRY nakit accounts in p1')

// 3. Resolving user-selected account vs fallback
const selectedIbkr = resolveSelectedCashAccount(usdAccounts, 'usd-1')
assert(selectedIbkr?.name === 'IBKR USD', 'Resolves IBKR USD when selected')

const selectedUsdNakit = resolveSelectedCashAccount(usdAccounts, 'usd-2')
assert(selectedUsdNakit?.name === 'USD Nakit', 'Resolves USD Nakit when selected')

const fallbackFirst = resolveSelectedCashAccount(usdAccounts, 'non-existent-id')
assert(fallbackFirst?.id === 'usd-1', 'Falls back to first account if selected ID is missing')

const emptyResolve = resolveSelectedCashAccount([], 'usd-1')
assert(emptyResolve === null, 'Returns null when no cash accounts exist')

// 4. Balance updates (deduct & credit with 2-decimal precision)
assert(calculateUpdatedCashBalance(2500, -425.75) === 2074.25, 'Deducts $425.75 from IBKR USD accurately')
assert(calculateUpdatedCashBalance(1000, 312.456) === 1312.46, 'Credits proceeds with 2-decimal rounding')
assert(calculateUpdatedCashBalance(null, -100) === -100, 'Handles null initial quantity cleanly')

console.log('\n--- ALL MULTI-ACCOUNT CASH SELECTION TESTS PASSED! ---')
