// In the settings section add:

const [dailyReport, setDailyReport] = useState(false)

// In init:
const dr = await window.api?.getDailyReport?.() || false
setDailyReport(dr)

// In settings UI:
<div className="mb-4">
  <label className="flex items-center gap-2">
    <input type="checkbox" checked={dailyReport} onChange={async (e) => {
      const v = e.target.checked
      setDailyReport(v)
      await window.api?.setDailyReport?.(v)
    }} />
    Täglichen Report aktivieren (Notification beim Start)
  </label>
</div>
