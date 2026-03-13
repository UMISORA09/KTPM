// Các biến toàn cục lưu trạng thái trang Chat
let selectedProject = null;
let selectedRoom = null;
let currentProjectName = '';

// ==========================================
// 1. QUẢN LÝ DỰ ÁN
// ==========================================
window.selectProject = function(projectId, element) {
  selectedProject = projectId;
  currentProjectName = element.querySelector('strong').textContent;
  
  document.querySelectorAll(".project-item").forEach(e => e.classList.remove("active-item"));
  element.classList.add("active-item");
  
  document.getElementById('addChatRoomBtn').disabled = false;
  const chatRoomSearch = document.getElementById('chatRoomSearch');
  if (chatRoomSearch) {
    chatRoomSearch.disabled = false;
    if (chatRoomSearch.type === "hidden") chatRoomSearch.type = "text";
  }
  
  selectedRoom = null;
  document.getElementById("roomTitle").innerText = "Chưa chọn phòng";
  document.getElementById("roomInfo").innerText = "Chọn một phòng chat để bắt đầu trò chuyện";
  document.getElementById("messageInputContainer").style.display = "none";
  document.getElementById("messageBox").innerHTML = `
        <div class="text-center mt-5">
            <div class="mb-3"><i class="fas fa-comments fa-3x text-muted"></i></div>
            <h5 class="text-muted">Chọn phòng chat</h5>
            <p class="text-muted small">Chọn một phòng chat từ danh sách bên trái để xem tin nhắn</p>
        </div>
    `;
  
  document.getElementById("chatRoomList").innerHTML = `
        <div class="chat-room-item p-2 px-3 hover-bg d-flex justify-content-between align-items-center mb-1" id="room-1" onclick="selectRoom(1, 'Phòng Chung', this)">
            <strong class="room-name-text">Phòng Chung</strong>
            <div>
                <i class="fas fa-pencil-alt text-warning small ms-2 pointer" onclick="editChatRoom(event, 1, 'Phòng Chung')"></i>
                <i class="fas fa-trash text-danger small ms-2 pointer" onclick="deleteChatRoom(event, 1)"></i>
            </div>
        </div>
        <div class="chat-room-item p-2 px-3 hover-bg d-flex justify-content-between align-items-center mb-1" id="room-2" onclick="selectRoom(2, 'Nhóm Dev', this)">
            <strong class="room-name-text">Nhóm Dev</strong>
            <div>
                <i class="fas fa-pencil-alt text-warning small ms-2 pointer" onclick="editChatRoom(event, 2, 'Nhóm Dev')"></i>
                <i class="fas fa-trash text-danger small ms-2 pointer" onclick="deleteChatRoom(event, 2)"></i>
            </div>
        </div>
    `;
};

// ==========================================
// 2. QUẢN LÝ PHÒNG CHAT (THÊM, SỬA, XÓA)
// ==========================================
window.showCreateChatRoomModal = function() {
  if (!selectedProject) {
    alert('Vui lòng chọn dự án trước');
    return;
  }
  document.getElementById('ChatRoom_ProjectId').value = selectedProject;
  new bootstrap.Modal(document.getElementById('createChatRoomModal')).show();
};

window.createChatRoom = function() {
  const name = document.getElementById("chatRoomName").value;
  if (!name.trim()) {
    alert("Tên phòng không được để trống");
    return;
  }
  
  const newRoomId = Math.floor(Math.random() * 1000);
  const newRoomHTML = `
        <div class="chat-room-item p-2 px-3 hover-bg d-flex justify-content-between align-items-center mb-1" id="room-${newRoomId}" onclick="selectRoom(${newRoomId}, '${name}', this)">
            <strong class="room-name-text">${name}</strong>
            <div>
                <i class="fas fa-pencil-alt text-warning small ms-2 pointer" onclick="editChatRoom(event, ${newRoomId}, '${name}')"></i>
                <i class="fas fa-trash text-danger small ms-2 pointer" onclick="deleteChatRoom(event, ${newRoomId})"></i>
            </div>
        </div>
    `;
  document.getElementById("chatRoomList").insertAdjacentHTML('beforeend', newRoomHTML);
  
  bootstrap.Modal.getInstance(document.getElementById("createChatRoomModal")).hide();
  document.getElementById("chatRoomName").value = "";
};

window.editChatRoom = function(event, roomId, oldName) {
  event.stopPropagation();
  const newName = prompt("Nhập tên phòng chat mới:", oldName);
  if (!newName || !newName.trim()) return;
  
  const roomEl = document.getElementById(`room-${roomId}`);
  if (roomEl) {
    roomEl.querySelector('.room-name-text').innerText = newName;
    roomEl.setAttribute('onclick', `selectRoom(${roomId}, '${newName}', this)`);
    const editBtn = roomEl.querySelector('.fa-pencil-alt');
    if (editBtn) editBtn.setAttribute('onclick', `editChatRoom(event, ${roomId}, '${newName}')`);
  }
};

window.deleteChatRoom = function(event, roomId) {
  event.stopPropagation();
  if (!confirm("Bạn có chắc chắn muốn xóa phòng chat này không? Mọi tin nhắn sẽ bị mất.")) return;
  
  const roomEl = document.getElementById(`room-${roomId}`);
  if (roomEl) roomEl.remove();
  
  if (selectedRoom === roomId) {
    document.getElementById("messageBox").innerHTML = '<div class="text-center mt-5 text-muted"><i class="fas fa-info-circle fa-2x mb-2"></i><br>Phòng chat đã bị xóa.</div>';
    document.getElementById("messageInputContainer").style.display = "none";
    document.getElementById("roomTitle").innerText = "Chưa chọn phòng";
  }
};

// ==========================================
// 3. QUẢN LÝ TIN NHẮN
// ==========================================
window.selectRoom = function(roomId, roomName, element) {
  selectedRoom = roomId;
  document.getElementById("roomTitle").innerText = roomName;
  document.getElementById("roomInfo").innerText = `Dự án: ${currentProjectName}`;
  
  document.querySelectorAll(".chat-room-item").forEach(e => e.classList.remove("active-item"));
  element.classList.add("active-item");
  
  document.getElementById("messageInputContainer").style.display = "block";
  document.getElementById("messageBox").innerHTML = `
        <div class="text-center small text-muted mb-4">Hôm nay</div>
        <div class="message-item chat-bubble mb-3">
            <div class="avatar-sm" style="background: #198754;">PM</div>
            <div>
                <div class="small text-muted mb-1"><strong>Trần B</strong> 09:00</div>
                <div class="chat-text">Chào mọi người, dự án mới bắt đầu nhé!</div>
            </div>
        </div>
    `;
};

window.sendMessage = function() {
  if (!selectedRoom) return;
  const inputEl = document.getElementById("messageInput");
  const content = inputEl.value.trim();
  if (!content) return;
  
  const myMessage = `
        <div class="message-item chat-bubble right mb-3">
            <div class="avatar-sm" style="background-color: #0d6efd;">XH</div>
            <div>
                <div class="small text-muted mb-1 text-end"><strong>Bạn</strong> Vừa xong</div>
                <div class="chat-text text-start">${content}</div>
            </div>
        </div>
    `;
  const box = document.getElementById("messageBox");
  box.insertAdjacentHTML("beforeend", myMessage);
  
  box.scrollTop = box.scrollHeight;
  inputEl.value = "";
};

window.handleKeyPress = function(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
};

// ==========================================
// 4. CHỨC NĂNG TÌM KIẾM
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
  const projectSearch = document.getElementById('projectSearch');
  if (projectSearch) {
    projectSearch.addEventListener('input', function(e) {
      const searchTerm = e.target.value.toLowerCase();
      document.querySelectorAll('.project-item').forEach(item => {
        const projectName = item.querySelector('.truncate strong').textContent.toLowerCase();
        item.style.display = projectName.includes(searchTerm) ? 'flex' : 'none';
      });
    });
  }
  
  const chatRoomSearch = document.getElementById('chatRoomSearch');
  if (chatRoomSearch) {
    chatRoomSearch.addEventListener('input', function(e) {
      const searchTerm = e.target.value.toLowerCase();
      document.querySelectorAll('.chat-room-item').forEach(item => {
        const roomName = item.querySelector('.room-name-text').textContent.toLowerCase();
        item.style.display = roomName.includes(searchTerm) ? 'flex' : 'none';
      });
    });
  }
});