import database from "../services/database.js";

async function createCartId(client) {
  // Random suffix avoids race conditions from the old loop-based ID generator.
  for (let i = 0; i < 5; i++) {
    const id = `${new Date().toISOString().slice(0, 10).replaceAll("-", "")}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const exists = await client.query('SELECT 1 FROM carts WHERE "cartId"=$1', [
      id,
    ]);
    if (!exists.rowCount) return id;
  }
  throw new Error("Could not generate cart ID; please retry");
}
async function getOrCreateOpenCart(client, email) {
  const existing = await client.query(
    'SELECT "cartId" FROM carts WHERE "cusId"=$1 AND "cartCf"=FALSE ORDER BY "cartDate" DESC LIMIT 1',
    [email],
  );
  if (existing.rowCount) return existing.rows[0].cartId;
  const id = await createCartId(client);
  await client.query(
    'INSERT INTO carts ("cartId","cusId","cartDate","cartCf") VALUES ($1,$2,NOW(),FALSE)',
    [id, email],
  );
  return id;
}

export async function chkCart(req, res, next) {
  try {
    const r = await database.query(
      'SELECT "cartId" FROM carts WHERE "cusId"=$1 AND "cartCf"=FALSE ORDER BY "cartDate" DESC LIMIT 1',
      [req.member.memEmail],
    );
    res.json({ cartExist: !!r.rowCount, cartId: r.rows[0]?.cartId || null });
  } catch (err) {
    next(err);
  }
}
export async function postCart(req, res, next) {
  const client = await database.connect();
  try {
    await client.query("BEGIN");
    const id = await getOrCreateOpenCart(client, req.member.memEmail);
    await client.query("COMMIT");
    res.status(201).json({ cartOK: true, messageAddCart: id, cartId: id });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
}
export async function postCartDtl(req, res, next) {
  const pdId = String(req.body.pdId || "").trim();
  const qtyAdd = Math.max(1, Number.parseInt(req.body.qty || 1, 10) || 1);
  if (!pdId)
    return res
      .status(422)
      .json({ cartDtlOK: false, messageAddCartDtl: "pdId is required" });
  const client = await database.connect();
  try {
    await client.query("BEGIN");
    const cartId = await getOrCreateOpenCart(client, req.member.memEmail);
    const p = await client.query(
      'SELECT "pdId","pdName","pdPrice","pdStock","pdActive" FROM products WHERE "pdId"=$1 FOR UPDATE',
      [pdId],
    );
    if (!p.rowCount || !p.rows[0].pdActive) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        cartDtlOK: false,
        messageAddCartDtl: "Product is unavailable",
      });
    }
    const product = p.rows[0];
    const existing = await client.query(
      'SELECT qty FROM "cartDtl" WHERE "cartId"=$1 AND "pdId"=$2 FOR UPDATE',
      [cartId, pdId],
    );
    const nextQty = (existing.rows[0]?.qty || 0) + qtyAdd;
    if (nextQty > product.pdStock) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        cartDtlOK: false,
        messageAddCartDtl: `Only ${product.pdStock} item(s) in stock`,
      });
    }
    const detail = await client.query(
      `SELECT b."brandName",t."pdTypeName" FROM products p LEFT JOIN brands b ON b."brandId"=p."brandId" LEFT JOIN "pdTypes" t ON t."pdTypeId"=p."pdTypeId" WHERE p."pdId"=$1`,
      [pdId],
    );
    const names = detail.rows[0] || {};
    if (existing.rowCount)
      await client.query(
        'UPDATE "cartDtl" SET qty=$1,price=$2,"pdName"=$3,"brandName"=$4,"pdTypeName"=$5 WHERE "cartId"=$6 AND "pdId"=$7',
        [
          nextQty,
          product.pdPrice,
          product.pdName,
          names.brandName || null,
          names.pdTypeName || null,
          cartId,
          pdId,
        ],
      );
    else
      await client.query(
        'INSERT INTO "cartDtl" ("cartId","pdId",qty,price,"pdName","brandName","pdTypeName") VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [
          cartId,
          pdId,
          qtyAdd,
          product.pdPrice,
          product.pdName,
          names.brandName || null,
          names.pdTypeName || null,
        ],
      );
    await client.query("COMMIT");
    res.status(201).json({ cartDtlOK: true, cartId, messageAddCart: cartId });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
}
export async function updateCartItem(req, res, next) {
  const qty = Number.parseInt(req.body.qty, 10);
  if (!Number.isInteger(qty) || qty < 1)
    return res.status(422).json({ message: "qty must be a positive integer" });
  const client = await database.connect();
  try {
    await client.query("BEGIN");
    const r = await client.query(
      'SELECT c."cartId" FROM carts c JOIN "cartDtl" d ON d."cartId"=c."cartId" WHERE c."cusId"=$1 AND c."cartCf"=FALSE AND d."pdId"=$2 FOR UPDATE',
      [req.member.memEmail, req.params.pdId],
    );
    if (!r.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Cart item not found" });
    }
    const stock = await client.query(
      'SELECT "pdStock","pdPrice" FROM products WHERE "pdId"=$1 FOR UPDATE',
      [req.params.pdId],
    );
    if (!stock.rowCount || qty > stock.rows[0].pdStock) {
      await client.query("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Requested quantity exceeds available stock" });
    }
    await client.query(
      'UPDATE "cartDtl" SET qty=$1,price=$2 WHERE "cartId"=$3 AND "pdId"=$4',
      [qty, stock.rows[0].pdPrice, r.rows[0].cartId, req.params.pdId],
    );
    await client.query("COMMIT");
    res.json({ message: "Cart item updated" });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
}
export async function removeCartItem(req, res, next) {
  try {
    const r = await database.query(
      `DELETE FROM "cartDtl" d USING carts c 
      WHERE d."cartId"=c."cartId" 
      AND c."cusId"=$1 
      AND c."cartCf"=FALSE 
      AND d."cartId"=$2 
      AND d."pdId"=$3 
      RETURNING d."pdId"`,
      [req.member.memEmail, req.params.cartId, req.params.pdId],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Open cart item not found" });
    res.json({ message: "Item removed" });
  } catch (err) {
    next(err);
  }
}
export async function clearCart(req, res, next) {
  const client = await database.connect();
  try {
    await client.query("BEGIN");
    const c = await client.query(
      'SELECT "cartId" FROM carts WHERE "cusId"=$1 AND "cartCf"=FALSE ORDER BY "cartDate" DESC LIMIT 1 FOR UPDATE',
      [req.member.memEmail],
    );
    if (!c.rowCount) {
      await client.query("COMMIT");
      return res.json({ message: "No open cart" });
    }
    await client.query('DELETE FROM "cartDtl" WHERE "cartId"=$1', [
      c.rows[0].cartId,
    ]);
    await client.query("COMMIT");
    res.json({ message: "Cart cleared" });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
}
export async function sumCart(req, res, next) {
  try {
    const r = await database.query(
      'SELECT COALESCE(SUM(d.qty),0)::int AS qty,COALESCE(SUM(d.qty*d.price),0)::numeric(14,2) AS money FROM "cartDtl" d JOIN carts c ON c."cartId"=d."cartId" WHERE c."cartId"=$1 AND c."cusId"=$2',
      [req.params.id, req.member.memEmail],
    );
    if (!r.rowCount) return res.status(404).json({ message: "Cart not found" });
    res.json({ id: req.params.id, qty: r.rows[0].qty, money: r.rows[0].money });
  } catch (err) {
    next(err);
  }
}
export async function getCart(req, res, next) {
  try {
    const r = await database.query(
      `SELECT c.*,COALESCE(SUM(d.qty),0)::int AS sqty,COALESCE(SUM(d.price*d.qty),0)::numeric(14,2) AS sprice FROM carts c LEFT JOIN "cartDtl" d ON d."cartId"=c."cartId" WHERE c."cartId"=$1 AND c."cusId"=$2 GROUP BY c."cartId"`,
      [req.params.id, req.member.memEmail],
    );
    if (!r.rowCount) return res.status(404).json({ message: "Cart not found" });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
export async function getCartDtl(req, res, next) {
  try {
    const r = await database.query(
      `SELECT ROW_NUMBER() OVER (ORDER BY d."pdId") AS row_number,d."pdId",COALESCE(d."pdName",p."pdName") AS "pdName",d.qty,d.price,p."pdImage",p."pdStock" FROM "cartDtl" d JOIN carts c ON c."cartId"=d."cartId" LEFT JOIN products p ON p."pdId"=d."pdId" WHERE c."cartId"=$1 AND c."cusId"=$2 ORDER BY d."pdId"`,
      [req.params.id, req.member.memEmail],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function getCartByCus(req, res, next) {
  try {
    const r = await database.query(
      `SELECT ROW_NUMBER() OVER (ORDER BY c."cartDate" DESC) AS row_number,c.*,COALESCE(SUM(d.qty),0)::int AS sqty,COALESCE(SUM(d.price*d.qty),0)::numeric(14,2) AS sprice FROM carts c LEFT JOIN "cartDtl" d ON d."cartId"=c."cartId" WHERE c."cusId"=$1 GROUP BY c."cartId" ORDER BY c."cartDate" DESC`,
      [req.member.memEmail],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}

export async function checkout(req, res, next) {
  const client = await database.connect();
  try {
    await client.query("BEGIN");
    const cart = await client.query(
      'SELECT * FROM carts WHERE "cusId"=$1 AND "cartCf"=FALSE ORDER BY "cartDate" DESC LIMIT 1 FOR UPDATE',
      [req.member.memEmail],
    );
    if (!cart.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "No open cart to checkout" });
    }
    const cartId = cart.rows[0].cartId;
    const items = await client.query(
      `SELECT d."pdId",d.qty,p."pdName",p."pdPrice",p."pdStock",p."pdActive",p."pdImage",b."brandName",t."pdTypeName",p."pdRemark" FROM "cartDtl" d JOIN products p ON p."pdId"=d."pdId" LEFT JOIN brands b ON b."brandId"=p."brandId" LEFT JOIN "pdTypes" t ON t."pdTypeId"=p."pdTypeId" WHERE d."cartId"=$1 ORDER BY d."pdId" FOR UPDATE OF p`,
      [cartId],
    );
    if (!items.rowCount) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Cart is empty" });
    }
    let total = 0;
    for (const item of items.rows) {
      if (!item.pdActive) {
        await client.query("ROLLBACK");
        return res
          .status(409)
          .json({ message: `Product ${item.pdId} is unavailable` });
      }
      if (item.qty > item.pdStock) {
        await client.query("ROLLBACK");
        return res.status(409).json({
          message: `Insufficient stock for ${item.pdName}; available ${item.pdStock}`,
        });
      }
      total += Number(item.pdPrice) * item.qty;
    }
    total = Number(total.toFixed(2));
    // orderId is the cart ID, which is unique and fits the existing varchar(20) schema.
    const order = await client.query(
      `INSERT INTO orders ("orderId","cartId","memEmail","orderDate","totalAmount","orderStatus","createdAt") VALUES ($1,$1,$2,NOW(),$3,'confirmed',NOW()) ON CONFLICT ("cartId") DO NOTHING RETURNING *`,
      [cartId, req.member.memEmail, total],
    );
    if (!order.rowCount) {
      await client.query("ROLLBACK");
      return res
        .status(409)
        .json({ message: "This cart has already been checked out" });
    }
    for (const item of items.rows) {
      await client.query(
        `INSERT INTO "orderItems" ("orderId","pdId","pdName","brandName","pdTypeName","pdRemark","pdImage",qty,"unitPrice") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          cartId,
          item.pdId,
          item.pdName,
          item.brandName,
          item.pdTypeName,
          item.pdRemark,
          item.pdImage,
          item.qty,
          item.pdPrice,
        ],
      );
      const updated = await client.query(
        'UPDATE products SET "pdStock"="pdStock"-$1,"updatedAt"=NOW() WHERE "pdId"=$2 AND "pdStock">=$1 RETURNING "pdId"',
        [item.qty, item.pdId],
      );
      if (!updated.rowCount)
        throw Object.assign(
          new Error(`Insufficient stock for ${item.pdName}`),
          { status: 409 },
        );
    }
    await client.query(
      'UPDATE carts SET "cartCf"=TRUE,"cartCfDate"=NOW(),"cartTotal"=$1 WHERE "cartId"=$2',
      [total, cartId],
    );
    await client.query("COMMIT");
    return res.status(201).json({
      message: "Order confirmed",
      order: { ...order.rows[0], totalAmount: total },
      items: items.rows.map((i) => ({
        pdId: i.pdId,
        pdName: i.pdName,
        qty: i.qty,
        unitPrice: i.pdPrice,
        lineTotal: Number((Number(i.pdPrice) * i.qty).toFixed(2)),
      })),
    });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.status === 409)
      return res.status(409).json({ message: err.message });
    next(err);
  } finally {
    client.release();
  }
}
export async function listMyOrders(req, res, next) {
  try {
    const r = await database.query(
      `SELECT o.*,COUNT(i."orderItemId")::int AS "itemCount" FROM orders o LEFT JOIN "orderItems" i ON i."orderId"=o."orderId" WHERE o."memEmail"=$1 GROUP BY o."orderId" ORDER BY o."orderDate" DESC`,
      [req.member.memEmail],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function getOrderDetail(req, res, next) {
  try {
    const order = await database.query(
      'SELECT * FROM orders WHERE "orderId"=$1 AND ($2::boolean OR "memEmail"=$3)',
      [
        req.params.id,
        Number(req.member.dutyId) === Number(process.env.ADMIN_DUTY_ID || 1),
        req.member.memEmail,
      ],
    );
    if (!order.rowCount)
      return res.status(404).json({ message: "Order not found" });
    const items = await database.query(
      'SELECT * FROM "orderItems" WHERE "orderId"=$1 ORDER BY "orderItemId"',
      [req.params.id],
    );
    res.json({ order: order.rows[0], items: items.rows });
  } catch (err) {
    next(err);
  }
}
export async function listAllOrders(req, res, next) {
  try {
    const email = String(req.params.email || req.query.email || "")
      .trim()
      .toLowerCase();
    const values = [];
    let where = "";
    if (email) {
      values.push(email);
      where = 'WHERE o."memEmail"=$1';
    }
    const r = await database.query(
      `SELECT o.*,m."memName",COUNT(i."orderItemId")::int AS "itemCount" FROM orders o JOIN members m ON m."memEmail"=o."memEmail" LEFT JOIN "orderItems" i ON i."orderId"=o."orderId" ${where} GROUP BY o."orderId",m."memName" ORDER BY o."orderDate" DESC`,
      values,
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
