// Contact Management App - JavaScript

class ContactManager {
    constructor() {
        this.contacts = this.loadContacts();
        this.editingId = null;
        this.initializeEventListeners();
        this.renderContacts();
    }

    // Load contacts from localStorage
    loadContacts() {
        const saved = localStorage.getItem('contacts');
        return saved ? JSON.parse(saved) : [];
    }

    // Save contacts to localStorage
    saveContacts() {
        localStorage.setItem('contacts', JSON.stringify(this.contacts));
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Add contact form submission
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addContact();
        });

        // Save edited contact
        document.getElementById('saveEditBtn').addEventListener('click', () => {
            this.saveEditedContact();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchContacts(e.target.value);
        });
    }

    // Add new contact
    addContact() {
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const address = document.getElementById('address').value.trim();

        // Validation
        if (!firstName || !lastName || !email || !phone) {
            this.showAlert('Please fill in all required fields', 'warning');
            return;
        }

        // Check for duplicate email
        if (this.contacts.some(c => c.email === email)) {
            this.showAlert('This email already exists in your contacts', 'danger');
            return;
        }

        const contact = {
            id: Date.now(),
            firstName,
            lastName,
            email,
            phone,
            address,
            createdAt: new Date().toLocaleDateString()
        };

        this.contacts.push(contact);
        this.saveContacts();
        this.renderContacts();
        this.clearForm();
        this.showAlert(`${firstName} ${lastName} added successfully!`, 'success');
    }

    // Delete contact
    deleteContact(id) {
        if (confirm('Are you sure you want to delete this contact?')) {
            const contact = this.contacts.find(c => c.id === id);
            const contactName = `${contact.firstName} ${contact.lastName}`;
            
            this.contacts = this.contacts.filter(c => c.id !== id);
            this.saveContacts();
            this.renderContacts();
            this.showAlert(`${contactName} deleted successfully!`, 'info');
        }
    }

    // Open edit modal
    openEditModal(id) {
        this.editingId = id;
        const contact = this.contacts.find(c => c.id === id);

        document.getElementById('editFirstName').value = contact.firstName;
        document.getElementById('editLastName').value = contact.lastName;
        document.getElementById('editEmail').value = contact.email;
        document.getElementById('editPhone').value = contact.phone;
        document.getElementById('editAddress').value = contact.address;

        const editModal = new bootstrap.Modal(document.getElementById('editModal'));
        editModal.show();
    }

    // Save edited contact
    saveEditedContact() {
        const firstName = document.getElementById('editFirstName').value.trim();
        const lastName = document.getElementById('editLastName').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const phone = document.getElementById('editPhone').value.trim();
        const address = document.getElementById('editAddress').value.trim();

        if (!firstName || !lastName || !email || !phone) {
            this.showAlert('Please fill in all required fields', 'warning');
            return;
        }

        const contact = this.contacts.find(c => c.id === this.editingId);
        
        // Check for duplicate email (excluding current contact)
        if (this.contacts.some(c => c.email === email && c.id !== this.editingId)) {
            this.showAlert('This email already exists in your contacts', 'danger');
            return;
        }

        contact.firstName = firstName;
        contact.lastName = lastName;
        contact.email = email;
        contact.phone = phone;
        contact.address = address;

        this.saveContacts();
        this.renderContacts();
        this.editingId = null;

        bootstrap.Modal.getInstance(document.getElementById('editModal')).hide();
        this.showAlert(`${firstName} ${lastName} updated successfully!`, 'success');
    }

    // View contact details
    viewContact(id) {
        const contact = this.contacts.find(c => c.id === id);
        const details = `
            <div class="contact-details">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <p><strong>First Name:</strong></p>
                        <p>${contact.firstName}</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Last Name:</strong></p>
                        <p>${contact.lastName}</p>
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-md-6">
                        <p><strong>Email:</strong></p>
                        <p><a href="mailto:${contact.email}">${contact.email}</a></p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Phone:</strong></p>
                        <p><a href="tel:${contact.phone}">${contact.phone}</a></p>
                    </div>
                </div>
                ${contact.address ? `
                <div class="row mb-3">
                    <div class="col-md-12">
                        <p><strong>Address:</strong></p>
                        <p>${contact.address}</p>
                    </div>
                </div>
                ` : ''}
                <div class="row">
                    <div class="col-md-12">
                        <p><strong>Added on:</strong></p>
                        <p>${contact.createdAt}</p>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('viewContactDetails').innerHTML = details;
        const viewModal = new bootstrap.Modal(document.getElementById('viewModal'));
        viewModal.show();
    }

    // Search contacts
    searchContacts(query) {
        const searchTerm = query.toLowerCase();
        const filtered = this.contacts.filter(contact => 
            contact.firstName.toLowerCase().includes(searchTerm) ||
            contact.lastName.toLowerCase().includes(searchTerm) ||
            contact.email.toLowerCase().includes(searchTerm) ||
            contact.phone.includes(searchTerm)
        );

        this.renderContacts(filtered);
    }

    // Render contacts list
    renderContacts(contactsList = this.contacts) {
        const contactsContainer = document.getElementById('contactsList');

        if (contactsList.length === 0) {
            contactsContainer.innerHTML = `
                <div class="col-12">
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p class="mt-3">No contacts found. Add one to get started!</p>
                    </div>
                </div>
            `;
            return;
        }

        contactsContainer.innerHTML = contactsList.map(contact => `
            <div class="col-md-6">
                <div class="contact-card">
                    <h6>
                        <i class="fas fa-user-circle"></i>
                        ${contact.firstName} ${contact.lastName}
                    </h6>
                    <div class="contact-info">
                        <i class="fas fa-envelope"></i>
                        <strong>Email:</strong> <a href="mailto:${contact.email}">${contact.email}</a>
                    </div>
                    <div class="contact-info">
                        <i class="fas fa-phone"></i>
                        <strong>Phone:</strong> <a href="tel:${contact.phone}">${contact.phone}</a>
                    </div>
                    ${contact.address ? `
                    <div class="contact-info">
                        <i class="fas fa-map-marker-alt"></i>
                        <strong>Address:</strong> ${contact.address}
                    </div>
                    ` : ''}
                    <div class="btn-group-contact">
                        <button class="btn btn-sm btn-info" onclick="contactManager.viewContact(${contact.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="contactManager.openEditModal(${contact.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="contactManager.deleteContact(${contact.id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Clear form
    clearForm() {
        document.getElementById('contactForm').reset();
        document.getElementById('firstName').focus();
    }

    // Show alert
    showAlert(message, type) {
        const alertId = 'alert-' + Date.now();
        const alertHTML = `
            <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
                <i class="fas fa-${this.getAlertIcon(type)}"></i>
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;

        const alertContainer = document.querySelector('.container-fluid');
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = alertHTML;
        alertContainer.insertBefore(tempDiv.firstElementChild, alertContainer.firstElementChild);

        setTimeout(() => {
            const alert = document.getElementById(alertId);
            if (alert) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 4000);
    }

    // Get alert icon based on type
    getAlertIcon(type) {
        const icons = {
            success: 'check-circle',
            danger: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Get total contacts count
    getTotalContacts() {
        return this.contacts.length;
    }

    // Export contacts as JSON
    exportContacts() {
        const dataStr = JSON.stringify(this.contacts, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'contacts_backup.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();

        this.showAlert('Contacts exported successfully!', 'success');
    }

    // Clear all contacts
    clearAllContacts() {
        if (confirm('Are you sure you want to delete all contacts? This action cannot be undone.')) {
            this.contacts = [];
            this.saveContacts();
            this.renderContacts();
            this.showAlert('All contacts deleted!', 'info');
        }
    }
}

// Initialize the app
let contactManager;
document.addEventListener('DOMContentLoaded', () => {
    contactManager = new ContactManager();
    console.log('Contact Management App loaded successfully!');
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N for new contact
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        document.getElementById('firstName').focus();
    }
    // Ctrl/Cmd + F for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});
