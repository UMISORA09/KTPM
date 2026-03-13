/**
 * PM SYSTEM - CORE STORAGE ENGINE (LocalStorage Based)
 * HỆ THỐNG QUẢN LÝ DỮ LIỆU TẬP TRUNG
 */

// 1. DỮ LIỆU KHỞI TẠO MẶC ĐỊNH (Sẽ chạy nếu người dùng mở web lần đầu)
const INITIAL_DATABASE = {
    // Danh sách người dùng
    users: [
        { id: 101, name: "Xuân Hòa (PM)", email: "admin@gmail.com", password: "123", role: "manager", avatar: "XH" },
        { id: 102, name: "Nhân viên A", email: "nhanvien@gmail.com", password: "123", role: "member", avatar: "NA" },
        { id: 103, name: "Designer B", email: "designer@gmail.com", password: "123", role: "member", avatar: "DB" }
    ],
    
    // Người dùng đang đăng nhập hiện tại
    currentUser: null,

    // Danh sách dự án
    projects: [
        { 
            id: 1, 
            name: "Website Bán Hàng", 
            desc: "Xây dựng hệ thống thương mại điện tử tích hợp thanh toán Momo và quản lý kho.", 
            status: "In Progress", 
            pmId: 101, 
            deadline: "2026-12-31", 
            method: "Agile",
            progress: 65
        },
        { 
            id: 2, 
            name: "Ứng dụng Nội bộ", 
            desc: "Phần mềm quản lý nhân sự, chấm công và tính lương cho doanh nghiệp.", 
            status: "Planning", 
            pmId: 101, 
            deadline: "2026-06-15", 
            method: "Scrum",
            progress: 20
        }
    ],

    // Danh sách công việc (Tasks)
    tasks: [
        { id: 1001, projectId: 1, name: "Thiết kế Database SQL", assigneeId: 102, priority: "High", status: "done" },
        { id: 1002, projectId: 1, name: "Viết API Login/Auth", assigneeId: 102, priority: "Normal", status: "inprogress" },
        { id: 1003, projectId: 1, name: "Cắt giao diện Figma", assigneeId: 103, priority: "High", status: "todo" },
        { id: 1004, projectId: 2, name: "Lấy yêu cầu khách hàng", assigneeId: 101, priority: "High", status: "done" }
    ],

    // Lịch sử tin nhắn Chat
    messages: [
        { id: 5001, projectId: 1, senderId: 101, content: "Chào mọi người, dự án Website bắt đầu code nhé!", time: "10:30" },
        { id: 5002, projectId: 1, senderId: 102, content: "Đã rõ thưa sếp, em đang setup DB.", time: "10:35" }
    ]
};

// ==========================================
// 2. CÁC HÀM CỐT LÕI (CORE FUNCTIONS)
// ==========================================

// Khởi tạo Database nếu chưa có hoặc cập nhật nếu bị thiếu mảng
function initDB() {
    const rawData = localStorage.getItem('pm_system_data');
    if (!rawData) {
        localStorage.setItem('pm_system_data', JSON.stringify(INITIAL_DATABASE));
        console.log("🛠️ Khởi tạo Database thành công!");
    } else {
        // Kiểm tra xem dữ liệu cũ có bị thiếu trường nào không (Auto-update schema)
        let db = JSON.parse(rawData);
        let updated = false;
        Object.keys(INITIAL_DATABASE).forEach(key => {
            if (typeof db[key] === 'undefined') {
                db[key] = INITIAL_DATABASE[key];
                updated = true;
            }
        });
        if (updated) saveDB(db);
    }
}

// Lấy toàn bộ Database
function getDB() {
    return JSON.parse(localStorage.getItem('pm_system_data'));
}

// Lưu toàn bộ Database
function saveDB(data) {
    localStorage.setItem('pm_system_data', JSON.stringify(data));
}

// ==========================================
// 3. LOGIC NGHIỆP VỤ (BUSINESS LOGIC)
// ==========================================

/**
 * QUẢN LÝ DỰ ÁN
 */
const ProjectManager = {
    getAll: () => getDB().projects,
    
    getById: (id) => getDB().projects.find(p => p.id == id),
    
    add: (projectData) => {
        const db = getDB();
        // Bắt lỗi quyền hạn
        if (db.currentUser.role !== 'manager') return { success: false, msg: "❌ Bạn không có quyền tạo dự án!" };
        
        const newProject = {
            id: Date.now(),
            ...projectData,
            progress: 0,
            pmId: db.currentUser.id
        };
        db.projects.push(newProject);
        saveDB(db);
        return { success: true, data: newProject };
    },

    delete: (id) => {
        const db = getDB();
        if (db.currentUser.role !== 'manager') return alert("❌ Bạn không có quyền xóa!");
        db.projects = db.projects.filter(p => p.id != id);
        // Xóa luôn các task liên quan
        db.tasks = db.tasks.filter(t => t.projectId != id);
        saveDB(db);
        return true;
    }
};

/**
 * QUẢN LÝ CÔNG VIỆC (TASKS)
 */
const TaskManager = {
    getByProject: (projectId) => getDB().tasks.filter(t => t.projectId == projectId),
    
    updateStatus: (taskId, newStatus) => {
        const db = getDB();
        const task = db.tasks.find(t => t.id == taskId);
        if (task) {
            task.status = newStatus;
            saveDB(db);
            return true;
        }
        return false;
    }
};

/**
 * QUẢN LÝ TIN NHẮN
 */
const ChatManager = {
    getMessagesByProject: (projectId) => {
        const db = getDB();
        return db.messages.filter(m => m.projectId == projectId).map(m => {
            const sender = db.users.find(u => u.id == m.senderId);
            return { ...m, senderName: sender ? sender.name : "Ẩn danh", avatar: sender ? sender.avatar : "??" };
        });
    },
    
    send: (projectId, content) => {
        const db = getDB();
        const newMessage = {
            id: Date.now(),
            projectId: projectId,
            senderId: db.currentUser.id,
            content: content,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        db.messages.push(newMessage);
        saveDB(db);
        return newMessage;
    }
};

// Chạy khởi tạo ngay
initDB();