// Sample Data
const sampleBooks = [
    { id: 1, title: "The Midnight Library", author: "Matt Haig", isbn: "9780525559474", category: "Fiction", copies: 3, available: 2 },
    { id: 2, title: "Atomic Habits", author: "James Clear", isbn: "9780735211292", category: "Non-Fiction", copies: 5, available: 3 },
    { id: 3, title: "Dune", author: "Frank Herbert", isbn: "9780441013593", category: "Science Fiction", copies: 4, available: 1 },
    { id: 4, title: "Sapiens", author: "Yuval Noah Harari", isbn: "9780062316097", category: "History", copies: 3, available: 3 },
    { id: 5, title: "The Hobbit", author: "J.R.R. Tolkien", isbn: "9780547928227", category: "Fantasy", copies: 6, available: 4 }
];

const sampleUsers = [
    { id: 1, name: "John Doe", email: "john@example.com", role: "user", joined: "2024-01-15", borrowed: 2 },
    { id: 2, name: "Sarah Smith", email: "sarah@example.com", role: "user", joined: "2024-02-20", borrowed: 1 },
    { id: 3, name: "Mike Johnson", email: "mike@example.com", role: "staff", joined: "2024-03-10", borrowed: 3 },
    { id: 4, name: "Emily Brown", email: "emily@example.com", role: "user", joined: "2024-09-13", borrowed: 0 },
    { id: 5, name: "Admin User", email: "admin@livres.com", role: "admin", joined: "2024-01-01", borrowed: 0 }
];

const sampleTransactions = [
    { id: 1, userId: 1, bookId: 2, type: "borrow", date: "2024-10-01", dueDate: "2024-10-15", penalty: 0 },
    { id: 2, userId: 2, bookId: 3, type: "borrow", date: "2024-09-28", dueDate: "2024-10-12", penalty: 10 },
    { id: 3, userId: 3, bookId: 1, type: "borrow", date: "2024-10-14", dueDate: "2024-10-28", penalty: 0 },
    { id: 4, userId: 1, bookId: 5, type: "borrow", date: "2024-10-10", dueDate: "2024-10-24", penalty: 0 }
];

// Initialize data from localStorage or use sample data
let books = JSON.parse(localStorage.getItem('livres_books')) || sampleBooks;
let users = JSON.parse(localStorage.getItem('livres_users')) || sampleUsers;
let transactions = JSON.parse(localStorage.getItem('livres_transactions')) || sampleTransactions;

// DOM Elements
const elements = {
    totalBooks: document.getElementById('total-books'),
    availableBooks: document.getElementById('available-books'),
    borrowedBooks: document.getElementById('borrowed-books'),
    totalUsers: document.getElementById('total-users'),
    booksTableBody: document.getElementById('books-table-body'),
    usersTableBody: document.getElementById('users-table-body'),
    transactionsTableBody: document.getElementById('transactions-table-body'),
    currentUser: document.getElementById('current-user'),
    userRole: document.getElementById('user-role'),
    bookSearch: document.getElementById('bookSearch'),
    
    // Modals
    modals: {
        addBook: document.getElementById('addBookModal'),
        borrowBook: document.getElementById('borrowBookModal'),
        returnBook: document.getElementById('returnBookModal'),
        addUser: document.getElementById('addUserModal')
    },
    
    // Buttons
    addBookBtn: document.getElementById('addBookBtn'),
    borrowBookBtn: document.getElementById('borrowBookBtn'),
    returnBookBtn: document.getElementById('returnBookBtn'),
    addUserBtn: document.getElementById('addUserBtn'),
    
    // Forms
    addBookForm: document.getElementById('addBookForm'),
    borrowBookForm: document.getElementById('borrowBookForm'),
    returnBookForm: document.getElementById('returnBookForm'),
    addUserForm: document.getElementById('addUserForm'),
    
    // Selects
    borrowUser: document.getElementById('borrowUser'),
    borrowBook: document.getElementById('borrowBook'),
    returnTransaction: document.getElementById('returnTransaction'),
    
    // Return details
    returnBookTitle: document.getElementById('returnBookTitle'),
    returnBorrower: document.getElementById('returnBorrower'),
    returnDueDate: document.getElementById('returnDueDate'),
    daysLate: document.getElementById('daysLate'),
    penaltyAmount: document.getElementById('penaltyAmount'),
    bookCondition: document.getElementById('bookCondition')
};

// Tab functionality
document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        const tabId = button.dataset.tab;
        
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Show corresponding tab content
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        document.getElementById(`${tabId}-tab`).classList.add('active');
    });
});

// Modal functionality
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal when clicking X or cancel button
document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.modal').forEach(modal => closeModal(modal));
    });
});

// Close modal when clicking outside
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });
});

// Open modals
elements.addBookBtn.addEventListener('click', () => openModal(elements.modals.addBook));
elements.borrowBookBtn.addEventListener('click', () => {
    populateBorrowSelects();
    openModal(elements.modals.borrowBook);
});
elements.returnBookBtn.addEventListener('click', () => {
    populateReturnSelect();
    openModal(elements.modals.returnBook);
});
elements.addUserBtn.addEventListener('click', () => openModal(elements.modals.addUser));

// Update user role display
elements.userRole.addEventListener('change', (e) => {
    elements.currentUser.textContent = e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1);
});

// Book search functionality
elements.bookSearch.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.isbn.includes(searchTerm)
    );
    renderBooksTable(filteredBooks);
});

// Calculate statistics
function updateStats() {
    const totalBooks = books.reduce((sum, book) => sum + book.copies, 0);
    const availableBooks = books.reduce((sum, book) => sum + book.available, 0);
    const borrowedBooks = totalBooks - availableBooks;
    const totalUsers = users.length;
    
    elements.totalBooks.textContent = totalBooks;
    elements.availableBooks.textContent = availableBooks;
    elements.borrowedBooks.textContent = borrowedBooks;
    elements.totalUsers.textContent = totalUsers;
}

// Render books table
function renderBooksTable(booksToRender = books) {
    elements.booksTableBody.innerHTML = '';
    
    booksToRender.forEach(book => {
        const row = document.createElement('tr');
        const statusClass = book.available > 0 ? 'status-available' : 'status-borrowed';
        const statusText = book.available > 0 ? 'Available' : 'Borrowed';
        
        row.innerHTML = `
            <td>B${book.id.toString().padStart(3, '0')}</td>
            <td><strong>${book.title}</strong></td>
            <td>${book.author}</td>
            <td>${book.isbn}</td>
            <td>${book.category}</td>
            <td><span class="status-badge ${statusClass}">${statusText} (${book.available}/${book.copies})</span></td>
            <td class="action-buttons">
                <button class="action-btn btn-primary" onclick="editBook(${book.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn btn-danger" onclick="deleteBook(${book.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        elements.booksTableBody.appendChild(row);
    });
}

// Render users table
function renderUsersTable() {
    elements.usersTableBody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        const roleColor = user.role === 'admin' ? 'danger' : user.role === 'staff' ? 'warning' : 'primary';
        
        row.innerHTML = `
            <td>U${user.id.toString().padStart(3, '0')}</td>
            <td><strong>${user.name}</strong></td>
            <td>${user.email}</td>
            <td><span class="status-badge status-${roleColor}">${user.role.toUpperCase()}</span></td>
            <td>${user.joined}</td>
            <td>${user.borrowed}</td>
            <td class="action-buttons">
                <button class="action-btn btn-warning" onclick="editUser(${user.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn btn-danger" onclick="deleteUser(${user.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        elements.usersTableBody.appendChild(row);
    });
}

// Render transactions table
function renderTransactionsTable() {
    elements.transactionsTableBody.innerHTML = '';
    
    const recentTransactions = transactions.slice(-10).reverse();
    
    recentTransactions.forEach(transaction => {
        const user = users.find(u => u.id === transaction.userId);
        const book = books.find(b => b.id === transaction.bookId);
        const typeColor = transaction.type === 'borrow' ? 'borrow' : 'return';
        const typeIcon = transaction.type === 'borrow' ? '↗️' : '↘️';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>T${transaction.id.toString().padStart(3, '0')}</td>
            <td>${user?.name || 'Unknown User'}</td>
            <td>${book?.title || 'Unknown Book'}</td>
            <td><span class="update-type ${typeColor}">${typeIcon} ${transaction.type.toUpperCase()}</span></td>
            <td>${transaction.date}</td>
            <td>${transaction.dueDate}</td>
            <td>${transaction.penalty > 0 ? `$${transaction.penalty}` : 'None'}</td>
        `;
        elements.transactionsTableBody.appendChild(row);
    });
}

// Populate borrow selects
function populateBorrowSelects() {
    // Populate users
    elements.borrowUser.innerHTML = '<option value="">Select a user...</option>';
    users.forEach(user => {
        if (user.role === 'user') {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.name} (${user.email})`;
            elements.borrowUser.appendChild(option);
        }
    });
    
    // Populate available books
    elements.borrowBook.innerHTML = '<option value="">Select a book...</option>';
    books.forEach(book => {
        if (book.available > 0) {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = `${book.title} by ${book.author} (${book.available} available)`;
            elements.borrowBook.appendChild(option);
        }
    });
}

// Populate return select
function populateReturnSelect() {
    elements.returnTransaction.innerHTML = '<option value="">Select a transaction...</option>';
    
    transactions.forEach(transaction => {
        if (transaction.type === 'borrow') {
            const user = users.find(u => u.id === transaction.userId);
            const book = books.find(b => b.id === transaction.bookId);
            
            if (user && book) {
                const option = document.createElement('option');
                option.value = transaction.id;
                option.textContent = `${book.title} - Borrowed by ${user.name}`;
                option.dataset.transaction = JSON.stringify(transaction);
                elements.returnTransaction.appendChild(option);
            }
        }
    });
}

// Handle return transaction selection
elements.returnTransaction.addEventListener('change', (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    if (selectedOption.value) {
        const transaction = JSON.parse(selectedOption.dataset.transaction);
        const user = users.find(u => u.id === transaction.userId);
        const book = books.find(b => b.id === transaction.bookId);
        
        // Calculate days late
        const dueDate = new Date(transaction.dueDate);
        const today = new Date();
        const daysLate = Math.max(0, Math.floor((today - dueDate) / (1000 * 60 * 60 * 24)));
        
        // Update display
        elements.returnBookTitle.textContent = book?.title || 'Unknown';
        elements.returnBorrower.textContent = user?.name || 'Unknown';
        elements.returnDueDate.textContent = transaction.dueDate;
        elements.daysLate.textContent = daysLate;
        
        // Calculate penalty
        let penalty = daysLate * 2; // $2 per day
        
        // Update penalty based on condition
        updatePenaltyAmount(penalty);
    }
});

// Update penalty based on book condition
elements.bookCondition.addEventListener('change', (e) => {
    const daysLate = parseInt(elements.daysLate.textContent);
    let penalty = daysLate * 2;
    
    switch(e.target.value) {
        case 'minor':
            penalty += 10;
            break;
        case 'major':
            penalty += 30;
            break;
        case 'lost':
            const selectedOption = elements.returnTransaction.options[elements.returnTransaction.selectedIndex];
            if (selectedOption.value) {
                const transaction = JSON.parse(selectedOption.dataset.transaction);
                const book = books.find(b => b.id === transaction.bookId);
                // Assuming book price is $20 + $20 fee
                penalty = 40;
            }
            break;
    }
    
    elements.penaltyAmount.textContent = `$${penalty}`;
});

function updatePenaltyAmount(penalty) {
    elements.penaltyAmount.textContent = `$${penalty}`;
}

// Form submissions
elements.addBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newBook = {
        id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        isbn: document.getElementById('bookIsbn').value,
        category: document.getElementById('bookCategory').value,
        copies: parseInt(document.getElementById('bookCopies').value),
        available: parseInt(document.getElementById('bookCopies').value)
    };
    
    books.push(newBook);
    saveToLocalStorage();
    renderBooksTable();
    updateStats();
    
    // Add to updates
    addUpdate('NEW', `New Book Added: "${newBook.title}"`, `Added by ${elements.currentUser.textContent} | Available for borrowing`);
    
    // Reset form and close modal
    elements.addBookForm.reset();
    closeModal(elements.modals.addBook);
    
    alert('Book added successfully!');
});

elements.borrowBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const userId = parseInt(elements.borrowUser.value);
    const bookId = parseInt(elements.borrowBook.value);
    const duration = parseInt(elements.borrowDuration.value);
    
    const user = users.find(u => u.id === userId);
    const book = books.find(b => b.id === bookId);
    
    if (!user || !book) {
        alert('Invalid selection!');
        return;
    }
    
    if (book.available <= 0) {
        alert('No copies available!');
        return;
    }
    
    // Update book availability
    book.available--;
    
    // Update user's borrowed count
    user.borrowed++;
    
    // Create transaction
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + duration);
    
    const newTransaction = {
        id: transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1,
        userId,
        bookId,
        type: 'borrow',
        date: today.toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        penalty: 0
    };
    
    transactions.push(newTransaction);
    saveToLocalStorage();
    
    // Update displays
    renderBooksTable();
    renderUsersTable();
    renderTransactionsTable();
    updateStats();
    
    // Add to updates
    addUpdate('BORROW', `Book Borrowed: "${book.title}"`, `Borrowed by ${user.name} | Due: ${newTransaction.dueDate}`);
    
    // Reset form and close modal
    elements.borrowBookForm.reset();
    closeModal(elements.modals.borrowBook);
    
    alert(`Book borrowed successfully! Due date: ${newTransaction.dueDate}`);
});

elements.returnBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const transactionId = parseInt(elements.returnTransaction.value);
    const condition = elements.bookCondition.value;
    
    const transactionIndex = transactions.findIndex(t => t.id === transactionId);
    if (transactionIndex === -1) {
        alert('Transaction not found!');
        return;
    }
    
    const transaction = transactions[transactionIndex];
    const user = users.find(u => u.id === transaction.userId);
    const book = books.find(b => b.id === transaction.bookId);
    
    if (!user || !book) {
        alert('Invalid transaction data!');
        return;
    }
    
    // Calculate final penalty
    const daysLate = parseInt(elements.daysLate.textContent);
    let penalty = daysLate * 2;
    
    switch(condition) {
        case 'minor':
            penalty += 10;
            break;
        case 'major':
            penalty += 30;
            break;
        case 'lost':
            penalty = 40; // $20 book price + $20 fee
            break;
    }
    
    // Update transaction
    transactions[transactionIndex].type = 'return';
    transactions[transactionIndex].penalty = penalty;
    
    // Update book availability (unless lost)
    if (condition !== 'lost') {
        book.available++;
    } else {
        book.copies--; // Reduce total copies if lost
    }
    
    // Update user's borrowed count
    user.borrowed = Math.max(0, user.borrowed - 1);
    
    saveToLocalStorage();
    
    // Update displays
    renderBooksTable();
    renderUsersTable();
    renderTransactionsTable();
    updateStats();
    
    // Add to updates
    const updateType = penalty > 0 ? 'PENALTY' : 'RETURN';
    const updateMessage = penalty > 0 ? 
        `Late Return Penalty Applied` : 
        `Book Returned: "${book.title}"`;
    const updateDetails = penalty > 0 ?
        `User: ${user.name} | Book: "${book.title}" | Penalty: $${penalty}` :
        `Returned by ${user.name} | ${condition === 'lost' ? 'Book marked as lost' : 'No penalty applied'}`;
    
    addUpdate(updateType, updateMessage, updateDetails);
    
    // Reset form and close modal
    elements.returnBookForm.reset();
    closeModal(elements.modals.returnBook);
    
    if (penalty > 0) {
        alert(`Book returned with penalty: $${penalty}`);
    } else {
        alert('Book returned successfully!');
    }
});

elements.addUserForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        role: document.getElementById('userRole').value,
        phone: document.getElementById('userPhone').value || '',
        joined: new Date().toISOString().split('T')[0],
        borrowed: 0
    };
    
    users.push(newUser);
    saveToLocalStorage();
    renderUsersTable();
    updateStats();
    
    // Add to updates
    addUpdate('NEW', `New User Registered`, `Name: ${newUser.name} | Role: ${newUser.role} | ID: U${newUser.id.toString().padStart(3, '0')}`);
    
    // Reset form and close modal
    elements.addUserForm.reset();
    closeModal(elements.modals.addUser);
    
    alert('User added successfully!');
});

// Book management functions
function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (book) {
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookIsbn').value = book.isbn;
        document.getElementById('bookCategory').value = book.category;
        document.getElementById('bookCopies').value = book.copies;
        
        // Change button text
        const submitBtn = elements.addBookForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update Book';
        submitBtn.onclick = (e) => {
            e.preventDefault();
            updateBook(bookId);
        };
        
        openModal(elements.modals.addBook);
    }
}

function updateBook(bookId) {
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex !== -1) {
        books[bookIndex] = {
            ...books[bookIndex],
            title: document.getElementById('bookTitle').value,
            author: document.getElementById('bookAuthor').value,
            isbn: document.getElementById('bookIsbn').value,
            category: document.getElementById('bookCategory').value,
            copies: parseInt(document.getElementById('bookCopies').value)
        };
        
        saveToLocalStorage();
        renderBooksTable();
        updateStats();
        
        // Reset form
        const submitBtn = elements.addBookForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Add Book';
        submitBtn.onclick = null;
        
        closeModal(elements.modals.addBook);
        alert('Book updated successfully!');
    }
}

function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        const bookIndex = books.findIndex(b => b.id === bookId);
        if (bookIndex !== -1) {
            books.splice(bookIndex, 1);
            saveToLocalStorage();
            renderBooksTable();
            updateStats();
            alert('Book deleted successfully!');
        }
    }
}

// User management functions
function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userPhone').value = user.phone || '';
        
        // Change button text
        const submitBtn = elements.addUserForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Update User';
        submitBtn.onclick = (e) => {
            e.preventDefault();
            updateUser(userId);
        };
        
        openModal(elements.modals.addUser);
    }
}

function updateUser(userId) {
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        users[userIndex] = {
            ...users[userIndex],
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            role: document.getElementById('userRole').value,
            phone: document.getElementById('userPhone').value || ''
        };
        
        saveToLocalStorage();
        renderUsersTable();
        
        // Reset form
        const submitBtn = elements.addUserForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Add User';
        submitBtn.onclick = null;
        
        closeModal(elements.modals.addUser);
        alert('User updated successfully!');
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            // Check if user has borrowed books
            const borrowedBooks = transactions.filter(t => 
                t.userId === userId && t.type === 'borrow'
            ).length;
            
            if (borrowedBooks > 0) {
                alert('Cannot delete user with borrowed books!');
                return;
            }
            
            users.splice(userIndex, 1);
            saveToLocalStorage();
            renderUsersTable();
            updateStats();
            alert('User deleted successfully!');
        }
    }
}

// Add update to updates list
function addUpdate(type, title, details) {
    const updatesList = document.querySelector('.updates-list');
    const updateItem = document.createElement('div');
    updateItem.className = 'update-item';
    
    const today = new Date();
    const timeString = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateString = today.toLocaleDateString([], { month: 'short', day: 'numeric' });
    
    updateItem.innerHTML = `
        <div class="update-header">
            <span class="update-date">${dateString}, ${timeString}</span>
            <span class="update-type ${type.toLowerCase()}">${type}</span>
        </div>
        <h3>${title}</h3>
        <p>${details}</p>
    `;
    
    // Add to top of updates list
    updatesList.insertBefore(updateItem, updatesList.firstChild);
    
    // Limit to 10 updates
    const allUpdates = updatesList.querySelectorAll('.update-item');
    if (allUpdates.length > 10) {
        updatesList.removeChild(allUpdates[allUpdates.length - 1]);
    }
}

// Save data to localStorage
function saveToLocalStorage() {
    localStorage.setItem('livres_books', JSON.stringify(books));
    localStorage.setItem('livres_users', JSON.stringify(users));
    localStorage.setItem('livres_transactions', JSON.stringify(transactions));
}

// Initialize the application
function init() {
    updateStats();
    renderBooksTable();
    renderUsersTable();
    renderTransactionsTable();
    
    // Show welcome message
    setTimeout(() => {
        addUpdate('SYSTEM', 'System Started', 'Livres Library Management System is now running');
    }, 1000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);