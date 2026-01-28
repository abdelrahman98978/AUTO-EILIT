// نظام الحجز للسيارات

// متغيرات عامة
let selectedCar = null;
let currentBooking = {
    carId: null,
    carName: '',
    dailyPrice: 0,
    pickupDate: '',
    dropoffDate: '',
    pickupLocation: '',
    dropoffLocation: '',
    extras: [],
    totalDays: 0,
    totalPrice: 0
};

// تهيئة التواريخ عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تعيين الحد الأدنى للتاريخ إلى اليوم
    const today = new Date().toISOString().split('T')[0];
    const pickupDateInputs = document.querySelectorAll('#pickup-date, #modal-pickup-date');
    const dropoffDateInputs = document.querySelectorAll('#dropoff-date, #modal-dropoff-date');
    
    pickupDateInputs.forEach(input => {
        if (input) input.min = today;
    });
    
    dropoffDateInputs.forEach(input => {
        if (input) input.min = today;
    });

    // معالجة نموذج البحث السريع
    const quickBookingForm = document.getElementById('quick-booking-form');
    if (quickBookingForm) {
        quickBookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleQuickSearch();
        });
    }

    // معالجة نموذج الحجز في النافذة المنبثقة
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleBookingSubmit();
        });

        // حساب السعر عند تغيير التواريخ أو الخدمات الإضافية
        const modalPickupDate = document.getElementById('modal-pickup-date');
        const modalDropoffDate = document.getElementById('modal-dropoff-date');
        const extrasCheckboxes = document.querySelectorAll('input[name="extras"]');

        if (modalPickupDate) {
            modalPickupDate.addEventListener('change', calculatePrice);
        }
        if (modalDropoffDate) {
            modalDropoffDate.addEventListener('change', calculatePrice);
        }
        extrasCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', calculatePrice);
        });
    }
});

// معالجة البحث السريع
function handleQuickSearch() {
    const pickupLocation = document.getElementById('pickup-location').value;
    const pickupDate = document.getElementById('pickup-date').value;
    const dropoffLocation = document.getElementById('dropoff-location').value;
    const dropoffDate = document.getElementById('dropoff-date').value;

    if (!pickupLocation || !pickupDate || !dropoffLocation || !dropoffDate) {
        alert('يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    // التحقق من صحة التواريخ
    if (new Date(dropoffDate) <= new Date(pickupDate)) {
        alert('تاريخ التسليم يجب أن يكون بعد تاريخ الاستلام');
        return;
    }

    // حفظ بيانات البحث
    sessionStorage.setItem('searchData', JSON.stringify({
        pickupLocation,
        pickupDate,
        dropoffLocation,
        dropoffDate
    }));

    // التمرير إلى قسم السيارات
    const carsSection = document.getElementById('cars');
    if (carsSection) {
        carsSection.scrollIntoView({ behavior: 'smooth' });
    }

    // إظهار رسالة نجاح
    showNotification('تم البحث بنجاح! اختر السيارة المناسبة من الأسفل', 'success');
}

// فتح نافذة الحجز
function openBookingModal(button) {
    const carCard = button.closest('.car-card');
    const carId = carCard.dataset.carId;
    const carName = carCard.dataset.carName;
    const dailyPrice = parseFloat(carCard.dataset.dailyPrice);

    selectedCar = {
        id: carId,
        name: carName,
        dailyPrice: dailyPrice
    };

    currentBooking.carId = carId;
    currentBooking.carName = carName;
    currentBooking.dailyPrice = dailyPrice;

    // عرض معلومات السيارة في النافذة المنبثقة
    const modalCarInfo = document.getElementById('modal-car-info');
    modalCarInfo.innerHTML = `
        <div class="selected-car-info">
            <h3>${carName}</h3>
            <p class="car-daily-price">${dailyPrice} ريال / يوم</p>
        </div>
    `;

    // تحميل بيانات البحث إذا كانت موجودة
    const searchData = sessionStorage.getItem('searchData');
    if (searchData) {
        const data = JSON.parse(searchData);
        document.getElementById('modal-pickup-location').value = data.pickupLocation;
        document.getElementById('modal-pickup-date').value = data.pickupDate;
        document.getElementById('modal-dropoff-location').value = data.dropoffLocation;
        document.getElementById('modal-dropoff-date').value = data.dropoffDate;
        
        // حساب السعر
        calculatePrice();
    }

    // إظهار النافذة المنبثقة
    const modal = document.getElementById('booking-modal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// إغلاق نافذة الحجز
function closeBookingModal() {
    const modal = document.getElementById('booking-modal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // إعادة تعيين النموذج
    document.getElementById('booking-form').reset();
    selectedCar = null;
}

// حساب السعر الإجمالي
function calculatePrice() {
    if (!selectedCar) return;

    const pickupDate = document.getElementById('modal-pickup-date').value;
    const dropoffDate = document.getElementById('modal-dropoff-date').value;

    if (!pickupDate || !dropoffDate) return;

    // حساب عدد الأيام
    const pickup = new Date(pickupDate);
    const dropoff = new Date(dropoffDate);
    const days = Math.ceil((dropoff - pickup) / (1000 * 60 * 60 * 24));

    if (days <= 0) {
        document.getElementById('rental-days').textContent = '0';
        document.getElementById('rental-price').textContent = '0 ريال';
        document.getElementById('extras-price').textContent = '0 ريال';
        document.getElementById('total-price').textContent = '0 ريال';
        return;
    }

    // حساب سعر الإيجار
    const rentalPrice = selectedCar.dailyPrice * days;

    // حساب سعر الخدمات الإضافية
    let extrasPrice = 0;
    const extrasCheckboxes = document.querySelectorAll('input[name="extras"]:checked');
    extrasCheckboxes.forEach(checkbox => {
        const value = checkbox.value;
        if (value === 'insurance') extrasPrice += 100 * days;
        else if (value === 'gps') extrasPrice += 50 * days;
        else if (value === 'child-seat') extrasPrice += 30 * days;
        else if (value === 'driver') extrasPrice += 300 * days;
    });

    // حساب السعر الإجمالي
    const totalPrice = rentalPrice + extrasPrice;

    // تحديث العرض
    document.getElementById('rental-days').textContent = days;
    document.getElementById('rental-price').textContent = rentalPrice.toLocaleString('ar-SA') + ' ريال';
    document.getElementById('extras-price').textContent = extrasPrice.toLocaleString('ar-SA') + ' ريال';
    document.getElementById('total-price').textContent = totalPrice.toLocaleString('ar-SA') + ' ريال';

    // تحديث بيانات الحجز
    currentBooking.totalDays = days;
    currentBooking.totalPrice = totalPrice;
}

// معالجة إرسال نموذج الحجز
function handleBookingSubmit() {
    // جمع بيانات النموذج
    const name = document.getElementById('booking-name').value;
    const phone = document.getElementById('booking-phone').value;
    const email = document.getElementById('booking-email').value;
    const idNumber = document.getElementById('booking-id').value;
    const pickupLocation = document.getElementById('modal-pickup-location').value;
    const pickupDate = document.getElementById('modal-pickup-date').value;
    const dropoffLocation = document.getElementById('modal-dropoff-location').value;
    const dropoffDate = document.getElementById('modal-dropoff-date').value;

    // التحقق من صحة البيانات
    if (!name || !phone || !email || !idNumber || !pickupLocation || !pickupDate || !dropoffLocation || !dropoffDate) {
        showNotification('يرجى ملء جميع الحقول المطلوبة', 'error');
        return;
    }

    // التحقق من صحة التواريخ
    if (new Date(dropoffDate) <= new Date(pickupDate)) {
        showNotification('تاريخ التسليم يجب أن يكون بعد تاريخ الاستلام', 'error');
        return;
    }

    // جمع الخدمات الإضافية
    const extras = [];
    const extrasCheckboxes = document.querySelectorAll('input[name="extras"]:checked');
    extrasCheckboxes.forEach(checkbox => {
        extras.push(checkbox.value);
    });

    // إنشاء كائن الحجز
    const booking = {
        id: 'BK' + Date.now(),
        carId: currentBooking.carId,
        carName: currentBooking.carName,
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        customerId: idNumber,
        pickupLocation: pickupLocation,
        pickupDate: pickupDate,
        dropoffLocation: dropoffLocation,
        dropoffDate: dropoffDate,
        extras: extras,
        totalDays: currentBooking.totalDays,
        totalPrice: currentBooking.totalPrice,
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    // حفظ الحجز في localStorage
    let bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(booking);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    // إغلاق النافذة المنبثقة
    closeBookingModal();

    // إظهار رسالة نجاح
    showNotification('تم تأكيد حجزك بنجاح! رقم الحجز: ' + booking.id, 'success');

    // إعادة تعيين بيانات البحث
    sessionStorage.removeItem('searchData');

    // إرسال بريد إلكتروني تأكيد (محاكاة)
    console.log('تم إرسال بريد إلكتروني تأكيد إلى:', email);
    console.log('تفاصيل الحجز:', booking);
}

// إظهار إشعار
function showNotification(message, type = 'success') {
    // إنشاء عنصر الإشعار
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    // إضافة الإشعار إلى الصفحة
    document.body.appendChild(notification);

    // إظهار الإشعار
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    // إخفاء الإشعار بعد 5 ثوانٍ
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// إغلاق النافذة المنبثقة عند النقر خارجها
window.onclick = function(event) {
    const modal = document.getElementById('booking-modal');
    if (event.target === modal) {
        closeBookingModal();
    }
}
