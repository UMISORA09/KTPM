// File: js/dashboard.js
document.addEventListener("DOMContentLoaded", function() {
    
    // 1. RENDER DỮ LIỆU TỪ DB ẢO RA TRANG CHỦ
    const projectListContainer = document.getElementById("dynamicProjectList");
    
    window.renderDashboardProjects = function() {
        if(!projectListContainer) return;
        const db = getDB();
        projectListContainer.innerHTML = ""; 
        
        // Cập nhật số liệu thống kê
        const totalProjectsEl = document.getElementById("statTotalProjects");
        if(totalProjectsEl) totalProjectsEl.innerText = db.projects.length;

        // In danh sách dự án
        db.projects.slice().reverse().forEach(p => { // Đảo ngược để dự án mới lên đầu
            const html = `
                <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div class="truncate">
                        <strong class="d-block text-dark fs-6">${p.name}</strong>
                        <small class="text-muted">PM: ${p.pm} | ${p.method}</small>
                    </div>
                    <a href="detail.html?id=${p.id}" class="btn btn-sm btn-light border px-3">Mở</a>
                </div>
            `;
            projectListContainer.insertAdjacentHTML('beforeend', html);
        });
    }

    renderDashboardProjects();

    // 2. CHỨC NĂNG TẠO DỰ ÁN MỚI
    const btnSaveProject = document.getElementById("btnSaveProject");
    if (btnSaveProject) {
        btnSaveProject.addEventListener("click", function() {
            const name = document.getElementById("newProjectName").value;
            const desc = document.getElementById("newProjectDesc").value;
            
            if (!name.trim()) { alert("Vui lòng nhập tên dự án!"); return; }
            
            const db = getDB();
            const newProject = {
                id: Date.now(),
                name: name,
                desc: desc,
                status: "Planning",
                pm: "Xuân Hòa", 
                date: "Chưa cập nhật",
                method: "Agile"
            };
            db.projects.push(newProject);
            saveDB(db); 
            
            renderDashboardProjects(); // Cập nhật lại UI trang chủ
            if(typeof renderProjectsPage === 'function') renderProjectsPage(); // Cập nhật UI trang projects (nếu đang đứng ở đó)
            
            const modalEl = document.getElementById('createProjectModal');
            bootstrap.Modal.getInstance(modalEl).hide();
            document.getElementById("newProjectName").value = "";
            document.getElementById("newProjectDesc").value = "";
        });
    }

// 3. KÉO THẢ KANBAN (PHÂN QUYỀN)
    const tasks = document.querySelectorAll(".kanban-task");
    const columns = document.querySelectorAll(".kanban-col.drag-zone");
    let draggedTask = null;

    // Kiểm tra quyền: Chỉ Manager mới được kéo thả
    if (window.userRole === 'manager') {
        tasks.forEach(task => {
            task.setAttribute('draggable', 'true');
            task.style.cursor = 'grab';
            
            task.addEventListener("dragstart", function() { draggedTask = task; setTimeout(() => this.classList.add("dragging"), 0); });
            task.addEventListener("dragend", function() { draggedTask = null; this.classList.remove("dragging"); });
        });

        columns.forEach(col => {
            col.addEventListener("dragover", function(e) { e.preventDefault(); this.style.backgroundColor = "#eef2ff"; });
            col.addEventListener("dragleave", function() { this.style.backgroundColor = ""; });
            col.addEventListener("drop", function(e) {
                e.preventDefault();
                this.style.backgroundColor = ""; 
                if (draggedTask) this.appendChild(draggedTask);
            });
        });
    } else {
        // Nếu là Member, tắt tính năng kéo thả
        tasks.forEach(task => {
            task.removeAttribute('draggable');
            task.style.cursor = 'default';
        });
    }
});