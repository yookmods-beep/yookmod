function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Banco de dados não configurado.' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'JSON inválido.' }, 400); }

  const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : '';
  const items = Array.isArray(body.items) ? body.items : [];
  if (customerName.length < 2 || customerName.length > 100) return json({ error: 'Informe um nome válido.' }, 400);
  if (!items.length || items.length > 20) return json({ error: 'O pedido deve ter entre 1 e 20 itens.' }, 400);

  const quantities = new Map();
  for (const item of items) {
    if (!item || typeof item.product_id !== 'string') return json({ error: 'Item inválido.' }, 400);
    const quantity = Number(item.quantity ?? 1);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return json({ error: 'Quantidade inválida.' }, 400);
    quantities.set(item.product_id, (quantities.get(item.product_id) || 0) + quantity);
  }
  if ([...quantities.values()].some(q => q > 20)) return json({ error: 'Quantidade máxima por produto é 20.' }, 400);

  const ids = [...quantities.keys()];
  const placeholders = ids.map(() => '?').join(',');
  const { results } = await env.DB.prepare(`SELECT id, game, name, price_cents FROM products WHERE active = 1 AND id IN (${placeholders})`).bind(...ids).all();
  if (!results || results.length !== ids.length) return json({ error: 'Um ou mais produtos não estão disponíveis.' }, 400);

  const productMap = new Map(results.map(p => [p.id, p]));
  const orderId = crypto.randomUUID();
  const customerId = crypto.randomUUID();
  const lines = ids.map(id => {
    const p = productMap.get(id), quantity = quantities.get(id);
    return { product: p, quantity, lineTotal: p.price_cents * quantity };
  });
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  if (!Number.isSafeInteger(total) || total <= 0) return json({ error: 'Valor total inválido.' }, 400);

  const statements = [
    env.DB.prepare('INSERT INTO customers (id, name) VALUES (?, ?)').bind(customerId, customerName),
    env.DB.prepare("INSERT INTO orders (id, customer_id, status, subtotal_cents, total_cents) VALUES (?, ?, 'pending', ?, ?)").bind(orderId, customerId, total, total),
    ...lines.map(({ product, quantity, lineTotal }) => env.DB.prepare('INSERT INTO order_items (order_id, product_id, product_name, game, unit_price_cents, quantity, line_total_cents) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(orderId, product.id, product.name, product.game, product.price_cents, quantity, lineTotal))
  ];
  try {
    await env.DB.batch(statements);
    return json({ order_id: orderId, status: 'pending', total_cents: total, message: 'Pedido registrado. O pagamento será integrado em uma etapa posterior.' }, 201);
  } catch {
    return json({ error: 'Não foi possível registrar o pedido. Tente novamente.' }, 500);
  }
}
