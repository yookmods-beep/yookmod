export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ error: 'Banco de dados não configurado.' }, { status: 503 });
  const url = new URL(request.url);
  const category = url.searchParams.get('category');
  if (category && !['coins', 'other'].includes(category)) {
    return Response.json({ error: 'Categoria inválida.' }, { status: 400 });
  }
  let query = 'SELECT id, category, game, name, description, price_cents FROM products WHERE active = 1';
  const params = [];
  if (category) { query += ' AND category = ?'; params.push(category); }
  query += ' ORDER BY game, price_cents, name';
  const { results } = await env.DB.prepare(query).bind(...params).all();
  return Response.json({ products: results || [] }, {
    headers: { 'Cache-Control': 'public, max-age=60', 'Content-Type': 'application/json; charset=utf-8' }
  });
}
