// File: js/auth.js

document.addEventListener("DOMContentLoaded", function() {
    
    // 1. Xác định trang hiện tại đang mở
    const path = window.location.pathname;
    const currentPage = path.substring(path.lastIndexOf('/') + 1).split('?')[0];
    
    // 2. Danh sách các trang KHÔNG cần đăng nhập
    const publicPages = ["login.html", "register.html"];
    
    // 3. Nếu đang ở trang nội bộ (index, projects, chat, tasks...)
    if (!publicPages.includes(currentPage) && currentPage !== "") {
        
        const db = typeof getDB === "function" ? getDB() : null;
        
        // Nếu chưa đăng nhập -> Đá ra trang login
        if (!db || !db.currentUser) {
            alert("⚠️ Bạn chưa đăng nhập! Đang chuyển hướng về trang Đăng nhập.");
            window.location.href = "login.html";
        }
        else {
            // Nếu đã đăng nhập -> Hiển thị tên và quyền lên màn hình
            document.querySelectorAll(".user-name-display").forEach(el => el.innerText = db.currentUser.name);
            document.querySelectorAll(".user-role-display").forEach(el => el.innerText = db.currentUser.role === 'manager' ? 'Quản lý dự án' : 'Nhân viên');
            document.querySelectorAll(".user-avatar-display").forEach(el => el.innerText = db.currentUser.name.substring(0, 2).toUpperCase());
            
            // Lưu quyền vào biến toàn cục
            window.userRole = db.currentUser.role;
            
            // Nếu là nhân viên, ẩn tất cả các nút của Quản lý (class="manager-only")
            if (db.currentUser.role === 'member') {
                document.querySelectorAll(".manager-only").forEach(el => el.style.display = "none");
            }
        }
    }
});

// Hàm đăng xuất
window.logout = function() {
    const db = typeof getDB === "function" ? getDB() : null;
    if (db) {
        db.currentUser = null;
        saveDB(db);
    }
    window.location.href = "login.html";
}