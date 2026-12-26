# KUSHOP TECH — Technology E-Commerce Frontend (Dark Theme)

ระบบ Frontend สำหรับเว็บไซต์ **Technology E-Commerce** พัฒนาต่อยอดจากโครงสร้างโปรเจกต์เดิม (Vue 3 + Vite + Pinia + Vue Router + Axios + Bootstrap 5) ออกแบบ UI/UX ในรูปแบบ **Dark Theme** และเชื่อมต่อกับ Node.js + Express + PostgreSQL REST API จริง 100%

---

## 1. ความต้องการของระบบ (Prerequisites)
- **Node.js** เวอร์ชัน 20 หรือ 22 ขึ้นไป
- **Backend API** (`Technology_Ecommerce_Backend_Updated`) รันอยู่ที่พอร์ต `3000` (หรือตามที่ตั้งค่าใน `.env`)
- **PostgreSQL** มีฐานข้อมูล `tech_ecommerce` พร้อมตารางครบถ้วน

---

## 2. ขั้นตอนการติดตั้งและรันโปรเจกต์ใน Terminal

1. เปิด Terminal และเข้าไปที่โฟลเดอร์ของโปรเจกต์ Frontend ที่แตกไฟล์แล้ว:
   ```bash
   cd FrontEnd
   ```

2. คัดลอกไฟล์ `.env.example` เป็น `.env` (หรือใช้ค่าเริ่มต้น `http://localhost:3000`):
   ```bash
   cp .env.example .env
   ```
   *(สำหรับ Windows PowerShell ใช้คำสั่ง `copy .env.example .env`)*

3. ติดตั้งไลบรารีทั้งหมด:
   ```bash
   npm install
   ```

4. รันเซิร์ฟเวอร์สำหรับพัฒนา (Development Server):
   ```bash
   npm run dev
   ```
   เปิดเบราว์เซอร์ไปที่ `http://localhost:5173`

5. สำหรับการ Build เพื่อใช้งานจริง (Production Build):
   ```bash
   npm run build
   npm run preview
   ```
