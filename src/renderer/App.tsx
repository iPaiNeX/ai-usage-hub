// Note: This is a partial update focusing on remote tab enhancements.
// Full App.tsx should be merged carefully in practice.

// Add to the remote tab section (replace existing remote tab):

{tab === 'remote' && (
  <div>
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl font-semibold flex items-center gap-2"><Server className="w-6 h-6" /> Remote AI-Server</h2>
      <button onClick={async () => {
        const status: any = {}
        for (const srv of servers) {
          status[srv.id || srv.host || srv.url] = await window.api?.fetchRemoteStatus(srv)
        }
        setServerStatus(status)
        const rh = await window.api?.getRemoteHistory?.() || {}
        setRemoteHistory(rh)
      }} className="px-4 py-2 glass rounded-2xl flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Status aktualisieren</button>
    </div>

    <div className="grid gap-6 md:grid-cols-2">
      {servers.map(srv => {
        const id = srv.id || srv.host || srv.url
        const st = serverStatus[id] || {}
        const hist = remoteHistory[id] || []
        const chart = hist.slice(-48).map((h: any, i: number) => ({ i, gpu: h.gpu || 0, cpu: h.cpu || 0, ram: h.ram || 0 }))
        return (
          <div key={id} className="glass rounded-3xl p-6">
            <h3 className="font-semibold mb-2">{srv.name}</h3>
            <p className="text-sm text-slate-500 mb-4">{st.online ? '✅ Online' : '❌ Offline'} · {st.models?.length || 0} Modelle</p>
            {chart.length > 0 && (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={chart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="i" hide />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} />
                  <Tooltip />
                  <Line type="monotone" dataKey="gpu" stroke="#10b981" strokeWidth={2} dot={false} name="GPU %" />
                  <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
                  <Line type="monotone" dataKey="ram" stroke="#f97316" strokeWidth={2} dot={false} name="RAM %" />
                </LineChart>
              </ResponsiveContainer>
            )}
            {st.gpu && <p className="text-xs mt-2">GPU: {st.gpu}% · CPU: {st.cpu}% · RAM: {st.ram}%</p>}
          </div>
        )
      })}
    </div>

    {servers.length === 0 && <p className="text-center text-slate-500 py-12">Noch keine Remote-Server hinzugefügt.</p>}
  </div>
)}
