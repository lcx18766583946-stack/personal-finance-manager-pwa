import { useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabaseClient'

const STORAGE_KEY = 'local-expense-manager-v1'
const DEFAULT_FIXED_VERSION = 5

const categories = [
  { id: 'food', name: '吃饭', icon: '🍜' },
  { id: 'coffee', name: '咖啡', icon: '☕' },
  { id: 'transport', name: '交通', icon: '🚇' },
  { id: 'shopping', name: '购物', icon: '🛍️' },
  { id: 'home', name: '居住', icon: '🏠' },
  { id: 'hoa', name: 'HOA', icon: '🏘️' },
  { id: 'mortgage', name: 'Mortgage', icon: '🏦' },
  { id: 'car', name: '汽车', icon: '🚗' },
  { id: 'health', name: '健康', icon: '💪' },
  { id: 'subscription', name: '订阅', icon: '📺' },
  { id: 'investment', name: '投资', icon: '📈' },
  { id: 'travel', name: '旅行', icon: '✈️' },
  { id: 'other', name: '其他', icon: '✨' },
]

const paymentMethods = ['现金', '信用卡', 'PayPay', '银行卡']
const currencies = ['USD', 'JPY']
const ratesToUsd = { USD: 1, JPY: 1 / 157 }
const recurringOptions = [
  { id: 'monthly', name: '每月' },
  { id: 'quarterly', name: '每季度' },
  { id: 'yearly', name: '每年' },
]
const investmentTypes = ['ETF', '股票', '退休账户（TSP）', '其他投资']
const investmentSymbols = ['VOO', 'QQQM', 'TSLA', 'AMD', 'MSFT', 'SPCX']

const fixedGroups = [
  { id: 'us', name: '美国固定开销' },
  { id: 'japan', name: '日本固定开销' },
  { id: 'subscription', name: '订阅' },
  { id: 'investment', name: '投资' },
]

const defaultFixedExpenses = [
  { id: crypto.randomUUID(), group: 'us', name: '电费', amount: 100, category: 'home', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: '水费', amount: 50, category: 'home', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: '网费', amount: 51.31, category: 'home', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: 'HOA', amount: 310, category: 'hoa', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: 'HOA 2', amount: 74, category: 'hoa', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: '房贷+房屋保险+地税', amount: 4000, category: 'mortgage', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: 'T-Mobile 电话费', amount: 115, category: 'subscription', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'us', name: '车保险', amount: 100, category: 'car', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'japan', name: '房租', amount: 1300, category: 'home', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'japan', name: '电话费', amount: 25, category: 'subscription', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'japan', name: '水电网', amount: 150, category: 'home', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'japan', name: '车保险', amount: 50, category: 'car', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'japan', name: '加油', amount: 200, category: 'car', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'subscription', name: 'ChatGPT Plus', amount: 20, category: 'subscription', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'subscription', name: 'Study.com', amount: 235, category: 'subscription', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01' },
  { id: crypto.randomUUID(), group: 'investment', name: 'VOO', amount: 1000, category: 'investment', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01', investmentType: 'ETF', symbol: 'VOO' },
  { id: crypto.randomUUID(), group: 'investment', name: 'QQQM', amount: 300, category: 'investment', payment: '银行卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: '2026-01', investmentType: 'ETF', symbol: 'QQQM' },
]

const defaultExpense = () => ({
  id: crypto.randomUUID(),
  amount: '',
  date: today(),
  category: 'food',
  type: 'daily',
  payment: '信用卡',
  currency: 'USD',
  investmentType: 'ETF',
  symbol: '',
  note: '',
})

const initialData = {
  expenses: [],
  fixedExpenses: defaultFixedExpenses,
  fixedVersion: DEFAULT_FIXED_VERSION,
  monthlyIncome: 9300,
  budget: 1200,
  budgetItems: {
    food: 1000,
    travel: 200,
  },
  theme: 'dark',
}

function today() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function monthKey(date) {
  return date.slice(0, 7)
}

function currentMonth() {
  return today().slice(0, 7)
}

function getDaysInMonth(month) {
  const [year, monthIndex] = month.split('-').map(Number)
  return new Date(year, monthIndex, 0).getDate()
}

function getMonthDay(month, date = new Date()) {
  if (month !== currentMonth()) return getDaysInMonth(month)
  return date.getDate()
}

function previousMonth(month) {
  const [year, monthIndex] = month.split('-').map(Number)
  if (monthIndex === 1) return `${year - 1}-12`
  return `${year}-${String(monthIndex - 1).padStart(2, '0')}`
}

function addMonths(month, offset) {
  const [year, monthIndex] = month.split('-').map(Number)
  const date = new Date(year, monthIndex - 1 + offset, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function monthDistance(fromMonth, toMonth) {
  const [fromYear, fromIndex] = fromMonth.split('-').map(Number)
  const [toYear, toIndex] = toMonth.split('-').map(Number)
  return (toYear - fromYear) * 12 + (toIndex - fromIndex)
}

function isFixedExpenseDue(item, month) {
  const startMonth = item.startMonth || '2026-01'
  const distance = monthDistance(startMonth, month)
  if (distance < 0) return false
  const interval = item.frequency === 'yearly' ? 12 : item.frequency === 'quarterly' ? 3 : 1
  return distance % interval === 0
}

function toUsd(amount, currency) {
  return Number(amount || 0) * (ratesToUsd[currency] || 1)
}

function money(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
  }).format(Number(amount || 0))
}

function usd(amount) {
  return money(amount, 'USD')
}

function getCategory(id) {
  return categories.find((category) => category.id === id) || categories.at(-1)
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved) return initialData
    const shouldUseNewDefaults = saved.fixedVersion !== DEFAULT_FIXED_VERSION
    return {
      ...initialData,
      ...saved,
      fixedVersion: DEFAULT_FIXED_VERSION,
      fixedExpenses: saved.fixedExpenses?.length ? migrateFixedExpenses(saved.fixedExpenses) : defaultFixedExpenses,
      monthlyIncome: Number(saved.monthlyIncome ?? initialData.monthlyIncome),
      budgetItems: shouldUseNewDefaults && !saved.budgetItems ? initialData.budgetItems : { ...initialData.budgetItems, ...saved.budgetItems },
    }
  } catch {
    return initialData
  }
}

function migrateFixedExpenses(items) {
  return items.map((item) => {
    const name = item.name || ''
    const category = name.includes('HOA')
      ? 'hoa'
      : name.includes('房贷') || name.toLowerCase().includes('mortgage')
        ? 'mortgage'
        : item.category || 'other'
    return {
      frequency: 'monthly',
      startMonth: '2026-01',
      investmentType: item.group === 'investment' ? 'ETF' : '',
      symbol: item.group === 'investment' ? name : '',
      ...item,
      category,
    }
  })
}

function App() {
  const [data, setData] = useState(loadData)
  const [activeTab, setActiveTab] = useState('home')
  const [selectedMonth, setSelectedMonth] = useState(currentMonth())
  const [form, setForm] = useState(defaultExpense)
  const [editingId, setEditingId] = useState(null)
  const [filters, setFilters] = useState({ category: 'all', type: 'all', search: '' })
  const [importMessage, setImportMessage] = useState('')
  const [session, setSession] = useState(null)
  const [syncEmail, setSyncEmail] = useState('')
  const [syncStatus, setSyncStatus] = useState({
    type: isSupabaseConfigured ? 'idle' : 'local',
    message: isSupabaseConfigured ? 'Supabase 已配置，登录后自动同步' : 'Supabase 未配置，正在使用本地缓存',
  })
  const fileRef = useRef(null)
  const dataRef = useRef(data)
  const remoteReadyRef = useRef(false)

  useEffect(() => {
    dataRef.current = data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    document.documentElement.dataset.theme = data.theme
  }, [data])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true

    supabase.auth.getSession().then(({ data: authData }) => {
      if (active) setSession(authData.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    if (!session?.user?.id) {
      remoteReadyRef.current = false
      setSyncStatus({ type: 'local', message: '未登录同步账号，正在使用本地缓存' })
      return
    }

    let cancelled = false

    async function loadRemoteData() {
      setSyncStatus({ type: 'loading', message: '正在从 Supabase 同步数据...' })
      try {
        const remoteData = await fetchRemoteData(session.user.id)
        if (cancelled) return
        if (remoteData) {
          setData(remoteData)
        } else {
          await pushRemoteData(dataRef.current, session.user.id)
        }
        remoteReadyRef.current = true
        setSyncStatus({ type: 'synced', message: `已同步：${session.user.email}` })
      } catch (error) {
        remoteReadyRef.current = false
        setSyncStatus({ type: 'error', message: `同步失败：${error.message}` })
      }
    }

    loadRemoteData()

    return () => {
      cancelled = true
    }
  }, [session])

  useEffect(() => {
    if (!isSupabaseConfigured || !session?.user?.id || !remoteReadyRef.current) return

    const timer = setTimeout(async () => {
      setSyncStatus({ type: 'loading', message: '正在保存到 Supabase...' })
      try {
        await pushRemoteData(data, session.user.id)
        setSyncStatus({ type: 'synced', message: `已同步：${session.user.email}` })
      } catch (error) {
        setSyncStatus({ type: 'error', message: `保存失败：${error.message}` })
      }
    }, 650)

    return () => clearTimeout(timer)
  }, [data, session])

  const fixedVirtualExpenses = useMemo(() => {
    return data.fixedExpenses
      .filter((item) => item.active)
      .filter((item) => isFixedExpenseDue(item, selectedMonth))
      .map((item) => ({
        ...item,
        id: `fixed-${item.id}-${selectedMonth}`,
        fixedId: item.id,
        fixedGroup: item.group || 'us',
        date: `${selectedMonth}-01`,
        type: 'fixed',
        note: item.name,
        auto: true,
      }))
  }, [data.fixedExpenses, selectedMonth])

  const monthExpenses = useMemo(() => {
    const manual = data.expenses.filter((expense) => monthKey(expense.date) === selectedMonth)
    return [...fixedVirtualExpenses, ...manual].sort((a, b) => b.date.localeCompare(a.date))
  }, [data.expenses, fixedVirtualExpenses, selectedMonth])

  const visibleExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase()
    return monthExpenses.filter((expense) => {
      const categoryMatch = filters.category === 'all' || expense.category === filters.category
      const typeMatch = filters.type === 'all' || expense.type === filters.type
      const searchMatch = !query || `${expense.note || ''} ${expense.payment || ''}`.toLowerCase().includes(query)
      return categoryMatch && typeMatch && searchMatch
    })
  }, [filters, monthExpenses])

  const stats = useMemo(() => buildStats(monthExpenses, data, selectedMonth), [monthExpenses, data, selectedMonth])
  const lastMonthStats = useMemo(() => {
    const lastMonth = previousMonth(selectedMonth)
    const fixed = data.fixedExpenses
      .filter((item) => item.active)
      .filter((item) => isFixedExpenseDue(item, lastMonth))
      .map((item) => ({ ...item, fixedGroup: item.group || 'us', date: `${lastMonth}-01`, type: 'fixed', note: item.name, auto: true }))
    const manual = data.expenses.filter((expense) => monthKey(expense.date) === lastMonth)
    return buildStats([...fixed, ...manual], data, lastMonth)
  }, [data, selectedMonth])

  function updateData(patch) {
    setData((current) => ({ ...current, ...patch }))
  }

  function saveExpense(event) {
    event.preventDefault()
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return

    const nextExpense = {
      ...form,
      amount,
      note: form.note.trim(),
    }

    setData((current) => {
      if (editingId) {
        return {
          ...current,
          expenses: current.expenses.map((expense) => (expense.id === editingId ? { ...nextExpense, id: editingId } : expense)),
        }
      }
      return { ...current, expenses: [{ ...nextExpense, id: crypto.randomUUID() }, ...current.expenses] }
    })
    setForm(defaultExpense())
    setEditingId(null)
    setActiveTab('list')
    setSelectedMonth(monthKey(nextExpense.date))
  }

  function startEdit(expense) {
    if (expense.auto) return
    setForm({ ...expense })
    setEditingId(expense.id)
    setActiveTab('add')
  }

  function deleteExpense(id) {
    if (!confirm('确定删除这条开销吗？')) return
    setData((current) => ({ ...current, expenses: current.expenses.filter((expense) => expense.id !== id) }))
  }

  function updateFixedExpense(id, patch) {
    setData((current) => ({
      ...current,
      fixedExpenses: current.fixedExpenses.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  function addFixedExpense() {
    setData((current) => ({
      ...current,
      fixedExpenses: [
        ...current.fixedExpenses,
        { id: crypto.randomUUID(), group: 'us', name: '新的固定开销', amount: 0, category: 'other', payment: '信用卡', currency: 'USD', active: true, frequency: 'monthly', startMonth: currentMonth() },
      ],
    }))
  }

  function removeFixedExpense(id) {
    if (!confirm('确定删除这个固定开销项目吗？')) return
    setData((current) => ({ ...current, fixedExpenses: current.fixedExpenses.filter((item) => item.id !== id) }))
  }

  function exportJson() {
    downloadFile(`expense-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json')
  }

  function exportCsv() {
    const header = ['日期', '金额', '货币', 'USD 折算', '分组', '分类', '类型', '支付方式', '备注', '来源']
    const rows = visibleExpenses.map((expense) => [
      expense.date,
      expense.amount,
      expense.currency,
      Number(toUsd(expense.amount, expense.currency).toFixed(2)),
      fixedGroups.find((group) => group.id === expense.fixedGroup)?.name || '',
      getCategory(expense.category).name,
      expense.type === 'fixed' ? '固定开销' : '日常开销',
      expense.payment,
      expense.note || '',
      expense.auto ? '每月自动' : '手动',
    ])
    downloadFile(`expenses-${selectedMonth}.csv`, toCsv([header, ...rows]), 'text/csv;charset=utf-8')
  }

  function exportExcel() {
    const rows = [
      ['日期', '金额', '货币', 'USD 折算', '分类', '类型', '支付方式', '投资分类', '标的', '备注'],
      ...visibleExpenses.map((expense) => [
        expense.date,
        expense.amount,
        expense.currency,
        Number(toUsd(expense.amount, expense.currency).toFixed(2)),
        getCategory(expense.category).name,
        expense.type === 'fixed' ? '固定开销' : '日常开销',
        expense.payment,
        expense.investmentType || '',
        expense.symbol || '',
        expense.note || '',
      ]),
    ]
    const html = `<html><head><meta charset="UTF-8"></head><body><table>${rows
      .map((row) => `<tr>${row.map((cell) => `<td>${String(cell ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</td>`).join('')}</tr>`)
      .join('')}</table></body></html>`
    downloadFile(`expenses-${selectedMonth}.xls`, html, 'application/vnd.ms-excel;charset=utf-8')
  }

  function importJson(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result)
        if (!Array.isArray(imported.expenses) || !Array.isArray(imported.fixedExpenses)) {
          throw new Error('Invalid backup')
        }
        setData({ ...initialData, ...imported })
        setImportMessage('导入完成，数据已恢复。')
      } catch {
        setImportMessage('导入失败，请选择之前导出的 JSON 备份。')
      } finally {
        event.target.value = ''
      }
    }
    reader.readAsText(file)
  }

  function clearData() {
    if (!confirm('这会清空所有手动开销、固定开销和设置。确定继续吗？')) return
    if (!confirm('最后确认一次：清空后只能通过 JSON 备份恢复。')) return
    setData(initialData)
    setForm(defaultExpense())
    setEditingId(null)
  }

  async function sendSyncLink(event) {
    event.preventDefault()
    if (!isSupabaseConfigured || !syncEmail.trim()) return
    setSyncStatus({ type: 'loading', message: '正在发送登录链接...' })
    const { error } = await supabase.auth.signInWithOtp({
      email: syncEmail.trim(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    })
    if (error) {
      setSyncStatus({ type: 'error', message: `发送失败：${error.message}` })
      return
    }
    setSyncStatus({ type: 'synced', message: '登录链接已发送，请在邮箱中打开' })
  }

  async function signOutSync() {
    if (!isSupabaseConfigured) return
    await supabase.auth.signOut()
    remoteReadyRef.current = false
    setSession(null)
    setSyncStatus({ type: 'local', message: '已退出同步账号，正在使用本地缓存' })
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Personal Finance</p>
          <h1>个人财务管理器</h1>
        </div>
        <div className="month-switcher">
          <input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} />
        </div>
      </header>

      <main>
        {activeTab === 'home' && <Dashboard stats={stats} month={selectedMonth} setActiveTab={setActiveTab} />}
        {activeTab === 'add' && (
          <ExpenseForm
            form={form}
            setForm={setForm}
            editingId={editingId}
            cancelEdit={() => {
              setEditingId(null)
              setForm(defaultExpense())
            }}
            onSubmit={saveExpense}
          />
        )}
        {activeTab === 'list' && (
          <ExpenseList
            expenses={visibleExpenses}
            filters={filters}
            setFilters={setFilters}
            onEdit={startEdit}
            onDelete={deleteExpense}
          />
        )}
        {activeTab === 'stats' && <Analytics stats={stats} lastMonthStats={lastMonthStats} month={selectedMonth} />}
        {activeTab === 'settings' && (
          <Settings
            data={data}
            updateData={updateData}
            updateFixedExpense={updateFixedExpense}
            addFixedExpense={addFixedExpense}
            removeFixedExpense={removeFixedExpense}
            exportCsv={exportCsv}
            exportExcel={exportExcel}
            exportJson={exportJson}
            importJson={importJson}
            fileRef={fileRef}
            clearData={clearData}
            importMessage={importMessage}
            syncEmail={syncEmail}
            setSyncEmail={setSyncEmail}
            syncStatus={syncStatus}
            session={session}
            isSupabaseConfigured={isSupabaseConfigured}
            sendSyncLink={sendSyncLink}
            signOutSync={signOutSync}
          />
        )}
      </main>

      <nav className="bottom-nav">
        {[
          ['home', '⌂', '首页'],
          ['add', '+', '记账'],
          ['list', '≡', '明细'],
          ['stats', '◌', '统计'],
          ['settings', '⚙', '设置'],
        ].map(([id, icon, label]) => (
          <button key={id} className={activeTab === id ? 'active' : ''} onClick={() => setActiveTab(id)}>
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}

function buildStats(expenses, data, month) {
  const budgetItems = {
    food: Number(data.budgetItems?.food ?? 1000),
    travel: Number(data.budgetItems?.travel ?? 200),
  }
  const budgetTotal = budgetItems.food + budgetItems.travel
  const total = sum(expenses)
  const investmentExpenses = expenses.filter((expense) => expense.fixedGroup === 'investment' || expense.category === 'investment')
  const nonInvestmentExpenses = expenses.filter((expense) => expense.fixedGroup !== 'investment' && expense.category !== 'investment')
  const investmentTotal = sum(investmentExpenses)
  const actualLifeCost = sum(nonInvestmentExpenses)
  const fixed = sum(expenses.filter((expense) => expense.type === 'fixed'))
  const fixedLifeCost = sum(nonInvestmentExpenses.filter((expense) => expense.type === 'fixed'))
  const daily = sum(expenses.filter((expense) => expense.type === 'daily'))
  const foodTotal = sum(expenses.filter((expense) => expense.category === 'food'))
  const travelTotal = sum(expenses.filter((expense) => expense.category === 'travel'))
  const budgetTrackedDaily = sum(expenses.filter((expense) => expense.type === 'daily' && ['food', 'travel'].includes(expense.category)))
  const otherDaily = Math.max(daily - budgetTrackedDaily, 0)
  const lifeCost = fixedLifeCost + budgetTotal + otherDaily
  const totalCashFlow = lifeCost + investmentTotal
  const daysPassed = getMonthDay(month)
  const daysInMonth = getDaysInMonth(month)
  const daysLeft = Math.max(daysInMonth - daysPassed, 0)
  const balance = Number(data.monthlyIncome || 0) - totalCashFlow
  const budgetUsed = foodTotal + travelTotal
  const budgetUsage = budgetTotal ? (budgetUsed / budgetTotal) * 100 : 0
  const fixedGroupTotals = fixedGroups.reduce((totals, group) => {
    totals[group.id] = sum(expenses.filter((expense) => expense.fixedGroup === group.id))
    return totals
  }, {})
  const categoryTotals = categories
    .map((category) => ({
      ...category,
      total: sum(expenses.filter((expense) => expense.category === category.id)),
    }))
    .filter((category) => category.total > 0)
    .sort((a, b) => b.total - a.total)
  const dailyTrend = Array.from({ length: daysInMonth }, (_, index) => {
    const day = String(index + 1).padStart(2, '0')
    return {
      day,
      total: sum(expenses.filter((expense) => expense.date === `${month}-${day}`)),
    }
  })
  const year = month.slice(0, 4)
  const monthsForTrend = Array.from({ length: 6 }, (_, index) => addMonths(month, index - 5))
  const monthlyTrend = monthsForTrend.map((trendMonth) => {
    const monthData = buildMonthExpenses(data, trendMonth)
    return {
      month: trendMonth,
      total: sum(monthData),
      investment: sum(monthData.filter(isInvestmentExpense)),
      lifeCost: sum(monthData.filter((expense) => !isInvestmentExpense(expense))),
    }
  })
  const yearExpenses = monthsForYear(data, year).flatMap((yearMonth) => buildMonthExpenses(data, yearMonth))
  const annualInvestment = sum(yearExpenses.filter(isInvestmentExpense))
  const cumulativeInvestment = sum(data.expenses.filter(isInvestmentExpense)) + sumRecurringInvestments(data.fixedExpenses, null)
  const investmentTypeTotals = investmentTypes.map((type) => ({
    name: type,
    total: sum(expenses.filter((expense) => isInvestmentExpense(expense) && (expense.investmentType || 'ETF') === type)),
  })).filter((item) => item.total > 0)
  const biggestCategory = categoryTotals[0]
  const investmentShare = total ? (investmentTotal / total) * 100 : 0
  const todayTotal = sum(expenses.filter((expense) => expense.date === today()))
  const weekTotal = sum(expenses.filter((expense) => isInCurrentWeek(expense.date)))

  return {
    total,
    actualLifeCost,
    lifeCost,
    totalCashFlow,
    investmentTotal,
    annualInvestment,
    cumulativeInvestment,
    investmentTypeTotals,
    investmentShare,
    fixedGroupTotals,
    fixed,
    fixedLifeCost,
    daily,
    budget: budgetTotal,
    budgetItems,
    budgetUsed,
    budgetUsage,
    foodRemaining: budgetItems.food - foodTotal,
    travelRemaining: budgetItems.travel - travelTotal,
    monthlyIncome: Number(data.monthlyIncome || 0),
    balance,
    dailyAverage: actualLifeCost / Math.max(daysPassed, 1),
    dailyCanSpend: Math.max(budgetTotal - budgetUsed, 0) / Math.max(daysLeft || 1, 1),
    daysLeft,
    todayTotal,
    weekTotal,
    biggestCategory,
    monthlyTrend,
    categoryTotals,
    dailyTrend,
    foodTotal,
    travelTotal,
  }
}

function sum(expenses) {
  return expenses.reduce((total, expense) => total + toUsd(expense.amount, expense.currency), 0)
}

function isInvestmentExpense(expense) {
  return expense.fixedGroup === 'investment' || expense.category === 'investment'
}

function buildMonthExpenses(data, month) {
  const fixed = data.fixedExpenses
    .filter((item) => item.active)
    .filter((item) => isFixedExpenseDue(item, month))
    .map((item) => ({
      ...item,
      id: `fixed-${item.id}-${month}`,
      fixedGroup: item.group || 'us',
      date: `${month}-01`,
      type: 'fixed',
      note: item.name,
      auto: true,
    }))
  const manual = data.expenses.filter((expense) => monthKey(expense.date) === month)
  return [...fixed, ...manual]
}

function monthsForYear(data, year) {
  const currentYear = currentMonth().slice(0, 4)
  const endMonth = year === currentYear ? Number(currentMonth().slice(5, 7)) : 12
  return Array.from({ length: endMonth }, (_, index) => `${year}-${String(index + 1).padStart(2, '0')}`)
}

function sumRecurringInvestments(fixedExpenses, throughMonth) {
  const endMonth = throughMonth || currentMonth()
  const year = endMonth.slice(0, 4)
  return sum(monthsForYear({ expenses: [], fixedExpenses }, year).flatMap((month) => (
    fixedExpenses
      .filter((item) => item.active && item.group === 'investment' && isFixedExpenseDue(item, month))
      .map((item) => ({ ...item, fixedGroup: 'investment' }))
  )))
}

function isInCurrentWeek(dateString) {
  const date = new Date(`${dateString}T00:00:00`)
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay())
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(start.getDate() + 7)
  return date >= start && date < end
}

function categoryPie(items, total) {
  if (!items.length || !total) return 'rgba(148, 163, 184, 0.18)'
  const colors = ['#2f80ed', '#20c997', '#f59f00', '#845ef7', '#ff6b6b', '#4dabf7', '#51cf66', '#ffd43b', '#b197fc', '#ffa8a8']
  let cursor = 0
  const stops = items.map((item, index) => {
    const start = cursor
    cursor += (item.total / total) * 100
    return `${colors[index % colors.length]} ${start}% ${cursor}%`
  })
  return `conic-gradient(${stops.join(', ')})`
}

function Dashboard({ stats, month, setActiveTab }) {
  const progress = Math.min(stats.budgetUsage, 100)
  return (
    <section className="screen stack">
      <div className="hero-panel">
        <div>
          <p className="eyebrow">{month} 总现金流支出</p>
          <strong>{usd(stats.totalCashFlow)}</strong>
          <span>生活成本 {usd(stats.lifeCost)} · 投资 {usd(stats.investmentTotal)} · 结余 {usd(stats.balance)}</span>
        </div>
        <button className="primary-action" onClick={() => setActiveTab('add')}>记一笔</button>
        <div className="budget-bar"><i style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="metric-grid">
        <Metric label="本月总支出" value={usd(stats.total)} tone="blue" />
        <Metric label="生活成本" value={usd(stats.lifeCost)} tone="green" />
        <Metric label="投资金额" value={usd(stats.investmentTotal)} tone="purple" />
        <Metric label="总现金流支出" value={usd(stats.totalCashFlow)} tone="red" />
        <Metric label="本月收入" value={usd(stats.monthlyIncome)} tone="blue" />
        <Metric label="本月结余" value={usd(stats.balance)} tone={stats.balance >= 0 ? 'green' : 'red'} />
        <Metric label="预算使用率" value={`${Math.round(stats.budgetUsage)}%`} tone="amber" />
      </div>

      <div className="card">
        <div className="section-title">
          <h2>预算项目</h2>
          <span>距月底 {stats.daysLeft} 天</span>
        </div>
        <div className="budget-detail">
          <span>已用 {usd(stats.budgetUsed)} / {usd(stats.budget)}</span>
          <span>每天还能花 {usd(stats.dailyCanSpend)}</span>
        </div>
      </div>

      <div className="metric-grid compact">
        <Metric label="今日支出" value={usd(stats.todayTotal)} tone="blue" />
        <Metric label="本周支出" value={usd(stats.weekTotal)} tone="green" />
        <Metric label="本月支出" value={usd(stats.total)} tone="amber" />
        <Metric label="本月固定支出" value={usd(stats.fixed)} tone="purple" />
        <Metric label="本月投资" value={usd(stats.investmentTotal)} tone="red" />
        <Metric label="美国固定开销" value={usd(stats.fixedGroupTotals.us)} tone="blue" />
        <Metric label="日本固定开销" value={usd(stats.fixedGroupTotals.japan)} tone="green" />
        <Metric label="订阅" value={usd(stats.fixedGroupTotals.subscription)} tone="amber" />
        <Metric label="预算预留" value={usd(stats.budget)} tone="purple" />
      </div>
    </section>
  )
}

function Metric({ label, value, tone }) {
  return (
    <div className={`metric-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function ExpenseForm({ form, setForm, editingId, cancelEdit, onSubmit }) {
  return (
    <section className="screen">
      <form className="card form-card" onSubmit={onSubmit}>
        <div className="section-title">
          <h2>{editingId ? '编辑开销' : '添加开销'}</h2>
          {editingId && <button type="button" className="ghost-button" onClick={cancelEdit}>取消</button>}
        </div>
        <label>
          金额
          <input inputMode="decimal" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0" required />
        </label>
        <div className="form-row">
          <label>
            日期
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
          </label>
          <label>
            货币
            <select value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}>
              {currencies.map((currency) => <option key={currency}>{currency}</option>)}
            </select>
          </label>
        </div>
        <label>
          分类
          <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}
          </select>
        </label>
        <div className="segmented">
          <button type="button" className={form.type === 'daily' ? 'active' : ''} onClick={() => setForm({ ...form, type: 'daily' })}>日常开销</button>
          <button type="button" className={form.type === 'fixed' ? 'active' : ''} onClick={() => setForm({ ...form, type: 'fixed' })}>固定开销</button>
        </div>
        {form.category === 'investment' && (
          <div className="form-row">
            <label>
              投资分类
              <select value={form.investmentType || 'ETF'} onChange={(event) => setForm({ ...form, investmentType: event.target.value })}>
                {investmentTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label>
              标的
              <select value={form.symbol || ''} onChange={(event) => setForm({ ...form, symbol: event.target.value })}>
                <option value="">未选择</option>
                {investmentSymbols.map((symbol) => <option key={symbol}>{symbol}</option>)}
              </select>
            </label>
          </div>
        )}
        <label>
          支付方式
          <select value={form.payment} onChange={(event) => setForm({ ...form, payment: event.target.value })}>
            {paymentMethods.map((payment) => <option key={payment}>{payment}</option>)}
          </select>
        </label>
        <label>
          备注
          <textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="例如：午餐、超市、地铁月票" />
        </label>
        <button className="submit-button">{editingId ? '保存修改' : '添加开销'}</button>
      </form>
    </section>
  )
}

function ExpenseList({ expenses, filters, setFilters, onEdit, onDelete }) {
  return (
    <section className="screen stack">
      <div className="card filters">
        <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="搜索备注或支付方式" />
        <div className="form-row">
          <select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
            <option value="all">全部分类</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}
          </select>
          <select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}>
            <option value="all">全部类型</option>
            <option value="fixed">固定开销</option>
            <option value="daily">日常开销</option>
          </select>
        </div>
      </div>
      <div className="expense-list">
        {expenses.length === 0 && <div className="empty-card">这个月份还没有符合条件的开销。</div>}
        {expenses.map((expense) => {
          const category = getCategory(expense.category)
          return (
            <article className="expense-item" key={expense.id}>
              <div className="category-icon">{category.icon}</div>
              <div className="expense-main">
                <strong>{expense.note || category.name}</strong>
                <span>
                  {expense.date} · {category.name} · {expense.payment} · {expense.type === 'fixed' ? '固定' : '日常'}
                  {isInvestmentExpense(expense) && ` · ${expense.investmentType || 'ETF'}${expense.symbol ? ` · ${expense.symbol}` : ''}`}
                </span>
              </div>
              <div className="expense-side">
                <strong>{money(expense.amount, expense.currency)}</strong>
                <span>{expense.currency !== 'USD' ? usd(toUsd(expense.amount, expense.currency)) : expense.auto ? '自动计入' : '手动'}</span>
              </div>
              {!expense.auto && (
                <div className="item-actions">
                  <button onClick={() => onEdit(expense)}>编辑</button>
                  <button onClick={() => onDelete(expense.id)}>删除</button>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Analytics({ stats, lastMonthStats, month }) {
  const maxDay = Math.max(...stats.dailyTrend.map((day) => day.total), 1)
  const maxMonth = Math.max(...stats.monthlyTrend.map((item) => item.total), 1)
  const monthDiff = stats.totalCashFlow - lastMonthStats.totalCashFlow
  const fixedPercent = stats.total ? Math.round((stats.fixed / stats.total) * 100) : 0
  const dailyPercent = 100 - fixedPercent
  const foodProgress = Math.min((stats.foodTotal / Math.max(stats.budgetItems.food, 1)) * 100, 100)
  const travelProgress = Math.min((stats.travelTotal / Math.max(stats.budgetItems.travel, 1)) * 100, 100)

  return (
    <section className="screen stack">
      <div className="metric-grid">
        <Metric label="本月现金流" value={usd(stats.totalCashFlow)} tone="blue" />
        <Metric label="上月现金流" value={usd(lastMonthStats.totalCashFlow)} tone="green" />
        <Metric label="差额" value={`${monthDiff >= 0 ? '+' : ''}${usd(monthDiff)}`} tone={monthDiff > 0 ? 'red' : 'purple'} />
        <Metric label="吃饭支出" value={usd(stats.foodTotal)} tone="amber" />
        <Metric label="年度投资" value={usd(stats.annualInvestment)} tone="purple" />
        <Metric label="累计投资" value={usd(stats.cumulativeInvestment)} tone="green" />
        <Metric label="最大分类" value={stats.biggestCategory ? `${stats.biggestCategory.icon} ${stats.biggestCategory.name}` : '暂无'} tone="blue" />
        <Metric label="投资占比" value={`${Math.round(stats.investmentShare)}%`} tone="red" />
      </div>

      <div className="card">
        <div className="section-title"><h2>预算追踪</h2><span>吃饭 / 旅行基金</span></div>
        <div className="budget-track">
          <div>
            <div className="budget-detail">
              <span>吃饭预算</span>
              <b>{usd(stats.foodTotal)} / {usd(stats.budgetItems.food)}</b>
            </div>
            <div className="budget-bar slim"><i style={{ width: `${foodProgress}%` }} /></div>
            <p className="muted">剩余 {usd(stats.foodRemaining)}</p>
          </div>
          <div>
            <div className="budget-detail">
              <span>旅行基金</span>
              <b>{usd(stats.travelTotal)} / {usd(stats.budgetItems.travel)}</b>
            </div>
            <div className="budget-bar slim"><i style={{ width: `${travelProgress}%` }} /></div>
            <p className="muted">剩余 {usd(stats.travelRemaining)}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="section-title"><h2>分类占比</h2><span>{month}</span></div>
        <div className="pie-wrap">
          <div className="pie-chart" style={{ background: categoryPie(stats.categoryTotals, stats.total) }} />
          <div className="pie-note">
            <strong>{stats.biggestCategory ? stats.biggestCategory.name : '暂无数据'}</strong>
            <span>本月最大支出分类</span>
          </div>
        </div>
        <div className="category-bars">
          {stats.categoryTotals.length === 0 && <p className="muted">暂无数据</p>}
          {stats.categoryTotals.map((category) => (
            <div className="bar-row" key={category.id}>
              <span>{category.icon} {category.name}</span>
              <div><i style={{ width: `${(category.total / Math.max(stats.total, 1)) * 100}%` }} /></div>
              <b>{usd(category.total)}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title"><h2>每日支出趋势</h2><span>USD 折算</span></div>
        <div className="trend-chart">
          {stats.dailyTrend.map((day) => (
            <span key={day.day} style={{ height: `${Math.max((day.total / maxDay) * 100, day.total ? 8 : 2)}%` }} title={`${day.day}日 ${usd(day.total)}`} />
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title"><h2>最近6个月趋势</h2><span>支出 / 投资</span></div>
        <div className="month-trend">
          {stats.monthlyTrend.map((item) => (
            <div key={item.month}>
              <div className="month-bars">
                <i style={{ height: `${Math.max((item.lifeCost / maxMonth) * 100, item.lifeCost ? 8 : 2)}%` }} />
                <b style={{ height: `${Math.max((item.investment / maxMonth) * 100, item.investment ? 8 : 2)}%` }} />
              </div>
              <span>{item.month.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-title"><h2>投资分类</h2><span>ETF / 股票 / TSP</span></div>
        <div className="category-bars">
          {stats.investmentTypeTotals.length === 0 && <p className="muted">暂无投资记录</p>}
          {stats.investmentTypeTotals.map((item) => (
            <div className="bar-row" key={item.name}>
              <span>{item.name}</span>
              <div><i style={{ width: `${(item.total / Math.max(stats.investmentTotal, 1)) * 100}%` }} /></div>
              <b>{usd(item.total)}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="card split-card">
        <div>
          <p>固定开销</p>
          <strong>{fixedPercent}%</strong>
          <span>{usd(stats.fixed)}</span>
        </div>
        <div>
          <p>日常开销</p>
          <strong>{dailyPercent}%</strong>
          <span>{usd(stats.daily)}</span>
        </div>
      </div>
    </section>
  )
}

function Settings({
  data,
  updateData,
  updateFixedExpense,
  addFixedExpense,
  removeFixedExpense,
  exportCsv,
  exportExcel,
  exportJson,
  importJson,
  fileRef,
  clearData,
  importMessage,
  syncEmail,
  setSyncEmail,
  syncStatus,
  session,
  isSupabaseConfigured,
  sendSyncLink,
  signOutSync,
}) {
  return (
    <section className="screen stack">
      <div className="card settings-card">
        <div className="section-title">
          <h2>自动同步</h2>
          <span>{syncStatus.message}</span>
        </div>
        {!isSupabaseConfigured && (
          <p className="muted">请先配置 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY。</p>
        )}
        {isSupabaseConfigured && session?.user ? (
          <div className="sync-account">
            <div>
              <span>当前账号</span>
              <strong>{session.user.email}</strong>
            </div>
            <button className="ghost-button" onClick={signOutSync}>退出同步</button>
          </div>
        ) : (
          <form className="sync-form" onSubmit={sendSyncLink}>
            <input
              type="email"
              value={syncEmail}
              onChange={(event) => setSyncEmail(event.target.value)}
              placeholder="输入邮箱，发送同步登录链接"
              disabled={!isSupabaseConfigured}
            />
            <button className="submit-button" disabled={!isSupabaseConfigured}>发送链接</button>
          </form>
        )}
      </div>

      <div className="card settings-card">
        <div className="section-title"><h2>偏好设置</h2></div>
        <label>
          月收入
          <input inputMode="decimal" value={data.monthlyIncome} onChange={(event) => updateData({ monthlyIncome: Number(event.target.value) })} />
        </label>
        <div className="form-row">
          <label>
            吃饭预算
            <input inputMode="decimal" value={data.budgetItems?.food ?? 1000} onChange={(event) => updateData({ budgetItems: { ...data.budgetItems, food: Number(event.target.value) } })} />
          </label>
          <label>
            旅行基金
            <input inputMode="decimal" value={data.budgetItems?.travel ?? 200} onChange={(event) => updateData({ budgetItems: { ...data.budgetItems, travel: Number(event.target.value) } })} />
          </label>
        </div>
        <div className="segmented">
          <button className={data.theme === 'dark' ? 'active' : ''} onClick={() => updateData({ theme: 'dark' })}>深色</button>
          <button className={data.theme === 'light' ? 'active' : ''} onClick={() => updateData({ theme: 'light' })}>浅色</button>
        </div>
      </div>

      <div className="card">
        <div className="section-title">
          <h2>固定开销</h2>
          <button className="ghost-button" onClick={addFixedExpense}>新增</button>
        </div>
        <div className="fixed-list">
          {data.fixedExpenses.map((item) => (
            <div className="fixed-row" key={item.id}>
              <label className="toggle-line">
                <input type="checkbox" checked={item.active} onChange={(event) => updateFixedExpense(item.id, { active: event.target.checked })} />
                <span>{item.active ? '启用' : '停用'}</span>
              </label>
              <input value={item.name} onChange={(event) => updateFixedExpense(item.id, { name: event.target.value })} />
              <input inputMode="decimal" value={item.amount} onChange={(event) => updateFixedExpense(item.id, { amount: Number(event.target.value) })} />
              <select value={item.group || 'us'} onChange={(event) => updateFixedExpense(item.id, { group: event.target.value })}>
                {fixedGroups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
              </select>
              <select value={item.currency} onChange={(event) => updateFixedExpense(item.id, { currency: event.target.value })}>
                {currencies.map((currency) => <option key={currency}>{currency}</option>)}
              </select>
              <select value={item.category} onChange={(event) => updateFixedExpense(item.id, { category: event.target.value })}>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}
              </select>
              <select value={item.payment} onChange={(event) => updateFixedExpense(item.id, { payment: event.target.value })}>
                {paymentMethods.map((payment) => <option key={payment}>{payment}</option>)}
              </select>
              <select value={item.frequency || 'monthly'} onChange={(event) => updateFixedExpense(item.id, { frequency: event.target.value })}>
                {recurringOptions.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
              </select>
              <input type="month" value={item.startMonth || '2026-01'} onChange={(event) => updateFixedExpense(item.id, { startMonth: event.target.value })} />
              <button className="danger-text" onClick={() => removeFixedExpense(item.id)}>删除</button>
            </div>
          ))}
        </div>
      </div>

      <div className="card settings-card">
        <div className="section-title"><h2>数据备份</h2></div>
        <div className="backup-grid">
          <button onClick={exportCsv}>导出 CSV</button>
          <button onClick={exportExcel}>导出 Excel</button>
          <button onClick={exportJson}>导出 JSON</button>
          <button onClick={() => fileRef.current?.click()}>数据恢复</button>
          <button className="danger" onClick={clearData}>清空数据</button>
        </div>
        <input ref={fileRef} className="hidden" type="file" accept="application/json,.json" onChange={importJson} />
        {importMessage && <p className="muted">{importMessage}</p>}
      </div>
    </section>
  )
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function toCsv(rows) {
  return rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n')
}

async function fetchRemoteData(userId) {
  const [expensesResult, fixedResult, settingsResult] = await Promise.all([
    supabase.from('expenses').select('*').eq('user_id', userId).order('date', { ascending: false }),
    supabase.from('fixed_expenses').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('settings').select('*').eq('user_id', userId).maybeSingle(),
  ])

  if (expensesResult.error) throw expensesResult.error
  if (fixedResult.error) throw fixedResult.error
  if (settingsResult.error) throw settingsResult.error

  const hasRemoteData = expensesResult.data.length || fixedResult.data.length || settingsResult.data
  if (!hasRemoteData) return null

  return normalizeData({
    expenses: expensesResult.data.map(rowToExpense),
    fixedExpenses: fixedResult.data.length ? fixedResult.data.map(rowToFixedExpense) : defaultFixedExpenses,
    fixedVersion: settingsResult.data?.fixed_version ?? DEFAULT_FIXED_VERSION,
    monthlyIncome: Number(settingsResult.data?.monthly_income ?? initialData.monthlyIncome),
    budget: Number(settingsResult.data?.budget ?? initialData.budget),
    budgetItems: {
      food: Number(settingsResult.data?.food_budget ?? initialData.budgetItems.food),
      travel: Number(settingsResult.data?.travel_fund ?? initialData.budgetItems.travel),
    },
    theme: settingsResult.data?.theme ?? initialData.theme,
  })
}

async function pushRemoteData(data, userId) {
  const normalized = normalizeData(data)

  await upsertSettings(normalized, userId)
  await syncTable(
    'expenses',
    normalized.expenses.map((expense) => expenseToRow(expense, userId)),
    userId,
  )
  await syncTable(
    'fixed_expenses',
    normalized.fixedExpenses.map((expense) => fixedExpenseToRow(expense, userId)),
    userId,
  )
}

async function syncTable(table, rows, userId) {
  if (rows.length) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' })
    if (error) throw error
  }

  const { data: existing, error: readError } = await supabase
    .from(table)
    .select('id')
    .eq('user_id', userId)
  if (readError) throw readError

  const ids = new Set(rows.map((row) => row.id))
  const removedIds = existing.map((row) => row.id).filter((id) => !ids.has(id))
  if (removedIds.length) {
    const { error } = await supabase.from(table).delete().in('id', removedIds)
    if (error) throw error
  }
}

async function upsertSettings(data, userId) {
  const { error } = await supabase.from('settings').upsert({
    user_id: userId,
    monthly_income: Number(data.monthlyIncome || 0),
    food_budget: Number(data.budgetItems?.food ?? 1000),
    travel_fund: Number(data.budgetItems?.travel ?? 200),
    budget: Number(data.budget || 1200),
    theme: data.theme || 'dark',
    fixed_version: DEFAULT_FIXED_VERSION,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

function normalizeData(data) {
  return {
    ...initialData,
    ...data,
    expenses: Array.isArray(data.expenses) ? data.expenses.map((expense) => ({
      investmentType: 'ETF',
      symbol: '',
      ...expense,
    })) : [],
    fixedExpenses: Array.isArray(data.fixedExpenses) && data.fixedExpenses.length ? data.fixedExpenses.map((expense) => ({
      frequency: 'monthly',
      startMonth: '2026-01',
      investmentType: 'ETF',
      symbol: '',
      ...expense,
    })) : defaultFixedExpenses,
    fixedVersion: DEFAULT_FIXED_VERSION,
    monthlyIncome: Number(data.monthlyIncome ?? initialData.monthlyIncome),
    budget: Number(data.budget ?? initialData.budget),
    budgetItems: {
      ...initialData.budgetItems,
      ...(data.budgetItems || {}),
    },
    theme: data.theme || initialData.theme,
  }
}

function expenseToRow(expense, userId) {
  return {
    id: expense.id,
    user_id: userId,
    amount: Number(expense.amount || 0),
    date: expense.date,
    category: expense.category,
    type: expense.type || 'daily',
    payment: expense.payment || '信用卡',
    currency: expense.currency || 'USD',
    investment_type: expense.investmentType || null,
    symbol: expense.symbol || null,
    note: expense.note || '',
    updated_at: new Date().toISOString(),
  }
}

function rowToExpense(row) {
  return {
    id: row.id,
    amount: Number(row.amount || 0),
    date: row.date,
    category: row.category,
    type: row.type || 'daily',
    payment: row.payment || '信用卡',
    currency: row.currency || 'USD',
    investmentType: row.investment_type || 'ETF',
    symbol: row.symbol || '',
    note: row.note || '',
  }
}

function fixedExpenseToRow(expense, userId) {
  return {
    id: expense.id,
    user_id: userId,
    group_id: expense.group || 'us',
    name: expense.name,
    amount: Number(expense.amount || 0),
    category: expense.category || 'other',
    payment: expense.payment || '信用卡',
    currency: expense.currency || 'USD',
    frequency: expense.frequency || 'monthly',
    start_month: expense.startMonth || '2026-01',
    investment_type: expense.investmentType || null,
    symbol: expense.symbol || null,
    active: Boolean(expense.active),
    updated_at: new Date().toISOString(),
  }
}

function rowToFixedExpense(row) {
  return {
    id: row.id,
    group: row.group_id || 'us',
    name: row.name,
    amount: Number(row.amount || 0),
    category: row.category || 'other',
    payment: row.payment || '信用卡',
    currency: row.currency || 'USD',
    frequency: row.frequency || 'monthly',
    startMonth: row.start_month || '2026-01',
    investmentType: row.investment_type || 'ETF',
    symbol: row.symbol || '',
    active: Boolean(row.active),
  }
}

export default App
