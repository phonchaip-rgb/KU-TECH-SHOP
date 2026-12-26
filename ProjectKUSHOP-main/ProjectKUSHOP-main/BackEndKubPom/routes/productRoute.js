import express from "express";
import * as productC from "../controllers/productController.js";
import database from "../services/database.js";
import { memberAuth, adminAuth } from "../middleware/auth.js";
const router = express.Router();

router.get("/admin/products", ...adminAuth, productC.getAllProduct);
router.get("/products/three", productC.getThreeProduct);
router.get("/products/brand/:id", productC.getProductByBrandId);
router.get("/products/search/:id", productC.getSearchProduct);
router.get("/products/:id", productC.getProductById);
router.get("/products", productC.getAllProduct);
router.post("/products", ...adminAuth, productC.postProduct);
router.put("/products/:id", ...adminAuth, productC.putProduct);
router.delete("/products/:id", ...adminAuth, productC.deleteProduct);
router.post("/products/:id/image", ...adminAuth, productC.postProductImage);

router.get("/brands", async (_req, res, next) => {
  try {
    const r = await database.query('SELECT * FROM brands ORDER BY "brandName"');
    res.json(r.rows);
  } catch (e) {
    next(e);
  }
});

router.get("/product-types", async (_req, res, next) => {
  try {
    const r = await database.query(
      'SELECT * FROM "pdTypes" ORDER BY "pdTypeName"',
    );
    res.json(r.rows);
  } catch (e) {
    next(e);
  }
});

router.post("/brands", ...adminAuth, async (req, res, next) => {
  try {
    const name = String(req.body.brandName || "").trim();
    if (!name) return res.status(422).json({ message: "กรุณาระบุชื่อแบรนด์" });
    const r = await database.query(
      'INSERT INTO brands ("brandId","brandName") VALUES ($1,$2) RETURNING *',
      [
        String(
          req.body.brandId ||
            name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .slice(0, 10),
        ),
        name,
      ],
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    if (e.code === "23505")
      return res.status(409).json({ message: "มีแบรนด์นี้อยู่ในระบบแล้ว" });
    next(e);
  }
});

router.post("/product-types", ...adminAuth, async (req, res, next) => {
  try {
    const name = String(req.body.pdTypeName || "").trim();
    if (!name)
      return res.status(422).json({ message: "กรุณาระบุชื่อประเภทสินค้า" });
    const id = String(
      req.body.pdTypeId ||
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .slice(0, 10),
    );
    const r = await database.query(
      'INSERT INTO "pdTypes" ("pdTypeId","pdTypeName") VALUES ($1,$2) RETURNING *',
      [id, name],
    );
    res.status(201).json(r.rows[0]);
  } catch (e) {
    if (e.code === "23505")
      return res
        .status(409)
        .json({ message: "มีประเภทสินค้านี้อยู่ในระบบแล้ว" });
    next(e);
  }
});

// เส้นทางสำหรับลบแบรนด์สินค้า
router.delete("/brands/:id", ...adminAuth, async (req, res, next) => {
  try {
    const r = await database.query(
      'DELETE FROM brands WHERE "brandId"=$1 RETURNING *',
      [req.params.id],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "ไม่พบแบรนด์สินค้านี้" });
    res.json({ message: "ลบแบรนด์สำเร็จ" });
  } catch (e) {
    if (e.code === "23503")
      return res
        .status(409)
        .json({
          message: "ไม่สามารถลบได้เนื่องจากมีสินค้าที่ใช้แบรนด์นี้อยู่",
        });
    next(e);
  }
});

// เส้นทางสำหรับลบประเภทสินค้า
router.delete("/product-types/:id", ...adminAuth, async (req, res, next) => {
  try {
    const r = await database.query(
      'DELETE FROM "pdTypes" WHERE "pdTypeId"=$1 RETURNING *',
      [req.params.id],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "ไม่พบประเภทสินค้านี้" });
    res.json({ message: "ลบประเภทสินค้าสำเร็จ" });
  } catch (e) {
    if (e.code === "23503")
      return res
        .status(409)
        .json({
          message: "ไม่สามารถลบได้เนื่องจากมีสินค้าที่ใช้ประเภทนี้อยู่",
        });
    next(e);
  }
});

export default router;
