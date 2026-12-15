// Aviso programado (Vercel Cron, ver vercel.json): una consulta mínima a Supabase cada día.
// El plan gratuito pausa los proyectos tras ~1 semana sin actividad; esta consulta evita la pausa.
// Usa las mismas variables que ya tiene el proyecto en Vercel; no guarda ninguna llave en el repositorio.
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return res.status(500).json({ ok: false, error: 'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en Vercel' });
  }
  try {
    const response = await fetch(`${url}/rest/v1/app_features?select=feature_key&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    return res.status(response.ok ? 200 : 502).json({ ok: response.ok, status: response.status, at: new Date().toISOString() });
  } catch (error) {
    return res.status(502).json({ ok: false, error: String(error), at: new Date().toISOString() });
  }
}
