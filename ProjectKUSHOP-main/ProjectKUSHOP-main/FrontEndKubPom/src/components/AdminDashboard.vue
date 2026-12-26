<template>
  <div class="container-fluid px-lg-5 py-4">
    <!-- Top Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
      <div>
        <h2 class="fw-bold text-main mb-0">
          <i class="bi bi-speedometer2 text-cyan me-2"></i>ระบบจัดการร้านค้าสำหรับผู้ดูแลระบบ
        </h2>
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn-tech-outline btn-sm text-nowrap" @click="refreshAllData">
          <i class="bi bi-arrow-clockwise"></i> รีเฟรชข้อมูล
        </button>
        <router-link to="/product" class="btn-tech-cyan btn-sm text-nowrap">
          <i class="bi bi-shop"></i> ดูหน้าร้านค้า
        </router-link>
      </div>
    </div>

    <div class="row g-4">
      <!-- Sidebar Navigation -->
      <div class="col-lg-3 col-xl-2">
        <div class="tech-card p-3 sticky-lg-top" style="top: 84px;">
          <div class="small text-muted-tech text-uppercase fw-bold px-2 mb-2">เมนูผู้ดูแลระบบ</div>
          <div class="d-flex flex-column gap-1">
            <button type="button" class="sidebar-btn" :class="{ active: activeTab === 'summary' }"
              @click="activeTab = 'summary'">
              <i class="bi bi-grid-1x2-fill"></i> ภาพรวมระบบ
            </button>
            <button type="button" class="sidebar-btn" :class="{ active: activeTab === 'products' }"
              @click="activeTab = 'products'">
              <i class="bi bi-box-seam-fill"></i> จัดการสินค้า
            </button>
            <button type="button" class="sidebar-btn" :class="{ active: activeTab === 'catalog' }"
              @click="activeTab = 'catalog'">
              <i class="bi bi-tags-fill"></i> แบรนด์ &amp; ประเภทสินค้า
            </button>
            <button type="button" class="sidebar-btn" :class="{ active: activeTab === 'members' }"
              @click="activeTab = 'members'">
              <i class="bi bi-people-fill"></i> จัดการสมาชิก
            </button>
            <button type="button" class="sidebar-btn" :class="{ active: activeTab === 'orders' }"
              @click="clearMemberOrderFilter(); activeTab = 'orders'">
              <i class="bi bi-receipt-cutoff"></i> ประวัติการซื้อทั้งหมด
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content Area -->
      <div class="col-lg-9 col-xl-10">
        <!-- TAB 1: DASHBOARD SUMMARY -->
        <div v-if="activeTab === 'summary'">
          <div class="row g-3 mb-4">
            <div class="col-sm-6 col-xl-3">
              <div class="tech-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="text-muted-tech small">สินค้าทั้งหมดในระบบ</span>
                  <i class="bi bi-box-seam text-cyan fs-4"></i>
                </div>
                <div class="fs-2 fw-bold text-main font-mono mt-1">{{ products.length }}</div>
                <div class="small text-muted-tech">
                  เปิดขาย {{ activeProductCount }} | สินค้าหมด {{ outOfStockCount }}
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="tech-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="text-muted-tech small">สมาชิกทั้งหมด</span>
                  <i class="bi bi-people text-primary-blue fs-4"></i>
                </div>
                <div class="fs-2 fw-bold text-main font-mono mt-1">{{ members.length }}</div>
                <div class="small text-muted-tech">
                  ผู้ดูแลระบบ {{ adminCount }} | สมาชิก {{ members.length - adminCount }}
                </div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="tech-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="text-muted-tech small">คำสั่งซื้อที่ยืนยันแล้ว</span>
                  <i class="bi bi-bag-check text-success-tech fs-4"></i>
                </div>
                <div class="fs-2 fw-bold text-main font-mono mt-1">{{ orders.length }}</div>
                <div class="small text-muted-tech">รายการสั่งซื้อทั้งหมด</div>
              </div>
            </div>

            <div class="col-sm-6 col-xl-3">
              <div class="tech-card p-3">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="text-muted-tech small">ยอดขายรวมทั้งหมด</span>
                  <i class="bi bi-cash-stack text-cyan fs-4"></i>
                </div>
                <div class="fs-3 fw-bold text-cyan font-mono mt-1">
                  {{ formatCurrency(totalRevenue) }} ฿
                </div>
                <div class="small text-muted-tech">คำนวณจากคำสั่งซื้อจริง</div>
              </div>
            </div>
          </div>

          <!-- Recent Orders Table -->
          <div class="tech-card p-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold text-main mb-0">รายการสั่งซื้อล่าสุด</h5>
              <button type="button" class="btn-tech-outline btn-sm" @click="activeTab = 'orders'">
                ดูทั้งหมด <i class="bi bi-arrow-right"></i>
              </button>
            </div>

            <div v-if="orders.length === 0" class="text-center py-4 text-muted-tech">
              ยังไม่มีรายการสั่งซื้อในระบบ
            </div>
            <div v-else class="table-responsive">
              <table class="table-tech">
                <thead>
                  <tr>
                    <th>หมายเลขคำสั่งซื้อ</th>
                    <th>สมาชิกผู้สั่งซื้อ</th>
                    <th>วันที่สั่งซื้อ</th>
                    <th class="text-center">จำนวนรายการ</th>
                    <th class="text-end">ยอดรวม</th>
                    <th class="text-center">ดูรายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ord in orders.slice(0, 6)" :key="ord.orderId">
                    <td class="font-mono text-cyan fw-bold">#{{ ord.orderId }}</td>
                    <td>
                      <div class="fw-semibold text-main">{{ ord.memName || ord.memEmail }}</div>
                      <div class="small text-muted-tech font-mono">{{ ord.memEmail }}</div>
                    </td>
                    <td class="small font-mono">{{ formatDateTime(ord.orderDate, true) }}</td>
                    <td class="text-center font-mono">{{ ord.itemCount || 0 }}</td>
                    <td class="text-end font-mono fw-bold text-main">{{ formatCurrency(ord.totalAmount) }} ฿</td>
                    <td class="text-center">
                      <button type="button" class="btn-tech-cyan btn-sm py-1 px-2" @click="openOrderModal(ord.orderId)">
                        <i class="bi bi-eye"></i> รายละเอียด
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 2: PRODUCTS MANAGEMENT -->
        <div v-if="activeTab === 'products'">
          <!-- Product Form -->
          <div class="tech-card p-4 mb-4">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold text-main mb-0">
                <i class="bi me-2"
                  :class="isEditingProduct ? 'bi-pencil-square text-cyan' : 'bi-plus-circle text-primary-blue'"></i>
                {{ isEditingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่เข้าสู่ระบบ' }}
              </h5>
              <button v-if="isEditingProduct" type="button" class="btn-tech-outline btn-sm" @click="resetProductForm">
                <i class="bi bi-x-lg"></i> ยกเลิกการแก้ไข
              </button>
            </div>

            <form @submit.prevent="saveProduct">
              <div class="row g-3">
                <div class="col-md-3">
                  <label class="form-label small text-muted-tech">รหัสสินค้า *</label>
                  <input v-model.trim="productForm.pdId" type="text" class="form-control font-mono"
                    :disabled="isEditingProduct" required />
                </div>
                <div class="col-md-5">
                  <label class="form-label small text-muted-tech">ชื่อสินค้า *</label>
                  <input v-model.trim="productForm.pdName" type="text" class="form-control" required />
                </div>
                <div class="col-md-2">
                  <label class="form-label small text-muted-tech">ราคา *</label>
                  <input v-model.number="productForm.pdPrice" type="number" step="0.01" min="0"
                    class="form-control font-mono" required />
                </div>
                <div class="col-md-2">
                  <label class="form-label small text-muted-tech">สต็อก *</label>
                  <input v-model.number="productForm.pdStock" type="number" min="0" class="form-control font-mono"
                    required />
                </div>

                <div class="col-md-3">
                  <label class="form-label small text-muted-tech">แบรนด์</label>
                  <select v-model="productForm.brandId" class="form-select">
                    <option value="">-- เลือกแบรนด์ --</option>
                    <option v-for="b in brands" :key="b.brandId" :value="b.brandId">
                      {{ b.brandName }}
                    </option>
                  </select>
                </div>

                <div class="col-md-3">
                  <label class="form-label small text-muted-tech">ประเภทสินค้า</label>
                  <select v-model="productForm.pdTypeId" class="form-select">
                    <option value="">-- เลือกประเภท --</option>
                    <option v-for="t in productTypes" :key="t.pdTypeId" :value="t.pdTypeId">
                      {{ t.pdTypeName }}
                    </option>
                  </select>
                </div>

                <div class="col-md-4">
                  <label class="form-label small text-muted-tech">ไฟล์รูปภาพสินค้า</label>
                  <input ref="productFileInput" type="file" class="form-control"
                    accept="image/jpeg,image/png,image/webp,image/gif" @change="onProductFileChange" />
                </div>

                <div class="col-md-2 d-flex align-items-end">
                  <div class="form-check form-switch mb-2">
                    <input id="pdActiveSwitch" v-model="productForm.pdActive" class="form-check-input"
                      type="checkbox" />
                    <label class="form-check-label small text-main" for="pdActiveSwitch">
                      เปิดจำหน่าย
                    </label>
                  </div>
                </div>

                <div class="col-12">
                  <label class="form-label small text-muted-tech">รายละเอียดสินค้า</label>
                  <textarea v-model.trim="productForm.pdRemark" class="form-control" rows="2"></textarea>
                </div>
              </div>

              <div class="mt-3 d-flex justify-content-end gap-2">
                <button type="submit" class="btn-tech-primary px-4" :disabled="savingProduct">
                  <span v-if="savingProduct" class="spinner-border spinner-border-sm"></span>
                  <i v-else class="bi bi-save"></i>
                  <span>{{ isEditingProduct ? 'บันทึกการแก้ไขสินค้า' : 'เพิ่มสินค้าใหม่' }}</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Products Table -->
          <div class="tech-card p-4">
            <div class="row g-2 align-items-center justify-content-between mb-3">
              <div class="col-md-6">
                <h5 class="fw-bold text-main mb-0">รายการสินค้าทั้งหมด</h5>
              </div>
              <div class="col-md-6">
                <input v-model.trim="productSearch" type="search" class="form-control form-control-sm"
                  placeholder="ค้นหาด้วยรหัส ชื่อ หรือแบรนด์..." />
              </div>
            </div>

            <div class="table-responsive">
              <table class="table-tech">
                <thead>
                  <tr>
                    <th style="width: 75px;">รูปภาพ</th>
                    <th>รหัส</th>
                    <th>ชื่อสินค้า</th>
                    <th>แบรนด์ / ประเภท</th>
                    <th class="text-end">ราคา</th>
                    <th class="text-center">สต็อก</th>
                    <th class="text-center">สถานะ</th>
                    <th class="text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="pd in filteredProducts" :key="pd.pdId">
                    <td>
                      <img :src="getProductImageUrl(pd, imageCacheBust)" :alt="pd.pdName" class="rounded"
                        style="width: 52px; height: 52px; object-fit: contain; background: #202530; padding: 3px;"
                        @error="(e) => handleProductImgError(e, pd)" />
                    </td>
                    <td class="font-mono text-cyan fw-bold">{{ pd.pdId }}</td>
                    <td>
                      <div class="fw-semibold text-main">{{ pd.pdName }}</div>
                    </td>
                    <td>
                      <span class="badge-tech badge-brand me-1">{{ pd.brandName || pd.brandId || '-' }}</span>
                      <span class="badge-tech badge-type">{{ pd.pdTypeName || pd.pdTypeId || '-' }}</span>
                    </td>
                    <td class="text-end font-mono fw-semibold">{{ formatCurrency(pd.pdPrice) }} ฿</td>
                    <td class="text-center font-mono">
                      <span :class="Number(pd.pdStock) > 0 ? 'text-success-tech' : 'text-error-tech fw-bold'">
                        {{ pd.pdStock }}
                      </span>
                    </td>
                    <td class="text-center">
                      <span class="badge-tech" :class="pd.pdActive !== false ? 'badge-stock-ok' : 'badge-inactive'">
                        {{ pd.pdActive !== false ? 'เปิดขาย' : 'ปิดขาย' }}
                      </span>
                    </td>
                    <td class="text-center">
                      <div class="d-flex justify-content-center gap-1">
                        <button type="button" class="btn-tech-cyan btn-sm py-1 px-2" title="แก้ไขสินค้า"
                          @click="startEditProduct(pd)">
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button type="button" class="btn-tech-outline btn-sm py-1 px-2"
                          :title="pd.pdActive !== false ? 'ปิดการจำหน่าย' : 'เปิดการจำหน่าย'"
                          @click="toggleProductActive(pd)">
                          <i class="bi"
                            :class="pd.pdActive !== false ? 'bi-eye-slash text-error-tech' : 'bi-eye text-success-tech'"></i>
                        </button>
                        <button type="button" class="btn-tech-danger btn-sm py-1 px-2" title="ลบสินค้า"
                          @click="handleDeleteProduct(pd)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 3: BRANDS & PRODUCT TYPES -->
        <div v-if="activeTab === 'catalog'" class="row g-4">
          <!-- Brands -->
          <div class="col-md-6">
            <div class="tech-card p-4 h-100">
              <h5 class="fw-bold text-main mb-3">
                <i class="bi bi-award text-primary-blue me-2"></i>จัดการแบรนด์สินค้า
              </h5>
              <form class="row g-2 mb-3" @submit.prevent="createBrand">
                <div class="col-9">
                  <input v-model.trim="newBrandName" type="text" class="form-control form-control-sm" required
                    placeholder="ระบุชื่อแบรนด์ใหม่ เช่น Corsair" />
                </div>
                <div class="col-3">
                  <button type="submit" class="btn-tech-primary btn-sm w-100">
                    <i class="bi bi-plus"></i> เพิ่ม
                  </button>
                </div>
              </form>

              <div class="table-responsive">
                <table class="table-tech">
                  <thead>
                    <tr>
                      <th style="width: 70px;">ลำดับ</th>
                      <th>ชื่อแบรนด์</th>
                      <th class="text-center" style="width: 80px;">ลบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(b, index) in brands" :key="b.brandId">
                      <td class="font-mono text-muted-tech">{{ index + 1 }}</td>
                      <td class="fw-semibold">{{ b.brandName }}</td>
                      <td class="text-center">
                        <button type="button" class="btn-tech-danger btn-sm py-1 px-2" @click="handleDeleteBrand(b)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Product Types -->
          <div class="col-md-6">
            <div class="tech-card p-4 h-100">
              <h5 class="fw-bold text-main mb-3">
                <i class="bi bi-tags text-cyan me-2"></i>จัดการประเภทสินค้า
              </h5>
              <form class="row g-2 mb-3" @submit.prevent="createProductType">
                <div class="col-9">
                  <input v-model.trim="newTypeName" type="text" class="form-control form-control-sm" required
                    placeholder="ระบุชื่อประเภทสินค้าใหม่ เช่น Gaming Gear" />
                </div>
                <div class="col-3">
                  <button type="submit" class="btn-tech-primary btn-sm w-100">
                    <i class="bi bi-plus"></i> เพิ่ม
                  </button>
                </div>
              </form>

              <div class="table-responsive">
                <table class="table-tech">
                  <thead>
                    <tr>
                      <th style="width: 70px;">ลำดับ</th>
                      <th>ชื่อประเภทสินค้า</th>
                      <th class="text-center" style="width: 80px;">ลบ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(t, index) in productTypes" :key="t.pdTypeId">
                      <td class="font-mono text-muted-tech">{{ index + 1 }}</td>
                      <td class="fw-semibold">{{ t.pdTypeName }}</td>
                      <td class="text-center">
                        <button type="button" class="btn-tech-danger btn-sm py-1 px-2"
                          @click="handleDeleteProductType(t)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: MEMBERS MANAGEMENT -->
        <div v-if="activeTab === 'members'">
          <div class="tech-card p-4">
            <div class="row g-3 align-items-center justify-content-between mb-3">
              <div class="col-md-4">
                <h5 class="fw-bold text-main mb-0">รายชื่อสมาชิกทั้งหมด</h5>
              </div>
              <div class="col-md-4">
                <input v-model.trim="memberSearch" type="search" class="form-control form-control-sm"
                  placeholder="ค้นหาด้วยชื่อ หรืออีเมล..." />
              </div>
              <div class="col-md-4 d-flex gap-2">
                <select v-model="memberRoleFilter" class="form-select form-select-sm">
                  <option value="">ทุกบทบาท</option>
                  <option value="1">ผู้ดูแลระบบ</option>
                  <option value="2">สมาชิกทั่วไป</option>
                </select>
                <select v-model="memberStatusFilter" class="form-select form-select-sm">
                  <option value="">ทุกสถานะ</option>
                  <option value="active">เปิดใช้งาน</option>
                  <option value="suspended">ระงับบัญชี</option>
                </select>
              </div>
            </div>

            <div class="table-responsive">
              <table class="table-tech">
                <thead>
                  <tr>
                    <th>ชื่อผู้ใช้</th>
                    <th>อีเมล</th>
                    <th class="text-center">บทบาท</th>
                    <th class="text-center">สถานะ</th>
                    <th>วันที่สมัคร</th>
                    <th class="text-center">การจัดการสิทธิ์ / สถานะ / ประวัติซื้อ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="m in filteredMembers" :key="m.memEmail">
                    <td class="fw-semibold text-main">{{ m.memName }}</td>
                    <td class="font-mono small text-cyan">{{ m.memEmail }}</td>
                    <td class="text-center">
                      <span class="badge-tech" :class="Number(m.dutyId) === 1 ? 'badge-type' : 'badge-brand'">
                        {{ Number(m.dutyId) === 1 ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป' }}
                      </span>
                    </td>
                    <td class="text-center">
                      <span class="badge-tech" :class="m.memStatus === 'active' ? 'badge-stock-ok' : 'badge-stock-out'">
                        {{ m.memStatus }}
                      </span>
                    </td>
                    <td class="small font-mono text-muted-tech">{{ formatDateTime(m.createdAt) }}</td>
                    <td class="text-center">
                      <div class="d-flex flex-wrap justify-content-center gap-1">
                        <button type="button" class="btn-tech-outline btn-sm py-1 px-2"
                          :disabled="m.memEmail.toLowerCase() === authStore.memEmail?.toLowerCase()"
                          title="สลับสิทธิ์ Admin / Member" @click="toggleMemberRole(m)">
                          <i class="bi bi-shield-check"></i>
                          {{ Number(m.dutyId) === 1 ? 'ปรับเป็นสมาชิก' : 'ตั้งเป็นผู้ดูแลระบบ' }}
                        </button>

                        <button type="button" class="btn-sm py-1 px-2"
                          :class="m.memStatus === 'active' ? 'btn-tech-danger' : 'btn-tech-primary'"
                          :disabled="m.memEmail.toLowerCase() === authStore.memEmail?.toLowerCase()"
                          @click="toggleMemberStatus(m)">
                          <i class="bi" :class="m.memStatus === 'active' ? 'bi-slash-circle' : 'bi-check-circle'"></i>
                          {{ m.memStatus === 'active' ? 'ระงับบัญชี' : 'ปลดระงับ' }}
                        </button>

                        <button type="button" class="btn-tech-cyan btn-sm py-1 px-2" @click="viewMemberOrders(m)">
                          <i class="bi bi-receipt"></i> ดูประวัติการซื้อ
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- TAB 5: ALL ORDERS & MEMBER-SPECIFIC ORDERS -->
        <div v-if="activeTab === 'orders'">
          <div class="tech-card p-4">
            <div class="row g-3 align-items-center justify-content-between mb-3">
              <div class="col-md-6">
                <h5 class="fw-bold text-main mb-0">
                  ประวัติการสั่งซื้อทั้งหมด
                  <span v-if="orderMemberFilter" class="text-cyan font-mono ms-1">
                    ของ {{ orderMemberFilter }}
                  </span>
                </h5>
              </div>
              <div class="col-md-6 d-flex gap-2">
                <input v-model.trim="orderSearch" type="search" class="form-control form-control-sm"
                  placeholder="ค้นหาด้วยหมายเลขคำสั่งซื้อ หรืออีเมลสมาชิก..." />
                <button v-if="orderMemberFilter" type="button" class="btn-tech-outline btn-sm text-nowrap"
                  @click="clearMemberOrderFilter">
                  แสดงทุกคน
                </button>
              </div>
            </div>

            <div v-if="filteredOrders.length === 0" class="text-center py-5 text-muted-tech">
              ไม่พบรายการคำสั่งซื้อที่ตรงกับเงื่อนไข
            </div>

            <div v-else class="table-responsive">
              <table class="table-tech">
                <thead>
                  <tr>
                    <th>หมายเลขคำสั่งซื้อ</th>
                    <th>ผู้ซื้อ</th>
                    <th>วันที่สั่งซื้อ</th>
                    <th class="text-center">จำนวนรายการ</th>
                    <th class="text-end">ยอดรวมสุทธิ</th>
                    <th class="text-center">สถานะ</th>
                    <th class="text-center">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ord in filteredOrders" :key="ord.orderId">
                    <td class="font-mono text-cyan fw-bold">#{{ ord.orderId }}</td>
                    <td>
                      <div class="fw-semibold text-main">{{ ord.memName || '-' }}</div>
                      <div class="small text-muted-tech font-mono">{{ ord.memEmail }}</div>
                    </td>
                    <td class="small font-mono">{{ formatDateTime(ord.orderDate, true) }}</td>
                    <td class="text-center font-mono">{{ ord.itemCount || 0 }}</td>
                    <td class="text-end font-mono fw-bold text-cyan">{{ formatCurrency(ord.totalAmount) }} ฿</td>
                    <td class="text-center">
                      <span class="badge-tech badge-stock-ok">{{ ord.orderStatus || 'confirmed' }}</span>
                    </td>
                    <td class="text-center">
                      <button type="button" class="btn-tech-cyan btn-sm py-1 px-2" @click="openOrderModal(ord.orderId)">
                        <i class="bi bi-eye"></i> ดูรายการสินค้า
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Order Detail Modal -->
    <div v-if="modalOrder" class="modal-backdrop-tech" @click.self="modalOrder = null">
      <div class="tech-card p-4 shadow-lg modal-order-box">
        <div class="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom"
          style="border-color: #2B303B !important;">
          <div>
            <h5 class="fw-bold text-main font-mono mb-0">คำสั่งซื้อ #{{ modalOrder.order.orderId }}</h5>
            <div class="small text-muted-tech">
              ผู้ซื้อ: {{ modalOrder.order.memEmail }} | วันที่: {{ formatDateTime(modalOrder.order.orderDate, true) }}
            </div>
          </div>
          <button type="button" class="btn-close btn-close-white" @click="modalOrder = null"></button>
        </div>

        <div class="table-responsive mb-3">
          <table class="table-tech">
            <thead>
              <tr>
                <th>ชื่อสินค้า</th>
                <th class="text-end">ราคาต่อหน่วย</th>
                <th class="text-center">จำนวน</th>
                <th class="text-end">รวมเป็นเงิน</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in modalOrder.items" :key="item.orderItemId || item.pdId">
                <td class="fw-semibold text-main">{{ item.pdName }}</td>
                <td class="text-end font-mono">{{ formatCurrency(item.unitPrice) }} ฿</td>
                <td class="text-center font-mono">{{ item.qty }}</td>
                <td class="text-end font-mono fw-bold text-cyan">
                  {{ formatCurrency(Number(item.unitPrice) * Number(item.qty)) }} ฿
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="d-flex justify-content-between align-items-center pt-2">
          <span class="text-muted-tech">ยอดรวมคำสั่งซื้อทั้งสิ้น</span>
          <span class="fs-4 fw-bold text-cyan font-mono">
            {{ formatCurrency(modalOrder.order.totalAmount) }} บาท
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import api, { getProductImageUrl, handleProductImgError, formatCurrency, formatDateTime } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'

const route = useRoute()
const authStore = useAuthStore()
const uiStore = useUiStore()

const activeTab = ref('summary')

const products = ref([])
const brands = ref([])
const productTypes = ref([])
const members = ref([])
const orders = ref([])

const imageCacheBust = ref(Date.now())

// Product Form State
const isEditingProduct = ref(false)
const savingProduct = ref(false)
const productFile = ref(null)
const productFileInput = ref(null)
const productSearch = ref('')
const productForm = ref({
  pdId: '',
  pdName: '',
  pdPrice: 0,
  pdStock: 0,
  brandId: '',
  pdTypeId: '',
  pdRemark: '',
  pdActive: true,
})

// Brand & Type Form State
const newBrandName = ref('')
const newTypeName = ref('')

// Member Filter State
const memberSearch = ref('')
const memberRoleFilter = ref('')
const memberStatusFilter = ref('')

// Order Filter & Modal State
const orderSearch = ref('')
const orderMemberFilter = ref('')
const modalOrder = ref(null)

// Computed Metrics
const activeProductCount = computed(() => products.value.filter((p) => p.pdActive !== false).length)
const outOfStockCount = computed(() => products.value.filter((p) => Number(p.pdStock) <= 0).length)
const adminCount = computed(() => members.value.filter((m) => Number(m.dutyId) === 1).length)
const totalRevenue = computed(() =>
  orders.value.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0)
)

const filteredProducts = computed(() => {
  const q = productSearch.value.toLowerCase()
  if (!q) return products.value
  return products.value.filter(
    (p) =>
      String(p.pdId).toLowerCase().includes(q) ||
      String(p.pdName).toLowerCase().includes(q) ||
      String(p.brandName || '').toLowerCase().includes(q)
  )
})

const filteredMembers = computed(() => {
  return members.value.filter((m) => {
    const q = memberSearch.value.toLowerCase()
    const matchSearch =
      !q ||
      String(m.memEmail).toLowerCase().includes(q) ||
      String(m.memName).toLowerCase().includes(q)
    const matchRole = !memberRoleFilter.value || String(m.dutyId) === memberRoleFilter.value
    const matchStatus = !memberStatusFilter.value || m.memStatus === memberStatusFilter.value
    return matchSearch && matchRole && matchStatus
  })
})

const filteredOrders = computed(() => {
  const q = orderSearch.value.toLowerCase()
  return orders.value.filter((o) => {
    if (!q) return true
    return (
      String(o.orderId).toLowerCase().includes(q) ||
      String(o.memEmail).toLowerCase().includes(q) ||
      String(o.memName || '').toLowerCase().includes(q)
    )
  })
})

// Data Loaders
const loadProducts = async () => {
  const res = await api.get('/admin/products', { params: { includeInactive: 'true', limit: 100 } })
  products.value = Array.isArray(res.data) ? res.data : res.data?.data || []
}

const loadCatalog = async () => {
  const [bRes, tRes] = await Promise.all([api.get('/brands'), api.get('/product-types')])
  brands.value = Array.isArray(bRes.data) ? bRes.data : []
  productTypes.value = Array.isArray(tRes.data) ? tRes.data : []
}

const loadMembers = async () => {
  const res = await api.get('/members')
  members.value = Array.isArray(res.data) ? res.data : []
}

const loadOrders = async (email = '') => {
  const url = email ? `/members/${encodeURIComponent(email)}/orders` : '/admin/orders'
  const res = await api.get(url)
  orders.value = Array.isArray(res.data) ? res.data : []
}

const refreshAllData = async () => {
  try {
    await Promise.all([loadProducts(), loadCatalog(), loadMembers(), loadOrders(orderMemberFilter.value)])
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'โหลดข้อมูลบางส่วนไม่สำเร็จ', 'error')
  }
}

// Product Handlers
const onProductFileChange = (e) => {
  productFile.value = e.target.files[0] || null
}

const resetProductForm = () => {
  isEditingProduct.value = false
  productFile.value = null
  if (productFileInput.value) productFileInput.value.value = ''
  productForm.value = {
    pdId: '',
    pdName: '',
    pdPrice: 0,
    pdStock: 0,
    brandId: '',
    pdTypeId: '',
    pdRemark: '',
    pdActive: true,
  }
}

const startEditProduct = (pd) => {
  isEditingProduct.value = true
  productFile.value = null
  if (productFileInput.value) productFileInput.value.value = ''
  productForm.value = {
    pdId: pd.pdId,
    pdName: pd.pdName,
    pdPrice: Number(pd.pdPrice),
    pdStock: Number(pd.pdStock ?? 0),
    brandId: pd.brandId || '',
    pdTypeId: pd.pdTypeId || '',
    pdRemark: pd.pdRemark || '',
    pdActive: pd.pdActive !== false,
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const saveProduct = async () => {
  savingProduct.value = true
  try {
    const targetId = productForm.value.pdId
    if (isEditingProduct.value) {
      await api.put(`/products/${encodeURIComponent(targetId)}`, productForm.value)
    } else {
      await api.post('/products', productForm.value)
    }

    if (productFile.value) {
      const fd = new FormData()
      fd.append('file', productFile.value)
      await api.post(`/products/${encodeURIComponent(targetId)}/image`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      imageCacheBust.value = Date.now()
    }

    uiStore.showToast(
      isEditingProduct.value ? 'บันทึกการแก้ไขสินค้าเรียบร้อยแล้ว' : 'เพิ่มสินค้าใหม่เรียบร้อยแล้ว',
      'success'
    )
    resetProductForm()
    await loadProducts()
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถบันทึกข้อมูลสินค้าได้', 'error')
  } finally {
    savingProduct.value = false
  }
}

const toggleProductActive = async (pd) => {
  const nextActive = pd.pdActive === false
  try {
    await api.put(`/products/${encodeURIComponent(pd.pdId)}`, {
      pdName: pd.pdName,
      pdPrice: Number(pd.pdPrice),
      pdRemark: pd.pdRemark,
      pdTypeId: pd.pdTypeId,
      brandId: pd.brandId,
      pdStock: Number(pd.pdStock),
      pdActive: nextActive,
    })
    uiStore.showToast(
      `${nextActive ? 'เปิดจำหน่าย' : 'ปิดจำหน่าย'} "${pd.pdName}" แล้ว`,
      'info'
    )
    await loadProducts()
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเปลี่ยนสถานะสินค้าได้', 'error')
  }
}

const handleDeleteProduct = async (pd) => {
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันลบสินค้า',
    message: `ต้องการลบสินค้า "${pd.pdName}" (${pd.pdId}) ใช่หรือไม่?`,
    confirmText: 'ลบ',
    cancelText: 'ยกเลิก',
    variant: 'danger',
  })
  if (!confirmed) return
  try {
    const res = await api.delete(`/products/${encodeURIComponent(pd.pdId)}`)
    if (isEditingProduct.value && String(productForm.value.pdId) === String(pd.pdId)) {
      resetProductForm()
    }
    uiStore.showToast(res.data?.message || 'ลบสินค้าเรียบร้อยแล้ว', 'info')
    await loadProducts()
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถลบสินค้าได้', 'error')
  }
}

// Brand & Product Type Handlers
const createBrand = async () => {
  if (!newBrandName.value) return
  try {
    await api.post('/brands', {
      brandName: newBrandName.value,
    })
    newBrandName.value = ''
    await loadCatalog()
    uiStore.showToast('เพิ่มแบรนด์สินค้าเรียบร้อยแล้ว', 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเพิ่มแบรนด์ได้', 'error')
  }
}

const handleDeleteBrand = async (b) => {
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันลบแบรนด์สินค้า',
    message: `ต้องการลบแบรนด์ "${b.brandName}" ใช่หรือไม่?`,
    confirmText: 'ลบ',
    cancelText: 'ยกเลิก',
    variant: 'danger',
  })
  if (!confirmed) return
  try {
    await api.delete(`/brands/${b.brandId}`)
    await loadCatalog()
    uiStore.showToast('ลบแบรนด์สินค้าเรียบร้อยแล้ว', 'info')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถลบแบรนด์ได้', 'error')
  }
}

const createProductType = async () => {
  if (!newTypeName.value) return
  try {
    await api.post('/product-types', {
      pdTypeName: newTypeName.value,
    })
    newTypeName.value = ''
    await loadCatalog()
    uiStore.showToast('เพิ่มประเภทสินค้าเรียบร้อยแล้ว', 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเพิ่มประเภทสินค้าได้', 'error')
  }
}

const handleDeleteProductType = async (t) => {
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันลบประเภทสินค้า',
    message: `ต้องการลบประเภทสินค้า "${t.pdTypeName}" ใช่หรือไม่?`,
    confirmText: 'ลบ',
    cancelText: 'ยกเลิก',
    variant: 'danger',
  })
  if (!confirmed) return
  try {
    await api.delete(`/product-types/${t.pdTypeId}`)
    await loadCatalog()
    uiStore.showToast('ลบประเภทสินค้าเรียบร้อยแล้ว', 'info')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถลบประเภทสินค้าได้', 'error')
  }
}

// Member Handlers
const toggleMemberStatus = async (m) => {
  const nextStatus = m.memStatus === 'active' ? 'suspended' : 'active'
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันการเปลี่ยนสถานะ',
    message: `ต้องการเปลี่ยนสถานะของ ${m.memEmail} เป็น "${nextStatus}" ใช่หรือไม่?`,
    confirmText: 'ยืนยัน',
    cancelText: 'ยกเลิก',
    variant: nextStatus === 'suspended' ? 'danger' : 'primary',
  })
  if (!confirmed) return

  try {
    await api.patch(`/members/${encodeURIComponent(m.memEmail)}/status`, { memStatus: nextStatus })
    await loadMembers()
    uiStore.showToast(`อัปเดตสถานะของ ${m.memEmail} เป็น ${nextStatus}`, 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเปลี่ยนสถานะสมาชิกได้', 'error')
  }
}

const toggleMemberRole = async (m) => {
  const nextDuty = Number(m.dutyId) === 1 ? 2 : 1
  const roleLabel = nextDuty === 1 ? 'ผู้ดูแลระบบ' : 'สมาชิกทั่วไป'
  const confirmed = await uiStore.askConfirm({
    title: 'ยืนยันการเปลี่ยนสิทธิ์',
    message: `ต้องการเปลี่ยนสิทธิ์ของ ${m.memEmail} เป็น "${roleLabel}" ใช่หรือไม่?`,
    confirmText: 'ยืนยัน',
    cancelText: 'ยกเลิก',
    variant: 'primary',
  })
  if (!confirmed) return

  try {
    await api.patch(`/members/${encodeURIComponent(m.memEmail)}/role`, { dutyId: nextDuty })
    await loadMembers()
    uiStore.showToast(`เปลี่ยนสิทธิ์ของ ${m.memEmail} เป็น ${roleLabel} แล้ว`, 'success')
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเปลี่ยนสิทธิ์ได้', 'error')
  }
}

const viewMemberOrders = async (m) => {
  orderMemberFilter.value = m.memEmail
  activeTab.value = 'orders'
  await loadOrders(m.memEmail)
}

const clearMemberOrderFilter = async () => {
  orderMemberFilter.value = ''
  await loadOrders('')
}

const openOrderModal = async (orderId) => {
  try {
    const res = await api.get(`/orders/${encodeURIComponent(orderId)}`)
    modalOrder.value = res.data
  } catch (err) {
    uiStore.showToast(err.response?.data?.message || 'ไม่สามารถเปิดรายละเอียดคำสั่งซื้อได้', 'error')
  }
}

onMounted(async () => {
  await refreshAllData()
  if (route.query.tab) {
    activeTab.value = String(route.query.tab)
  }
  if (route.query.editId) {
    const found = products.value.find((p) => String(p.pdId) === String(route.query.editId))
    if (found) {
      activeTab.value = 'products'
      startEditProduct(found)
    }
  }
})
</script>

<style scoped>
.sidebar-btn {
  background: transparent;
  border: 1px solid transparent;
  color: #9CA3AF;
  text-align: left;
  padding: 0.65rem 0.9rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.sidebar-btn:hover {
  background-color: #202530;
  color: #F5F7FA;
}

.sidebar-btn.active {
  background-color: rgba(0, 194, 255, 0.12);
  border-color: rgba(0, 194, 255, 0.35);
  color: #00C2FF;
  font-weight: 600;
}

.modal-backdrop-tech {
  position: fixed;
  inset: 0;
  background-color: rgba(15, 17, 21, 0.8);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2050;
  padding: 1rem;
}

.modal-order-box {
  width: 100%;
  max-width: 780px;
  max-height: 90vh;
  overflow-y: auto;
}
</style>
