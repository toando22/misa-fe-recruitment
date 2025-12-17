// js/utils/common.js

/* Hàm format ngày: 2025-12-17T... -> 17/12/2025 */
function formatDate(isoString) {
    if (!isoString) return '';
    try {
        const date = new Date(isoString);
        // Kiểm tra nếu date lỗi (Invalid Date)
        if (isNaN(date.getTime())) return isoString; 
        
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return isoString; // Nếu lỗi thì trả về nguyên gốc
    }
}

/* Hàm validate Email */
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/* Hàm validate Phone (Chấp nhận cả dấu cách) */
function isValidPhone(phone) {
    if(!phone) return false;
    const cleanPhone = phone.replace(/[\s.-]/g, '');
    const regex = /^(84|0[3|5|7|8|9])([0-9]{8})$/;
    return regex.test(cleanPhone);
}