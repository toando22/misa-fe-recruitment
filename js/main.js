/* ==========================================================================
   FILE: js/main.js
   PHIÊN BẢN: FULL OPTIONS (HIỂN THỊ ĐẦY ĐỦ CỘT + AN TOÀN)
   ========================================================================== */

// 1. CẤU HÌNH & DOM ELEMENTS
const STORAGE_KEY = 'MISA_CANDIDATES';

// Nút và Modal
const btnAdd = document.querySelector('.btn-add');
const modal = document.querySelector('#modal-add-candidate');
const closeBtns = document.querySelectorAll('.js-close-modal');
const btnSave = document.querySelector('#btnSave'); 
const tableBody = document.querySelector('table tbody');

// Input Form
const inpName = document.querySelector('#inpName');
const inpPhone = document.querySelector('#inpPhone');
const inpEmail = document.querySelector('#inpEmail');

/* ==========================================================================
   2. DATA LAYER (QUẢN LÝ DỮ LIỆU)
   ========================================================================== */

function initData() {
    // Nếu LocalStorage chưa có gì và biến MOCK_DB (từ file db.js) tồn tại
    if (!localStorage.getItem(STORAGE_KEY)) {
        if (typeof MOCK_DB !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_DB));
            console.log("Đã nạp 40 dòng dữ liệu mẫu từ db.js!");
        } else {
            console.warn("Chưa tìm thấy MOCK_DB. Hãy kiểm tra file js/db.js");
        }
    }
}

function getCandidates() {
    try {
        const json = localStorage.getItem(STORAGE_KEY);
        return json ? JSON.parse(json) : [];
    } catch (e) {
        console.error("Lỗi đọc dữ liệu từ LocalStorage:", e);
        return [];
    }
}

function saveCandidates(list) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
        console.error("Lỗi lưu dữ liệu:", e);
        alert("Bộ nhớ trình duyệt đã đầy hoặc lỗi!");
    }
}

/* ==========================================================================
   3. VIEW LAYER (VẼ BẢNG HTML)
   ========================================================================== */

function renderTable() {
    const candidates = getCandidates();
    
    // Nếu không tìm thấy bảng trong HTML thì dừng (tránh lỗi)
    if (!tableBody) return;
    
    // Xóa nội dung cũ
    tableBody.innerHTML = '';

    // Kiểm tra dữ liệu rỗng
    if (candidates.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="30" style="text-align:center; padding: 20px;">Chưa có dữ liệu</td></tr>';
        updateTotal(0);
        return;
    }

    // --- Helper: Format ngày an toàn (Tránh lỗi nếu thiếu file common.js) ---
    const safeDate = (d) => {
        if (typeof formatDate === 'function') return formatDate(d);
        return d || ''; // Trả về gốc nếu không có hàm format
    };

    // --- VẼ HTML (Mapping Full Key từ db.js) ---
    const htmlString = candidates.map(emp => {
        return `
            <tr>
                <td class="col-check"><input type="checkbox" /></td>
                <td class="col-name">${emp.CandidateName || ''}</td>
                <td class="col-email">${emp.Email || ''}</td>
                <td class="col-phone">${emp.Mobile || ''}</td>
                
                <td class="col-recruiment-campain">${emp.RecruitmentCampaignName || ''}</td>
                <td class="col-recruiment-position">${emp.JobPositionName || ''}</td>
                <td class="col-recruiment-news">${emp.RecruitmentNewsName || ''}</td>
                <td class="col-recruiment-loop">${emp.RecruitmentRoundName || ''}</td>
                <td class="col-reviews">${emp.ReviewStatus || ''}</td>
                
                <td class="col-date-apply">${safeDate(emp.ApplyDate)}</td>
                
                <td class="col-candidate-resource">${emp.Source || ''}</td>
                <td class="col-training-level">${emp.Degree || ''}</td>
                <td class="col-training-place">${emp.School || ''}</td>
                <td class="col-major">${emp.Major || ''}</td>
                <td class="col-working-recent">${emp.RecentCompany || ''}</td>
                <td class="col-candidate-mining"></td>
                <td class="col-unit-use">${emp.Department || ''}</td>
                <td class="col-fit">${emp.FitStatus || ''}</td>
                <td class="col-area">${emp.Location || ''}</td>
                <td class="col-introducer">${emp.IntroducerName || ''}</td>
                <td class="col-info-accept">${emp.ReceiveInfo || ''}</td>
                <td class="col-talent">${emp.IsTalent || ''}</td>
                <td class="col-label">${emp.Tags || ''}</td>
                <td class="col-status">${emp.CandidateStatusName || ''}</td>
                <td class="col-sex">${emp.Gender || ''}</td>
                <td class="col-dob">${safeDate(emp.Birthday)}</td>
                <td class="col-address">${emp.Address || ''}</td>
                <td class="col-remove-reason">${emp.RejectReason || ''}</td>
                <td class="col-collaborator">${emp.CollaboratorName || ''}</td>
                <td class="coldate-accept">${safeDate(emp.ReceiveDate)}</td>
                <td class="col-status-invite">${emp.InviteStatus || ''}</td>
            </tr>
        `;
    }).join('');

    tableBody.innerHTML = htmlString;
    updateTotal(candidates.length);
}

// Helper cập nhật số lượng ở Footer
function updateTotal(count) {
    const totalEl = document.querySelector('.total-number');
    if(totalEl) totalEl.textContent = count;
}

/* ==========================================================================
   4. LOGIC LAYER (XỬ LÝ SỰ KIỆN)
   ========================================================================== */

function handleSave() {
    // 1. Lấy giá trị input (Safe trim)
    const nameVal = inpName ? inpName.value.trim() : '';
    const phoneVal = inpPhone ? inpPhone.value.trim() : '';
    const emailVal = inpEmail ? inpEmail.value.trim() : '';

    // 2. Validate cơ bản
    if (!nameVal || !phoneVal || !emailVal) {
        alert("Vui lòng nhập đầy đủ: Họ tên, Số điện thoại và Email!");
        return;
    }

    // 3. Validate nâng cao (Nếu file common.js đã load)
    if (typeof isValidEmail === 'function' && !isValidEmail(emailVal)) {
        alert("Email không đúng định dạng!"); 
        return;
    }
    if (typeof isValidPhone === 'function' && !isValidPhone(phoneVal)) {
        alert("Số điện thoại không hợp lệ!"); 
        return;
    }
    
    // 4. Tạo Object (Mapping khớp với db.js)
    const newItem = {
        CandidateID: Date.now(),
        CandidateName: nameVal,
        Email: emailVal,
        Mobile: phoneVal,
        ApplyDate: new Date().toISOString(),
        
        // Các trường mặc định khi thêm mới (để bảng đỡ trống)
        CandidateStatusName: "Mới ứng tuyển",
        RecruitmentCampaignName: "Tuyển dụng 2025",
        JobPositionName: "Ứng viên mới",
        Source: "Tự ứng tuyển"
    };

    // 5. Lưu và Vẽ lại
    const list = getCandidates();
    list.unshift(newItem); // Thêm lên đầu danh sách
    saveCandidates(list);

    alert("Thêm mới thành công!");
    
    // Đóng modal
    if(modal) modal.classList.remove('open');
    
    // Vẽ lại bảng ngay lập tức
    renderTable();
}

/* ==========================================================================
   5. KHỞI CHẠY (EVENT LISTENERS)
   ========================================================================== */

// Mở modal
if (btnAdd) {
    btnAdd.addEventListener('click', () => {
        if(modal) modal.classList.add('open');
    });
}

// Đóng modal (Gán cho tất cả nút đóng)
if (closeBtns) {
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if(modal) modal.classList.remove('open');
        });
    });
}

// Nút Lưu
if (btnSave) {
    btnSave.addEventListener('click', handleSave);
}

// Click ra ngoài để đóng modal
if (modal) {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
    });
}

// CHẠY KHI TẢI TRANG
document.addEventListener('DOMContentLoaded', () => {
    initData();     // Nạp dữ liệu mẫu
    renderTable();  // Vẽ bảng
});