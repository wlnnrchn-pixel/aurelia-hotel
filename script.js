// =====================================
// AURELIA HOTEL
// JAVASCRIPT PART 1
// =====================================

// 1. MENYIAPKAN DATA RESERVASI
let reservations = JSON.parse(
    localStorage.getItem("aureliaReservations")
) || [];

let roomData = [];

// 2. FORMAT HARGA RUPIAH
function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(number);
}

// 3. MENAMPILKAN NOTIFIKASI
function showToast(message) {
    $("#toast").stop(true, true)
        .text(message)
        .fadeIn(300)
        .delay(2500)
        .fadeOut(500);
}

// 4. MEMUAT DATA KAMAR MENGGUNAKAN AJAX
$(document).ready(function () {

    $.ajax({
        url: "data.json",
        method: "GET",
        dataType: "json",

        success: function (response) {
            roomData = response.rooms;

            displayRooms(roomData);
            displayRoomOptions(roomData);

            console.log("Data kamar berhasil dimuat.");
        },

        error: function () {
            $("#roomContainer").html(
                "<p>Maaf, data kamar gagal dimuat. Silakan coba lagi.</p>"
            );

            showToast("Gagal memuat data kamar hotel.");
        }
    });
    function displayReservations() {

    let tableHTML = "";

    reservations.forEach(function (reservation, index) {

        tableHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${reservation.name}</td>
                <td>${reservation.room}</td>
                <td>${reservation.checkIn}</td>
                <td>${reservation.checkOut}</td>
                <td>${reservation.guestCount}</td>
                <td>
                    <button
                        class="btn-delete"
                        data-id="${reservation.id}">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    if (reservations.length === 0) {

        $("#reservationList").html(`
            <tr>
                <td colspan="7" style="text-align:center;">
                    Belum ada data reservasi.
                </td>
            </tr>
        `);

    } else {

        $("#reservationList").html(tableHTML);

    }
}

    // Menampilkan data reservasi tersimpan
    displayReservations();
});
// =====================================
// 5. MENAMPILKAN KARTU KAMAR HOTEL
// =====================================

function displayRooms(rooms) {

    let roomHTML = "";

    rooms.forEach(function (room) {

        roomHTML += `
            <div class="room-card">

                <img src="${room.image}"
                     alt="${room.name}"
                     class="room-image">

                <div class="room-content">

                    <h3>${room.name}</h3>

                    <p>${room.description}</p>

                    <p>
                        <strong>Kapasitas:</strong>
                        ${room.capacity} orang
                    </p>

                    <h4>${formatRupiah(room.price)} / malam</h4>

                    <button
                        class="btn-primary choose-room"
                        data-room="${room.name}">
                        Pesan Kamar
                    </button>

                </div>

            </div>
        `;
    });

    $("#roomContainer").html(roomHTML);
}


// =====================================
// 6. MENAMPILKAN PILIHAN KAMAR DI FORM
// =====================================

function displayRoomOptions(rooms) {

    let optionsHTML = `
        <option value="">Pilih tipe kamar</option>
    `;

    rooms.forEach(function (room) {

        optionsHTML += `
            <option value="${room.name}">
                ${room.name} - ${formatRupiah(room.price)}
            </option>
        `;
    });

    $("#roomType").html(optionsHTML);
}


// =====================================
// 7. EVENT TOMBOL PESAN KAMAR
// =====================================

$(document).on("click", ".choose-room", function () {

    const selectedRoom = $(this).data("room");

    $("#roomType").val(selectedRoom);

    document.getElementById("reservation")
        .scrollIntoView({
            behavior: "smooth"
        });

    showToast("Kamar " + selectedRoom + " berhasil dipilih.");
});
// =====================================
// 8. VALIDASI FORM RESERVASI
// =====================================

function validateReservation(data) {

    // Memeriksa semua kolom wajib
    if (
        !data.name ||
        !data.email ||
        !data.phone ||
        !data.room ||
        !data.checkIn ||
        !data.checkOut ||
        !data.guestCount
    ) {
        showToast("Semua kolom wajib harus diisi.");
        return false;
    }

    // Memeriksa format email
    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(data.email)) {
        showToast("Format email tidak valid.");
        return false;
    }

    // Memeriksa nomor telepon
    const phonePattern = /^[0-9]{10,15}$/;

    if (!phonePattern.test(data.phone)) {
        showToast("Nomor HP harus terdiri dari 10-15 angka.");
        return false;
    }

    // Memeriksa tanggal
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkInDate = new Date(data.checkIn + "T00:00:00");
    const checkOutDate = new Date(data.checkOut + "T00:00:00");

    if (checkInDate < today) {
        showToast("Tanggal check-in tidak boleh sebelum hari ini.");
        return false;
    }

    if (checkOutDate <= checkInDate) {
        showToast("Tanggal check-out harus setelah check-in.");
        return false;
    }

    // Memeriksa jumlah tamu
    if (
        !Number.isInteger(Number(data.guestCount)) ||
        Number(data.guestCount) < 1
    ) {
        showToast("Jumlah tamu minimal 1 orang.");
        return false;
    }

    // Memeriksa kapasitas kamar
    const selectedRoom = roomData.find(function (room) {
        return room.name === data.room;
    });

    if (
        !selectedRoom ||
        Number(data.guestCount) > selectedRoom.capacity
    ) {
        showToast("Jumlah tamu melebihi kapasitas kamar.");
        return false;
    }

    return true;
}
// =====================================
// 9. MENAMBAHKAN RESERVASI BARU
// =====================================

document.getElementById("reservationForm")
    .addEventListener("submit", function (event) {

        // Mencegah halaman melakukan reload
        event.preventDefault();

        // Mengambil data dari formulir
        const reservation = {
            id: Date.now(),

            name: document.getElementById("guestName").value.trim(),

            email: document.getElementById("guestEmail").value.trim(),

            phone: document.getElementById("guestPhone").value.trim(),

            room: document.getElementById("roomType").value,

            checkIn: document.getElementById("checkIn").value,

            checkOut: document.getElementById("checkOut").value,

            guestCount: document.getElementById("guestCount").value,

            note: document.getElementById("guestNote").value.trim()
        };

        // Memeriksa validitas data
        if (!validateReservation(reservation)) {
            return;
        }

        // Menambahkan data ke array
        reservations.push(reservation);

        // Menyimpan data ke localStorage
        localStorage.setItem(
            "aureliaReservations",
            JSON.stringify(reservations)
        );

        // Memperbarui tampilan tabel
        displayReservations();

        // Mengosongkan formulir
        this.reset();

        // Menampilkan pesan berhasil
        showToast("Reservasi berhasil ditambahkan!");

    });
    // =====================================
// 10. MENAMPILKAN DATA RESERVASI
// =====================================

function displayReservations() {

    let tableHTML = "";

    // Perulangan untuk menampilkan setiap reservasi
    reservations.forEach(function (reservation, index) {

        tableHTML += `
            <tr>
                <td>${index + 1}</td>

                <td>${reservation.name}</td>

                <td>${reservation.email}</td>

                <td>${reservation.phone}</td>

                <td>${reservation.room}</td>

                <td>${reservation.checkIn}</td>

                <td>${reservation.checkOut}</td>

                <td>${reservation.guestCount}</td>

                <td>
                    <button
                        class="btn-delete"
                        data-id="${reservation.id}">
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });

    // Menampilkan data ke tabel
    if (reservations.length === 0) {

        $("#reservationList").html(`
            <tr>
                <td colspan="9" style="text-align:center;">
                    Belum ada data reservasi.
                </td>
            </tr>
        `);

    } else {

        $("#reservationList").html(tableHTML);

    }
}


// =====================================
// 11. MENGHAPUS DATA RESERVASI
// =====================================

$(document).on("click", ".btn-delete", function () {

    const reservationId = Number($(this).data("id"));

    // Menghapus data berdasarkan ID
    reservations = reservations.filter(function (reservation) {
        return reservation.id !== reservationId;
    });

    // Memperbarui penyimpanan
    localStorage.setItem(
        "aureliaReservations",
        JSON.stringify(reservations)
    );

    // Memperbarui tabel
    displayReservations();

    showToast("Data reservasi berhasil dihapus.");

});
// =====================================
// 12. MENU NAVIGASI RESPONSIVE
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

// Membuka dan menutup menu
menuToggle.addEventListener("click", function () {

    navMenu.classList.toggle("active");

});

// Menutup menu setelah link diklik
document.querySelectorAll("#navMenu a").forEach(function (link) {

    link.addEventListener("click", function () {

        navMenu.classList.remove("active");

    });

});


// =====================================
// 13. EFEK SCROLL NAVIGASI
// =====================================

$(window).on("scroll", function () {

    if ($(this).scrollTop() > 50) {

        $(".navbar").addClass("scrolled");

    } else {

        $(".navbar").removeClass("scrolled");

    }

});


// =====================================
// 14. EFEK TOMBOL KEMBALI KE ATAS
// =====================================

$(document).on("click", ".back-to-top", function () {

    $("html, body").animate({
        scrollTop: 0
    }, 700);

});
// =====================================
// 15. EFEK ANIMASI KARTU KAMAR
// =====================================

$(document).ready(function () {

    // Efek saat kartu kamar diarahkan mouse
    $(document).on("mouseenter", ".room-card", function () {

        $(this).stop(true, true).animate({
            opacity: 0.85
        }, 200);

    });

    $(document).on("mouseleave", ".room-card", function () {

        $(this).stop(true, true).animate({
            opacity: 1
        }, 200);

    });

});


// =====================================
// 16. MEMBATASI TANGGAL CHECK-IN
// =====================================

const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");

// Mengambil tanggal hari ini
const today = new Date();
const todayString = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

// Check-in tidak boleh sebelum hari ini
checkInInput.min = todayString;

// Check-out tidak boleh sebelum hari ini
checkOutInput.min = todayString;

// Memperbarui batas tanggal check-out
checkInInput.addEventListener("change", function () {

    checkOutInput.min = this.value;

    if (checkOutInput.value && checkOutInput.value <= this.value) {
        checkOutInput.value = "";
    }

});


// =====================================
// 17. MENAMPILKAN JUMLAH RESERVASI
// =====================================

function countReservations() {

    const total = reservations.length;

    console.log("Total reservasi saat ini: " + total);

    return total;

}
// =====================================
// 18. MEMBUAT TOMBOL KEMBALI KE ATAS
// =====================================

$(document).ready(function () {

    // Membuat tombol secara otomatis menggunakan append()
    $("body").append(`
        <button type="button" id="backToTop" class="back-to-top">
            ↑
        </button>
    `);

    // Mengatur tampilan tombol
    $("#backToTop").css({
        position: "fixed",
        bottom: "25px",
        right: "25px",
        width: "45px",
        height: "45px",
        border: "none",
        borderRadius: "50%",
        background: "#a58b55",
        color: "#ffffff",
        fontSize: "24px",
        cursor: "pointer",
        zIndex: "1000",
        display: "none"
    });

    // Tombol muncul saat halaman digulir
    $(window).on("scroll", function () {

        if ($(this).scrollTop() > 300) {
            $("#backToTop").fadeIn();
        } else {
            $("#backToTop").fadeOut();
        }

    });

});