/**
 * PM SYSTEM - AUTOMATIC RENDER ENGINE
 * TỰ ĐỘNG HÓA GIAO DIỆN DỰA TRÊN DỮ LIỆU
 */

document.addEventListener("DOMContentLoaded", function() {
  const path = window.location.pathname;
  const page = path.substring(path.lastIndexOf('/') + 1);
  
  // 1. LUÔN LUÔN CẬP NHẬT THÔNG TIN USER Ở SIDEBAR (Nếu có)
  updateSidebarUserInfo();
  
  // 2. TỰ ĐỘNG NHẬN DIỆN TRANG ĐỂ RENDER
  if (page === "index.html" || page === "") {
    renderDashboard();
  } else if (page === "projects.html") {
    renderProjectsPage();
  } else if (page === "detail.html") {
    const urlParams = new URLSearchParams(window.location.search);
    const pId = urlParams.get('id');
    if (pId) renderProjectDetail(pId);
  }
});

// ==========================================
// CÁC HÀM VẼ CHI TIẾT
// ==========================================

// --- Vẽ Dashboard (Trang chủ) ---
function renderDashboard() {
  const db = getDB();
  if (!db) return;
  
  // Cập nhật con số thống kê
  const statTotal = document.getElementById("statTotalProjects");
  if (statTotal) statTotal.innerText = db.projects.length;
  
  // Vẽ 3 dự án mới nhất
  const listContainer = document.getElementById("dynamicProjectList");
  if (listContainer) {
    const top3 = db.projects.slice(-3).reverse();
    listContainer.innerHTML = top3.map(p => `
            <div class="d-flex justify-content-between align-items-center py-2 border-bottom animate-fade-up">
                <div class="truncate pe-2">
                    <strong class="d-block text-dark fs-6">${p.name}</strong>
                    <small class="text-muted">Trạng thái: ${p.status}</small>
                </div>
                <a href="detail.html?id=${p.id}" class="btn btn-sm btn-light border px-3">Mở</a>
            </div>
        `).join('') || '<p class="text-muted small p-3 text-center">Chưa có dự án.</p>';
  }
}

// --- Vẽ Trang Danh sách Dự án (projects.html) ---
function renderProjectsPage() {
  const grid = document.getElementById("projectsGrid");
  if (!grid) return;
  
  const projects = ProjectManager.getAll();
  grid.innerHTML = projects.slice().reverse().map(p => {
    const statusBadge = p.status === 'Completed' ? 'bg-success' : (p.status === 'In Progress' ? 'bg-primary' : 'bg-secondary');
    return `
            <div class="col-12 col-md-6 col-xl-4 animate-fade-up">
                <div class="card card-hover-effect h-100 p-4">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="fw-bold text-dark m-0">${p.name}</h5>
                        <span class="badge ${statusBadge} px-2 py-1">${p.status}</span>
                    </div>
                    <p class="text-muted small mb-3 flex-grow-1 text-truncate-2">${p.desc}</p>
                    <div class="progress mb-3" style="height: 6px;">
                        <div class="progress-bar" style="width: ${p.progress}%"></div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center border-top pt-3">
                        <small class="text-muted"><i class="far fa-calendar-alt me-1"></i> ${p.deadline}</small>
                        <div class="d-flex gap-2">
                            <a href="detail.html?id=${p.id}" class="btn btn-sm btn-light border">Mở</a>
                            <button class="btn btn-sm btn-light border text-danger manager-only" onclick="handleDeleteProject(${p.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
  }).join('');
  
  // Sau khi vẽ xong, gọi auth.js để ẩn các nút manager-only nếu cần
  if (window.userRole === 'member') {
    document.querySelectorAll(".manager-only").forEach(el => el.style.display = "none");
  }
}

// --- Vẽ Chi tiết Dự án & Kanban (detail.html) ---
function renderProjectDetail(id) {
  const project = ProjectManager.getById(id);
  if (!project) return;
  
  document.getElementById("projectNameDisplay").innerText = project.name;
  document.getElementById("projectDescDisplay").innerText = project.desc;
  
  // Vẽ Task vào các cột Kanban
  const tasks = TaskManager.getByProject(id);
  const columns = ['todo', 'inprogress', 'done'];
  
  columns.forEach(status => {
    const col = document.querySelector(`.kanban-col[data-status="${status}"]`);
    if (!col) return;
    
    const tasksInCol = tasks.filter(t => t.status === status);
    const listArea = col.querySelector(".task-list-area") || col; // Tìm vùng chứa task
    
    listArea.innerHTML = tasksInCol.map(t => `
            <div class="kanban-task p-3 mb-2 bg-white shadow-sm rounded-3 border" draggable="true" data-id="${t.id}">
                <div class="d-flex justify-content-between mb-2">
                    <strong class="small text-dark">${t.name}</strong>
                    <span class="badge bg-light text-dark border small" style="font-size: 0.6rem;">${t.priority}</span>
                </div>
                <div class="text-muted" style="font-size: 0.7rem;">Assigned to: ${t.assigneeId}</div>
            </div>
        `).join('');
  });
}

// --- Cập nhật Sidebar ---
function updateSidebarUserInfo() {
  const db = getDB();
  if (db && db.currentUser) {
    document.querySelectorAll(".user-name-display").forEach(el => el.innerText = db.currentUser.name);
    document.querySelectorAll(".user-role-display").forEach(el => el.innerText = db.currentUser.role === 'manager' ? 'Quản lý' : 'Nhân viên');
    document.querySelectorAll(".user-avatar-display").forEach(el => el.innerText = db.currentUser.name.substring(0, 2).toUpperCase());
  }
}

// Hàm xử lý xóa dự án (Dùng Global để HTML gọi được)
window.handleDeleteProject = function(id) {
  if (confirm("Bạn có chắc chắn muốn xóa dự án này? mọi công việc liên quan sẽ mất!")) {
    ProjectManager.delete(id);
    renderProjectsPage();
  }
}