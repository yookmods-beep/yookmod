export async function onRequestGet({ env }) {
  if (!env.DB) {
    return Response.json({ ok: false, error: 'Banco de dados D1 não configurado.' }, { status: 503 });
  }
  try {
    await env.DB.prepare('SELECT 1').first();
    return Response.json({ ok: true, service: 'yookmods-api', database: 'connected' });
  } catch {
    return Response.json({ ok: false, error: 'Não foi possível conectar ao banco de dados.' }, { status: 503 });
  }
}
