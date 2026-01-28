// نظام إدارة لوحة التحكم

// التحقق من تسجيل الدخول
document.addEventListener('DOMContentLoaded', function() {
    // في التطبيق الحقيقي، يجب التحقق من جلسة المستخدم
    // هنا نقوم بمحاكاة بسيطة
    
    initializeDashboard();
    loadBookings();
    loadCars();
    loadCustomers();
    updateStatistics();
    
    // معالجة التنقل بين الصفحات
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            navigateToPage(page);
        });
    });

    // معالجة زر القائمة للموبايل
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }

    // معالجة البحث والفلترة
    const searchBookings = document.getElementById('search-bookings');
    const filterStatus = document.getElementById('filter-status');
    
    if (searchBookings) {
        searchBookings.addEventListener('input', filterBookingsTable);
    }
    
    if (filterStatus) {
        filterStatus.addEventListener('change', filterBookingsTable);
    }

    // معالجة نماذج الإعدادات
    const siteSettingsForm = document.getElementById('site-settings-form');
    const bookingSettingsForm = document.getElementById('booking-settings-form');
    
    if (siteSettingsForm) {
        siteSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('تم حفظ إعدادات الموقع بنجاح!');
        });
    }
    
    if (bookingSettingsForm) {
        bookingSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('تم حفظ إعدادات الحجز بنجاح!');
        });
    }

    // معالجة نموذج السيارة
    const carForm = document.getElementById('car-form');
    if (carForm) {
        carForm.addEventListener('submit', handleCarFormSubmit);
    }
});

// التنقل بين الصفحات
function navigateToPage(page) {
    // إخفاء جميع الصفحات
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(p => p.classList.remove('active'));
    
    // إظهار الصفحة المطلوبة
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // تحديث القائمة النشطة
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    
    const activeNav = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
}

// تهيئة لوحة المعلومات
function initializeDashboard() {
    console.log('تم تهيئة لوحة التحكم');
}

// تحميل الحجوزات
function loadBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    // تحديث جدول الحجوزات
    const bookingsTable = document.getElementById('bookings-table');
    const recentBookings = document.getElementById('recent-bookings');
    
    if (bookings.length === 0) {
        if (bookingsTable) {
            bookingsTable.innerHTML = '<tr><td colspan="9" class="text-center">لا توجد حجوزات</td></tr>';
        }
        if (recentBookings) {
            recentBookings.innerHTML = '<tr><td colspan="5" class="text-center">لا توجد حجوزات</td></tr>';
        }
        return;
    }
    
    // ترتيب الحجوزات حسب التاريخ (الأحدث أولاً)
    bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // ملء جدول الحجوزات الكامل
    if (bookingsTable) {
        bookingsTable.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.customerName}</td>
                <td>${booking.carName}</td>
                <td>${formatDate(booking.pickupDate)}</td>
                <td>${formatDate(booking.dropoffDate)}</td>
                <td>${booking.totalDays}</td>
                <td>${booking.totalPrice.toLocaleString('ar-SA')} ريال</td>
                <td><span class="status-badge status-${booking.status}">${getStatusText(booking.status)}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewBookingDetails('${booking.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="updateBookingStatus('${booking.id}', 'confirmed')">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="updateBookingStatus('${booking.id}', 'cancelled')">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    // ملء جدول أحدث الحجوزات (أول 5)
    if (recentBookings) {
        const recent = bookings.slice(0, 5);
        recentBookings.innerHTML = recent.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.customerName}</td>
                <td>${booking.carName}</td>
                <td>${formatDate(booking.pickupDate)}</td>
                <td><span class="status-badge status-${booking.status}">${getStatusText(booking.status)}</span></td>
            </tr>
        `).join('');
    }
}

// تحميل السيارات
function loadCars() {
    const cars = [
        { id: 1, name: 'مرسيدس S-Class', category: 'luxury', dailyPrice: 800, weeklyPrice: 5000, seats: 5, transmission: 'automatic', status: 'available' },
        { id: 2, name: 'بورش 911', category: 'sports', dailyPrice: 1200, weeklyPrice: 7500, seats: 2, transmission: 'automatic', status: 'available' },
        { id: 3, name: 'رينج روفر', category: 'suv', dailyPrice: 900, weeklyPrice: 5500, seats: 7, transmission: 'automatic', status: 'available' },
        { id: 4, name: 'بي إم دبليو الفئة السابعة', category: 'luxury', dailyPrice: 750, weeklyPrice: 4800, seats: 5, transmission: 'automatic', status: 'available' },
        { id: 5, name: 'فيراري 488', category: 'sports', dailyPrice: 2000, weeklyPrice: 12000, seats: 2, transmission: 'automatic', status: 'available' },
        { id: 6, name: 'لكزس LX', category: 'suv', dailyPrice: 700, weeklyPrice: 4200, seats: 7, transmission: 'automatic', status: 'available' }
    ];
    
    const carsGrid = document.getElementById('admin-cars-grid');
    if (!carsGrid) return;
    
    carsGrid.innerHTML = cars.map(car => `
        <div class="admin-car-card">
            <div class="admin-car-image">
                <i class="fas fa-car"></i>
            </div>
            <div class="admin-car-details">
                <h3>${car.name}</h3>
                <div class="admin-car-specs">
                    <span><i class="fas fa-users"></i> ${car.seats} مقاعد</span>
                    <span><i class="fas fa-cog"></i> ${car.transmission === 'automatic' ? 'أوتوماتيك' : 'يدوي'}</span>
                </div>
                <div class="admin-car-price">${car.dailyPrice} ريال / يوم</div>
                <div class="admin-car-actions">
                    <button class="btn btn-sm btn-primary" onclick="editCar(${car.id})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteCar(${car.id})">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// تحميل العملاء
function loadCustomers() {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    // استخراج العملاء الفريدين
    const customersMap = new Map();
    bookings.forEach(booking => {
        if (!customersMap.has(booking.customerEmail)) {
            customersMap.set(booking.customerEmail, {
                name: booking.customerName,
                email: booking.customerEmail,
                phone: booking.customerPhone,
                bookingsCount: 1
            });
        } else {
            const customer = customersMap.get(booking.customerEmail);
            customer.bookingsCount++;
        }
    });
    
    const customers = Array.from(customersMap.values());
    const customersTable = document.getElementById('customers-table');
    
    if (!customersTable) return;
    
    if (customers.length === 0) {
        customersTable.innerHTML = '<tr><td colspan="5" class="text-center">لا يوجد عملاء</td></tr>';
        return;
    }
    
    customersTable.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.bookingsCount}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewCustomerDetails('${customer.email}')">
                    <i class="fas fa-eye"></i> عرض
                </button>
            </td>
        </tr>
    `).join('');
}

// تحديث الإحصائيات
function updateStatistics() {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    
    // إجمالي الحجوزات
    const totalBookings = bookings.length;
    document.getElementById('total-bookings').textContent = totalBookings;
    
    // الحجوزات النشطة
    const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
    document.getElementById('active-bookings').textContent = activeBookings;
    
    // إجمالي الإيرادات
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    document.getElementById('total-revenue').textContent = totalRevenue.toLocaleString('ar-SA') + ' ريال';
}

// عرض تفاصيل الحجز
function viewBookingDetails(bookingId) {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const booking = bookings.find(b => b.id === bookingId);
    
    if (!booking) return;
    
    const content = `
        <div class="booking-details">
            <h3>معلومات الحجز</h3>
            <p><strong>رقم الحجز:</strong> ${booking.id}</p>
            <p><strong>السيارة:</strong> ${booking.carName}</p>
            <p><strong>تاريخ الاستلام:</strong> ${formatDate(booking.pickupDate)}</p>
            <p><strong>تاريخ التسليم:</strong> ${formatDate(booking.dropoffDate)}</p>
            <p><strong>عدد الأيام:</strong> ${booking.totalDays}</p>
            <p><strong>موقع الاستلام:</strong> ${getLocationName(booking.pickupLocation)}</p>
            <p><strong>موقع التسليم:</strong> ${getLocationName(booking.dropoffLocation)}</p>
            
            <h3>معلومات العميل</h3>
            <p><strong>الاسم:</strong> ${booking.customerName}</p>
            <p><strong>البريد الإلكتروني:</strong> ${booking.customerEmail}</p>
            <p><strong>الهاتف:</strong> ${booking.customerPhone}</p>
            <p><strong>رقم الهوية:</strong> ${booking.customerId}</p>
            
            <h3>الخدمات الإضافية</h3>
            <p>${booking.extras.length > 0 ? booking.extras.map(e => getExtraName(e)).join(', ') : 'لا توجد خدمات إضافية'}</p>
            
            <h3>التكلفة</h3>
            <p><strong>الإجمالي:</strong> ${booking.totalPrice.toLocaleString('ar-SA')} ريال</p>
            <p><strong>الحالة:</strong> <span class="status-badge status-${booking.status}">${getStatusText(booking.status)}</span></p>
        </div>
    `;
    
    document.getElementById('booking-details-content').innerHTML = content;
    document.getElementById('booking-details-modal').style.display = 'block';
}

// تحديث حالة الحجز
function updateBookingStatus(bookingId, newStatus) {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex === -1) return;
    
    bookings[bookingIndex].status = newStatus;
    localStorage.setItem('bookings', JSON.stringify(bookings));
    
    loadBookings();
    updateStatistics();
    
    alert(`تم تحديث حالة الحجز إلى: ${getStatusText(newStatus)}`);
}

// فتح نافذة إضافة سيارة
function openAddCarModal() {
    document.getElementById('car-modal-title').textContent = 'إضافة سيارة جديدة';
    document.getElementById('car-form').reset();
    document.getElementById('car-modal').style.display = 'block';
}

// تعديل سيارة
function editCar(carId) {
    alert('سيتم فتح نموذج تعديل السيارة رقم: ' + carId);
    // في التطبيق الحقيقي، سيتم تحميل بيانات السيارة وعرضها في النموذج
}

// حذف سيارة
function deleteCar(carId) {
    if (confirm('هل أنت متأكد من حذف هذه السيارة؟')) {
        alert('تم حذف السيارة رقم: ' + carId);
        // في التطبيق الحقيقي، سيتم حذف السيارة من قاعدة البيانات
    }
}

// معالجة نموذج السيارة
function handleCarFormSubmit(e) {
    e.preventDefault();
    
    const carData = {
        name: document.getElementById('car-name').value,
        category: document.getElementById('car-category').value,
        dailyPrice: document.getElementById('car-daily-price').value,
        weeklyPrice: document.getElementById('car-weekly-price').value,
        seats: document.getElementById('car-seats').value,
        transmission: document.getElementById('car-transmission').value,
        status: document.getElementById('car-status').value
    };
    
    console.log('بيانات السيارة:', carData);
    alert('تم حفظ السيارة بنجاح!');
    closeModal('car-modal');
    loadCars();
}

// إغلاق النافذة المنبثقة
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// فلترة جدول الحجوزات
function filterBookingsTable() {
    const searchTerm = document.getElementById('search-bookings').value.toLowerCase();
    const statusFilter = document.getElementById('filter-status').value;
    
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    let filtered = bookings;
    
    // فلترة حسب البحث
    if (searchTerm) {
        filtered = filtered.filter(b => 
            b.id.toLowerCase().includes(searchTerm) ||
            b.customerName.toLowerCase().includes(searchTerm) ||
            b.carName.toLowerCase().includes(searchTerm)
        );
    }
    
    // فلترة حسب الحالة
    if (statusFilter !== 'all') {
        filtered = filtered.filter(b => b.status === statusFilter);
    }
    
    // تحديث الجدول
    const bookingsTable = document.getElementById('bookings-table');
    if (filtered.length === 0) {
        bookingsTable.innerHTML = '<tr><td colspan="9" class="text-center">لا توجد نتائج</td></tr>';
        return;
    }
    
    bookingsTable.innerHTML = filtered.map(booking => `
        <tr>
            <td>${booking.id}</td>
            <td>${booking.customerName}</td>
            <td>${booking.carName}</td>
            <td>${formatDate(booking.pickupDate)}</td>
            <td>${formatDate(booking.dropoffDate)}</td>
            <td>${booking.totalDays}</td>
            <td>${booking.totalPrice.toLocaleString('ar-SA')} ريال</td>
            <td><span class="status-badge status-${booking.status}">${getStatusText(booking.status)}</span></td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="viewBookingDetails('${booking.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="updateBookingStatus('${booking.id}', 'confirmed')">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="updateBookingStatus('${booking.id}', 'cancelled')">
                    <i class="fas fa-times"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// عرض تفاصيل العميل
function viewCustomerDetails(email) {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const customerBookings = bookings.filter(b => b.customerEmail === email);
    
    if (customerBookings.length === 0) return;
    
    const customer = customerBookings[0];
    alert(`تفاصيل العميل:\nالاسم: ${customer.customerName}\nالبريد: ${customer.customerEmail}\nالهاتف: ${customer.customerPhone}\nعدد الحجوزات: ${customerBookings.length}`);
}

// تسجيل الخروج
function logout() {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
        // في التطبيق الحقيقي، سيتم مسح الجلسة
        window.location.href = '../login.html';
    }
}

// دوال مساعدة
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA');
}

function getStatusText(status) {
    const statuses = {
        'pending': 'قيد الانتظار',
        'confirmed': 'مؤكد',
        'active': 'نشط',
        'completed': 'مكتمل',
        'cancelled': 'ملغي'
    };
    return statuses[status] || status;
}

function getLocationName(location) {
    const locations = {
        'riyadh': 'الرياض',
        'jeddah': 'جدة',
        'dammam': 'الدمام',
        'mecca': 'مكة',
        'medina': 'المدينة'
    };
    return locations[location] || location;
}

function getExtraName(extra) {
    const extras = {
        'insurance': 'تأمين شامل',
        'gps': 'جهاز GPS',
        'child-seat': 'مقعد أطفال',
        'driver': 'سائق خاص'
    };
    return extras[extra] || extra;
}

// إغلاق النافذة المنبثقة عند النقر خارجها
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}
