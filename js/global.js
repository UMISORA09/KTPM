// Đợi HTML load xong mới chạy
document.addEventListener("DOMContentLoaded", function() {
  
  // ==========================================
  // 1. CHUYỂN TAB ACTIVE CHO SIDEBAR
  // ==========================================
  const navLinks = document.querySelectorAll(".sidebar-nav a");
  navLinks.forEach(link => {
    link.addEventListener("click", function(e) {
      // Nếu link là "#" thì ngăn load lại trang để test UI cho mượt
      if (this.getAttribute('href') === '#') {
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove("active"));
        this.classList.add("active");
      }
    });
  });
  
});