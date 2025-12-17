/* Khai báo các biến cấu hình và DOM Elements
     Created By: DDT - 12/17/2025 */
const STORAGE_KEY = 'MISA_CANDIDATES';

// Biến toàn cục cho Phân trang
let currentPage = 1;       // Trang hiện tại
let pageSize = 25;         // Số bản ghi trên 1 trang (Mặc định 25)
let totalRecords = 0;      // Tổng số bản ghi
let allCandidates = [];    // Chứa toàn bộ dữ liệu trong RAM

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

// Elements Phân trang & Dropdown
const totalNumberEl = document.querySelector('.total-number');
const pageRangeEl = document.querySelector('.page-range');
const perPageTextEl = document.querySelector('.per-page-text');
const btnPrev = document.querySelector('.pagination-controls .prev');
const btnNext = document.querySelector('.pagination-controls .next');
const perPageSelectDiv = document.querySelector('.per-page-select');
const perPageOptionsDiv = document.querySelector('.per-page-options');
const optionItems = document.querySelectorAll('.option-item');

/*  DATA LAYER */

/* Hàm khởi tạo dữ liệu mẫu nếu LocalStorage rỗng
     Created By: DDT - 12/17/2025 */
function initData() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        if (typeof MOCK_DB !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_DB));
            console.log("Đã nạp dữ liệu mẫu từ db.js!");
        } else {
            console.warn("Chưa tìm thấy MOCK_DB. Hãy kiểm tra file js/db.js");
        }
    }
    // Load dữ liệu vào biến toàn cục ngay khi khởi tạo
    loadDataFromStorage();
}

/* Đọc dữ liệu từ LocalStorage vào biến toàn cục allCandidates
     Created By: DDT - 12/17/2025 */
function loadDataFromStorage() {
    try {
        const json = localStorage.getItem(STORAGE_KEY);
        allCandidates = json ? JSON.parse(json) : [];
        totalRecords = allCandidates.length;
        
        // Cập nhật số tổng ngay lập tức
        if(totalNumberEl) totalNumberEl.textContent = totalRecords;
    } catch (e) {
        console.error("Lỗi đọc dữ liệu:", e);
        allCandidates = [];
    }
}

/* Lưu dữ liệu xuống LocalStorage
  Created By: DDT - 12/17/2025 */
function saveCandidates(list) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        // Cập nhật lại biến toàn cục sau khi lưu
        allCandidates = list;
        totalRecords = list.length;
    } catch (e) {
        console.error("Lỗi lưu dữ liệu:", e);
        alert("Bộ nhớ trình duyệt đã đầy hoặc lỗi!");
    }
}

/* VIEW LAYER */

/* Render bảng dữ liệu theo trang hiện tại (Cắt mảng)
    Created By: DDT - 12/17/2025 */
function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = ''; // Xóa nội dung cũ

    // 1. Tính toán vị trí cắt mảng (Logic phân trang)
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRecords);

    // 2. Cắt dữ liệu để hiển thị
    const dataToShow = allCandidates.slice(startIndex, endIndex);

    // 3. Kiểm tra dữ liệu rỗng
    if (dataToShow.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="30" style="text-align:center; padding: 20px;">Không có dữ liệu</td></tr>';
        updatePaginationInfo(0, 0);
        return;
    }

    // 4. Helper format ngày an toàn
    const safeDate = (d) => {
        if (typeof formatDate === 'function') return formatDate(d);
        return d || ''; 
    };

    // 5. Vẽ HTML
    const htmlString = dataToShow.map(emp => {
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
    
    // 6. Cập nhật thông tin Footer (1 - 25 bản ghi)
    updatePaginationInfo(startIndex, endIndex);
}

/* Cập nhật thông tin số trang và trạng thái nút Prev/Next
    Created By: DDT - 12/17/2025 */
function updatePaginationInfo(start, end) {
    // Cập nhật tổng số bản ghi
    if(totalNumberEl) totalNumberEl.textContent = totalRecords;

    // Cập nhật dòng chữ: "1 - 25 bản ghi"
    if (totalRecords === 0) {
        if(pageRangeEl) pageRangeEl.textContent = `0 - 0 bản ghi`;
    } else {
        if(pageRangeEl) pageRangeEl.textContent = `${start + 1} - ${end} bản ghi`;
    }

    // Tính tổng số trang
    const totalPages = Math.ceil(totalRecords / pageSize);

    // Xử lý nút Prev (<)
    if (btnPrev) {
        if (currentPage === 1) {
            btnPrev.style.opacity = '0.5';
            btnPrev.style.pointerEvents = 'none';
        } else {
            btnPrev.style.opacity = '1';
            btnPrev.style.pointerEvents = 'all';
        }
    }

    // Xử lý nút Next (>)
    if (btnNext) {
        if (currentPage >= totalPages || totalPages === 0) {
            btnNext.style.opacity = '0.5';
            btnNext.style.pointerEvents = 'none';
        } else {
            btnNext.style.opacity = '1';
            btnNext.style.pointerEvents = 'all';
        }
    }
}

/* LOGIC LAYER*/

/* Xử lý sự kiện lưu ứng viên mới
     Created By: DDT - 12/17/2025 */
function handleSave() {
    const nameVal = inpName ? inpName.value.trim() : '';
    const phoneVal = inpPhone ? inpPhone.value.trim() : '';
    const emailVal = inpEmail ? inpEmail.value.trim() : '';

    if (!nameVal || !phoneVal || !emailVal) {
        alert("Vui lòng nhập đầy đủ: Họ tên, Số điện thoại và Email!");
        return;
    }

    // Validate (Optional)
    if (typeof isValidEmail === 'function' && !isValidEmail(emailVal)) {
        alert("Email không đúng định dạng!"); return;
    }
    if (typeof isValidPhone === 'function' && !isValidPhone(phoneVal)) {
        alert("Số điện thoại không hợp lệ!"); return;
    }
    
    // Tạo Object
    const newItem = {
        CandidateID: Date.now(),
        CandidateName: nameVal,
        Email: emailVal,
        Mobile: phoneVal,
        ApplyDate: new Date().toISOString(),
        CandidateStatusName: "Mới ứng tuyển",
        RecruitmentCampaignName: "Tuyển dụng 2025",
        JobPositionName: "Ứng viên mới",
        Source: "Tự ứng tuyển"
    };

    // Thêm vào đầu danh sách
    allCandidates.unshift(newItem); 
    saveCandidates(allCandidates);

    alert("Thêm mới thành công!");
    
    if(modal) modal.classList.remove('open');
    
    // Reset về trang 1 để thấy dữ liệu mới thêm
    currentPage = 1;
    renderTable();
}

/* EVENT LISTENERS */

/* Khởi tạo toàn bộ sự kiện của trang
   Created By: DDT - 12/17/2025 */
function initEvents() {
    // 1. Sự kiện Modal (Thêm, Đóng, Lưu)
    if (btnAdd) btnAdd.addEventListener('click', () => modal && modal.classList.add('open'));
    if (closeBtns) closeBtns.forEach(btn => btn.addEventListener('click', () => modal && modal.classList.remove('open')));
    if (btnSave) btnSave.addEventListener('click', handleSave);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

    // 2. Sự kiện Dropdown chọn số bản ghi (15, 25, 50, 100)
    if (perPageSelectDiv && perPageOptionsDiv) {
        // Bật/Tắt menu khi click vào ô chọn
        perPageSelectDiv.addEventListener('click', (e) => {
            e.stopPropagation();
            perPageOptionsDiv.classList.toggle('show');
        });

        // Click vào từng dòng option
        optionItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Lấy giá trị mới (15, 25, 50...)
                const newVal = parseInt(this.getAttribute('data-value'));
                pageSize = newVal;
                
                // Reset về trang 1
                currentPage = 1;

                // Cập nhật giao diện text
                if (perPageTextEl) perPageTextEl.textContent = newVal;

                // Cập nhật màu active
                document.querySelector('.option-item.selected')?.classList.remove('selected');
                this.classList.add('selected');

                // Đóng menu và Vẽ lại bảng
                perPageOptionsDiv.classList.remove('show');
                renderTable();
            });
        });

        // Click ra ngoài thì đóng menu
        document.addEventListener('click', () => {
            perPageOptionsDiv.classList.remove('show');
        });
    }

    // 3. Sự kiện chuyển trang (Prev / Next)
    if (btnNext) {
        btnNext.addEventListener('click', () => {
            const totalPages = Math.ceil(totalRecords / pageSize);
            if (currentPage < totalPages) {
                currentPage++;
                renderTable();
            }
        });
    }

    if (btnPrev) {
        btnPrev.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderTable();
            }
        });
    }
}

// CHẠY KHI TẢI TRANG
document.addEventListener('DOMContentLoaded', () => {
    initData();     // Nạp dữ liệu
    initEvents();   // Gán sự kiện
    renderTable();  // Vẽ bảng lần đầu
});
/* --- BỔ SUNG LOGIC DROPDOWN (Dán vào cuối file main.js) --- */
document.addEventListener('DOMContentLoaded', function() {
    // 1. Tìm các thẻ trong HTML
    const selectBox = document.querySelector('.per-page-select');
    const optionsMenu = document.querySelector('.per-page-options');
    const textDisplay = document.querySelector('.per-page-text');
    const items = document.querySelectorAll('.option-item');

    // Nếu không tìm thấy thẻ thì dừng (tránh lỗi)
    if (!selectBox || !optionsMenu) return;

    // 2. Bắt sự kiện CLICK vào ô chọn
    selectBox.addEventListener('click', function(e) {
        // Ngăn chặn sự kiện lan ra ngoài (để không bị đóng ngay lập tức)
        e.stopPropagation();
        
        // Thêm/Bỏ class 'show' để hiện/ẩn menu
        optionsMenu.classList.toggle('show');
    });

    // 3. Bắt sự kiện chọn từng dòng (15, 25, 50...)
    items.forEach(item => {
        item.addEventListener('click', function(e) {
            e.stopPropagation(); // Ngăn sự kiện nổi bọt

            // Lấy giá trị (15, 25...)
            const value = this.getAttribute('data-value');
            
            // Cập nhật chữ hiển thị trên ô chọn
            if(textDisplay) textDisplay.textContent = value;
            
            // Xử lý màu xanh (Selected)
            const currentActive = document.querySelector('.option-item.selected');
            if(currentActive) currentActive.classList.remove('selected');
            this.classList.add('selected');
            
            // Đóng menu sau khi chọn
            optionsMenu.classList.remove('show');
            
            console.log("Bạn đã chọn: " + value + " bản ghi/trang");
            // Sau này sẽ gọi hàm load lại dữ liệu ở đây
        });
    });

    // 4. Bấm ra ngoài khoảng trắng thì đóng menu
    document.addEventListener('click', function(e) {
        if (!selectBox.contains(e.target)) {
            optionsMenu.classList.remove('show');
        }
    });
});