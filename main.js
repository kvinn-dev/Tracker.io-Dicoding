/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

// TODO [Basic] Buat variabel array untuk menyimpan semua data transaksi, contoh: let transactions = []
let transactions = [];
let editingTransactionId = null;

const STORAGE_KEY = "expense-tracker-data";
const RENDER_EVENT = "transaction:updated";

// TODO [Basic] Buat fungsi untuk menghasilkan ID unik secara otomatis, contoh: gunakan +new Date()
function generateId() {
  return +new Date();
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadTransactions() {
  const data = localStorage.getItem(STORAGE_KEY);

  if (data) {
    transactions = JSON.parse(data);
  }
}

/**
 * ========================================================
 * Kriteria 1: Memanipulasi DOM untuk Form dan Daftar Transaksi
 * ========================================================
 */

// TODO [Basic] Ambil elemen kontainer incomeList dan expenseList dari DOM
const incomeList = document.getElementById("incomeList");
const expenseList = document.getElementById("expenseList");

const transactionForm = document.getElementById("transactionForm");

const titleInput = document.getElementById("transactionFormTitleInput");
const amountInput = document.getElementById("transactionFormAmountInput");
const dateInput = document.getElementById("transactionFormDateInput");
const typeInput = document.getElementById("transactionFormTypeSelect");
const searchInput = document.getElementById("searchTransactionFormTitleInput");

const balanceElement = document.querySelector(
  ".tracker-summary__balance-amount",
);

const incomeElement = document.querySelector(
  ".tracker-summary__stat-amount--income",
);

const expenseElement = document.querySelector(
  ".tracker-summary__stat-amount--expense",
);

/**
 * TODO [Basic]:
 * Buat fungsi untuk menampilkan (render) semua transaksi ke layar:
 *  - Kosongkan kontainer terlebih dahulu sebelum mengisi ulang
 *  - Gunakan perulangan, buat setiap elemen kartu dengan document.createElement()
 *  - Pastikan setiap elemen memiliki atribut data-testid yang sesuai (lihat panduan di rubrik)
 *  - Masukkan kartu ke kontainer yang tepat: income → incomeList, expense → expenseList
 */
function renderTransactions(data = transactions) {
  // Kosongkan container sebelum render ulang
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";

  // Tampilkan setiap transaksi
  data.forEach((transaction) => {
    const card = document.createElement("div");
    card.setAttribute("data-testid", "transactionItem");
    card.classList.add("tracker-transaction-item");

    const title = document.createElement("h3");
    title.setAttribute("data-testid", "transactionItemTitle");
    title.textContent = transaction.title;

    const amount = document.createElement("p");
    amount.setAttribute("data-testid", "transactionItemAmount");
    amount.textContent = `Nominal: ${formatCurrency(transaction.amount)}`;

    const date = document.createElement("p");
    date.setAttribute("data-testid", "transactionItemDate");
    date.textContent = `Tanggal: ${transaction.date}`;

    const type = document.createElement("p");
    type.setAttribute("data-testid", "transactionItemType");
    type.textContent =
      transaction.type === "income" ? "Tipe: Pemasukan" : "Tipe: Pengeluaran";

    const actionContainer = document.createElement("div");

    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "transactionItemEditButton");
    editButton.classList.add("tracker-button", "tracker-button--edit");
    editButton.textContent = "Edit";

    editButton.addEventListener("click", function () {
      editTransaction(transaction.id);
    });

    const editTypeButton = document.createElement("button");
    editTypeButton.setAttribute("data-testid", "transactionItemEditTypeButton");
    editTypeButton.classList.add("tracker-button", "tracker-button--type");
    editTypeButton.textContent = "Ubah Tipe";

    editTypeButton.addEventListener("click", function () {
      toggleTransactionType(transaction.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "transactionItemDeleteButton");
    deleteButton.classList.add("tracker-button", "tracker-button--delete");
    deleteButton.textContent = "Hapus";

    deleteButton.addEventListener("click", function () {
      deleteTransaction(transaction.id);
    });

    actionContainer.classList.add("tracker-transaction-item__actions");
    actionContainer.append(editButton, editTypeButton, deleteButton);

    const content = document.createElement("div");
    content.classList.add("tracker-transaction-item__content");

    content.append(title, amount, date, type);

    card.append(content, actionContainer);

    if (transaction.type === "income") {
      incomeList.appendChild(card);
    } else {
      expenseList.appendChild(card);
    }
  });
}

// TODO [Basic] Tambahkan event listener 'submit' pada form, panggil e.preventDefault() di dalamnya
// TODO [Basic] Di dalam handler submit, ambil nilai input lalu tambahkan sebagai objek transaksi baru ke array
transactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const title = titleInput.value;
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const type = typeInput.value;

  // Validasi input
  if (!validateTransaction(title, amount)) {
    return;
  }

  const transaction = {
    id: generateId(),
    title,
    amount,
    date,
    type,
  };

  if (editingTransactionId !== null) {
    const index = transactions.findIndex(
      (item) => item.id === editingTransactionId,
    );

    transactions[index] = {
      id: editingTransactionId,
      title,
      amount,
      date,
      type,
    };

    editingTransactionId = null;
  } else {
    transactions.push(transaction);
  }

  saveTransactions();
  document.dispatchEvent(new Event(RENDER_EVENT));

  editingTransactionId = null;
  transactionForm.reset();
  titleInput.focus();
});

/**
 * TODO [Skilled]:
 * Tambahkan validasi input sebelum menyimpan data:
 *  - Tampilkan alert() dan hentikan proses jika judul kosong
 *  - Tampilkan alert() dan hentikan proses jika nominal kurang dari 1
 */
function validateTransaction(title, amount) {
  if (title.trim() === "") {
    alert("Judul transaksi tidak boleh kosong!");
    return false;
  }

  if (amount < 1) {
    alert("Nominal transaksi harus minimal Rp1!");
    return false;
  }

  return true;
}

/**
 * TODO [Advanced]:
 * Setiap kali data transaksi berubah, perbarui Panel Dasbor:
 *  - Hitung total pemasukan, total pengeluaran, dan saldo (pemasukan - pengeluaran)
 *  - Tampilkan hasilnya ke elemen yang sesuai di HTML
 */
function updateSummary() {
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else {
      totalExpense += transaction.amount;
    }
  });

  const balance = totalIncome - totalExpense;

  balanceElement.textContent = formatCurrency(balance);
  incomeElement.textContent = formatCurrency(totalIncome);
  expenseElement.textContent = formatCurrency(totalExpense);
}

/**
 * ========================================================
 * Kriteria 2: Mengelola Penyimpanan Data (Web Storage API)
 * ========================================================
 */
/**
 * TODO [Basic]:
 * Data transaksi disimpan ke localStorage menggunakan JSON.stringify(), dan dimuat kembali saat halaman dibuka menggunakan JSON.parse().
 *  - Tombol "Hapus" berfungsi: transaksi yang dihapus langsung hilang dari layar dan dari localStorage.
 */
function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);

  saveTransactions();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

/**
 * TODO [Skilled]:
 * Tombol "Edit" berfungsi: saat ditekan, formulir (#transactionForm) secara otomatis terisi dengan data transaksi yang dipilih.
 *  - Pengguna dapat mengubah data lalu menyimpan perubahan.
 *  - Formulir kembali ke mode "Tambah" setelah pembaruan selesai.
 */
function editTransaction(id) {
  const transaction = transactions.find((item) => item.id === id);

  if (!transaction) return;

  titleInput.value = transaction.title;
  amountInput.value = transaction.amount;
  dateInput.value = transaction.date;
  typeInput.value = transaction.type;

  editingTransactionId = id;
}

/**
 * TODO [Advanced]:
 * Gunakan Custom Event sebagai penghubung antara perubahan data dan pembaruan tampilan:
 *  - Kirim sinyal dengan document.dispatchEvent(new Event('transaction:updated')) setiap kali data berubah
 *  - Pasang satu listener untuk event tersebut yang memanggil fungsi render dan update dasbor
 */
document.addEventListener(RENDER_EVENT, function () {
  renderTransactions();
  updateSummary();
});

/**
 * ========================================================
 * Kriteria 3: Fitur Interaktif (Pindah Kategori dan Pencarian)
 * ========================================================
 */
/**
 * TODO [Basic]:
 * Tambahkan tombol "Ubah Tipe" pada setiap kartu transaksi:
 *  - Saat diklik, ubah tipe transaksi: 'income' → 'expense' atau 'expense' → 'income'
 *  - Simpan perubahan ke localStorage dan perbarui tampilan
 */
function toggleTransactionType(id) {
  const transaction = transactions.find((item) => item.id === id);

  if (!transaction) return;

  transaction.type = transaction.type === "income" ? "expense" : "income";

  saveTransactions();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

/**
 * TODO [Skilled]:
 * Tambahkan event listener 'input' pada kolom pencarian:
 *  - Filter array transaksi berdasarkan kecocokan kata kunci dengan judul transaksi
 *  - Tampilkan hanya transaksi yang judulnya mengandung kata kunci tersebut
 */
searchInput.addEventListener("input", function () {
  const keyword = this.value.trim().toLowerCase();

  if (keyword === "") {
    resetSearch();
    return;
  }

  const filteredTransactions = transactions.filter((transaction) =>
    transaction.title.toLowerCase().includes(keyword),
  );

  renderTransactions(filteredTransactions);
});

/**
 * TODO [Advanced]:
 * Pastikan fitur pencarian berjalan dengan baik di semua kondisi:
 *  - Saat kolom pencarian dikosongkan, tampilkan kembali seluruh daftar transaksi
 */
function resetSearch() {
  if (searchInput.value.trim() === "") {
    renderTransactions();
  }
}

loadTransactions();
document.dispatchEvent(new Event(RENDER_EVENT));
