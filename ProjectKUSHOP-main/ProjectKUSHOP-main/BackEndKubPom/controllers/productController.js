import database from "../services/database.js";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";

const imageDir = path.resolve("img_pd");
fs.mkdirSync(imageDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imageDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const id = String(req.params.id || req.body.pdId || "").replace(
      /[^a-zA-Z0-9_-]/g,
      "",
    );
    cb(null, `${id || "product"}-${Date.now()}${ext}`);
  },
});
export const uploadProductImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    cb(
      null,
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.mimetype,
      ),
    ),
}).single("file");

const productSelect = `SELECT p.*, b."brandName", t."pdTypeName"
 FROM products p LEFT JOIN brands b ON b."brandId"=p."brandId"
 LEFT JOIN "pdTypes" t ON t."pdTypeId"=p."pdTypeId"`;

export async function getAllProduct(req, res, next) {
  try {
    const {
      search,
      brandId,
      pdTypeId,
      sort = "newest",
      page = "1",
      limit = "24",
      includeInactive,
    } = req.query;
    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(
      100,
      Math.max(1, Number.parseInt(limit, 10) || 24),
    );
    const values = [];
    const where = [];
    if (
      !(
        includeInactive === "true" &&
        req.member &&
        Number(req.member.dutyId) === Number(process.env.ADMIN_DUTY_ID || 1)
      )
    )
      where.push('p."pdActive"=TRUE');
    if (search) {
      values.push(`%${String(search).slice(0, 100)}%`);
      where.push(
        `(p."pdName" ILIKE $${values.length} OR p."pdRemark" ILIKE $${values.length} OR p."pdId" ILIKE $${values.length})`,
      );
    }
    if (brandId) {
      values.push(brandId);
      where.push(`p."brandId"=$${values.length}`);
    }
    if (pdTypeId) {
      values.push(pdTypeId);
      where.push(`p."pdTypeId"=$${values.length}`);
    }
    const sortMap = {
      newest: 'p."createdAt" DESC',
      price_asc: 'p."pdPrice" ASC',
      price_desc: 'p."pdPrice" DESC',
      name: 'p."pdName" ASC',
    };
    const orderBy = sortMap[sort] || sortMap.newest;
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const count = await database.query(
      `SELECT COUNT(*)::int AS total FROM products p ${whereSql}`,
      values,
    );
    values.push(limitNum, (pageNum - 1) * limitNum);
    const result = await database.query(
      `${productSelect} ${whereSql} ORDER BY ${orderBy} LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );
    if (Object.keys(req.query).length === 0) return res.json(result.rows);
    res.json({
      data: result.rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count.rows[0].total,
        pages: Math.ceil(count.rows[0].total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getThreeProduct(req, res, next) {
  try {
    const r = await database.query(
      `${productSelect} WHERE p."pdActive"=TRUE ORDER BY p."createdAt" DESC LIMIT 3`,
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function getProductById(req, res, next) {
  try {
    const r = await database.query(
      `${productSelect} WHERE p."pdId"=$1 AND p."pdActive"=TRUE`,
      [req.params.id],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Product not found" });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
export async function getSearchProduct(req, res, next) {
  try {
    const q = `%${String(req.params.id).slice(0, 100)}%`;
    const r = await database.query(
      `${productSelect} WHERE p."pdActive"=TRUE AND (p."pdId" ILIKE $1 OR p."pdName" ILIKE $1 OR p."pdRemark" ILIKE $1) ORDER BY p."pdName"`,
      [q],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function getProductByBrandId(req, res, next) {
  try {
    const r = await database.query(
      `${productSelect} WHERE p."brandId"=$1 AND p."pdActive"=TRUE ORDER BY p."pdName"`,
      [req.params.id],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function postProduct(req, res, next) {
  try {
    const b = req.body;
    if (
      !b.pdId ||
      !b.pdName ||
      b.pdPrice === undefined ||
      Number(b.pdPrice) < 0
    )
      return res
        .status(422)
        .json({
          message: "pdId, pdName and a non-negative pdPrice are required",
        });
    const r = await database.query(
      `INSERT INTO products ("pdId","pdName","pdPrice","pdRemark","pdTypeId","brandId","pdStock","pdActive","pdImage") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [
        String(b.pdId).trim(),
        String(b.pdName).trim(),
        Number(b.pdPrice),
        b.pdRemark || null,
        b.pdTypeId || null,
        b.brandId || null,
        Math.max(0, Number.parseInt(b.pdStock ?? b.stockQty ?? 0, 10) || 0),
        b.pdActive !== false,
        b.pdImage || null,
      ],
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    if (err.code === "23505")
      return res.status(409).json({ message: "Product ID already exists" });
    next(err);
  }
}
export async function putProduct(req, res, next) {
  try {
    const b = req.body;
    if (
      !b.pdName ||
      b.pdPrice === undefined ||
      !Number.isFinite(Number(b.pdPrice)) ||
      Number(b.pdPrice) < 0
    )
      return res
        .status(422)
        .json({
          message: "Valid pdName and non-negative pdPrice are required",
        });
    const r = await database.query(
      `UPDATE products SET "pdName"=$1,"pdPrice"=$2,"pdRemark"=$3,"pdTypeId"=$4,"brandId"=$5,"pdStock"=COALESCE($6,"pdStock"),"pdActive"=COALESCE($7,"pdActive"),"updatedAt"=NOW() WHERE "pdId"=$8 RETURNING *`,
      [
        String(b.pdName).trim(),
        Number(b.pdPrice),
        b.pdRemark || null,
        b.pdTypeId || null,
        b.brandId || null,
        b.pdStock === undefined && b.stockQty === undefined
          ? null
          : Math.max(0, Number.parseInt(b.pdStock ?? b.stockQty, 10) || 0),
        b.pdActive === undefined ? null : Boolean(b.pdActive),
        req.params.id,
      ],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Product not found" });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
export async function deleteProduct(req, res, next) {
  try {
    // ลบจริงก่อน ถ้าสินค้านี้ถูกอ้างอิงอยู่ (เช่น มีในตะกร้า/ประวัติคำสั่งซื้อ) จะ fallback เป็นปิดการขายแทน
    const r = await database.query(
      `DELETE FROM products WHERE "pdId"=$1 RETURNING "pdId"`,
      [req.params.id],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Product not found" });
    return res.json({
      message: "ลบสินค้าเรียบร้อยแล้ว",
      pdId: r.rows[0].pdId,
      deleted: true,
    });
  } catch (err) {
    if (err.code === "23503") {
      try {
        const r = await database.query(
          `UPDATE products SET "pdActive"=FALSE,"updatedAt"=NOW() WHERE "pdId"=$1 RETURNING "pdId"`,
          [req.params.id],
        );
        if (!r.rowCount)
          return res.status(404).json({ message: "Product not found" });
        return res.json({
          message:
            "สินค้านี้มีประวัติการสั่งซื้อ/อยู่ในตะกร้า จึงไม่สามารถลบถาวรได้ ระบบปิดการขายให้แทน",
          pdId: r.rows[0].pdId,
          deleted: false,
        });
      } catch (e) {
        return next(e);
      }
    }
    next(err);
  }
}
export function postProductImage(req, res, next) {
  uploadProductImage(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file)
      return res
        .status(400)
        .json({
          message:
            'Upload a JPG, PNG, WEBP or GIF image (maximum 5 MB) using field "file"',
        });
    try {
      const r = await database.query(
        'UPDATE products SET "pdImage"=$1,"updatedAt"=NOW() WHERE "pdId"=$2 RETURNING *',
        [`/img_pd/${req.file.filename}`, req.params.id],
      );
      if (!r.rowCount)
        return res
          .status(404)
          .json({
            message:
              "Product not found; uploaded file is not linked to a product",
          });
      return res.json({ message: "Product image updated", product: r.rows[0] });
    } catch (e) {
      next(e);
    }
  });
}
