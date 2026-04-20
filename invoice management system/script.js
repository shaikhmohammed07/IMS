const listContainer = document.getElementById('invoice-list');
const detailContainer = document.getElementById('detail-panel');

let invoices = [];
let activeInvoiceId = null;

const formatCurrency = (num) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(num);
};

const formatDate = (dateStr) => {
    if (!dateStr || dateStr.includes('In')) return dateStr; // Fallback for old data
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr;
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
};

const parsePrice = (str) => {
    if (!str) return 0;
    // Strip everything except numbers and decimal point
    const cleanStr = str.toString().replace(/[^0-9.]/g, '');
    const val = parseFloat(cleanStr);
    return isNaN(val) ? 0 : val;
};

async function fetchInvoices() {
    try {
        const response = await fetch('api/get_invoices.php');
        invoices = await response.json();
        if (invoices.length > 0 && !activeInvoiceId) {
            activeInvoiceId = invoices[0].id;
        }
        renderList();
        renderDetail();
        updateWidgets();
    } catch (error) {
        console.error('Error fetching invoices:', error);
    }
}

function updateWidgets() {
    let totalReceivable = 0;
    let totalOverdue = 0;
    let totalNextMonth = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextMonth = new Date();
    nextMonth.setDate(today.getDate() + 30);

    invoices.forEach(inv => {
        const balance = parsePrice(inv.balanceDue);
        const dueDate = new Date(inv.dueDate);
        
        totalReceivable += balance;

        if (dueDate < today) {
            totalOverdue += balance;
        } else if (dueDate <= nextMonth) {
            totalNextMonth += balance;
        }
    });

    const overdueEl = document.getElementById('overdue-amount');
    const nextMonthEl = document.getElementById('receivable-next-month');
    const totalEl = document.getElementById('total-receivable');

    if (overdueEl) overdueEl.innerText = formatCurrency(totalOverdue).replace('₹', '').trim();
    if (nextMonthEl) nextMonthEl.innerText = formatCurrency(totalNextMonth).replace('₹', '').trim();
    if (totalEl) totalEl.innerText = formatCurrency(totalReceivable).replace('₹', '').trim();
}

function renderList() {
    listContainer.innerHTML = '';
    invoices.forEach(inv => {
        const isActive = inv.id === activeInvoiceId;
        const itemEl = document.createElement('div');
        itemEl.className = `invoice-item ${isActive ? 'active' : ''}`;
        itemEl.onclick = () => {
            activeInvoiceId = inv.id;
            renderList();
            renderDetail();
        };

        itemEl.innerHTML = `
            <img src="${inv.avatar}" alt="User Avatar" class="inv-img">
            <div class="inv-info">
                <div class="inv-id"># ${inv.id}</div>
                <div class="inv-date">${formatDate(inv.dueDate)}</div>
            </div>
            <div class="inv-status">${inv.status}</div>
            <div class="inv-amount">${formatCurrency(parsePrice(inv.amount))}</div>
        `;
        listContainer.appendChild(itemEl);
    });
}

function renderDetail() {
    const inv = invoices.find(i => i.id === activeInvoiceId);
    if (!inv) return;

    let itemsHtml = inv.items.map(item => `
        <div class="dc-item-card">
            <i class="ph ph-arrow-up-right"></i>
            <span class="dc-item-val">${formatCurrency(parsePrice(item.val))}</span>
            <span class="dc-item-name">${item.name} ${item.qty && item.qty > 1 ? `<small style="font-size: 0.75rem; color: var(--text-secondary); margin-left: 4px;">(x${item.qty})</small>` : ''}</span>
        </div>
    `).join('');

    // Add empty card if space permits (to match design)
    if (inv.items.length < 4) {
        itemsHtml += `<div class="dc-item-card empty"><i class="ph ph-plus" style="position:static;"></i></div>`;
    }

    detailContainer.innerHTML = `
        <div class="detail-content">
            <div class="dc-header">
                <div class="dc-col">
                    <span class="label">Invoice details</span>
                    <div class="dc-id">
                        # ${inv.id}
                        <span class="dc-status">${inv.status}</span>
                    </div>
                </div>
                
                <div class="dc-col">
                    <span class="label">Company</span>
                    <div class="company-logo">
                        <span>${inv.company}</span>
                        ${inv.companyIcon ? `<i class="ph-fill ${inv.companyIcon}"></i>` : ''}
                    </div>
                </div>

                <div class="dc-col">
                    <span class="label">Customer</span>
                    <div class="customer-info">
                        <img src="${inv.avatar}" alt="Customer">
                        <div>
                            <div class="cust-name">${inv.customerName}</div>
                            <div class="cust-role">Advance Paid: ${formatCurrency(parsePrice(inv.advance_payment))}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="dc-items">
                ${itemsHtml}
            </div>

            <div class="dc-footer">
                <div class="totals">
                    <div class="tot-col">
                        <div class="label">Sub Total</div>
                        <div class="tot-val">${formatCurrency(parsePrice(inv.subTotal))}</div>
                    </div>
                    <div class="tot-col">
                        <div class="label">Advance Paid</div>
                        <div class="tot-val">${formatCurrency(parsePrice(inv.advance_payment))}</div>
                    </div>
                    <div class="tot-col">
                        <div class="label">Balance Due</div>
                        <div class="tot-val">${formatCurrency(parsePrice(inv.balanceDue))}</div>
                    </div>
                </div>

                <div class="detail-actions">
                    <button class="action-icon" onclick="window.location.href='print-invoice.html?id=${inv.id}'" title="View Document"><i class="ph ph-file-text"></i></button>
                    <button class="action-btn-pay">Pay out now</button>
                </div>
            </div>
        </div>
    `;
}

// Set dynamic dates for filters
const updateFilterDates = () => {
    const d1 = document.getElementById('filter-date-1');
    const d2 = document.getElementById('filter-date-2');
    
    if (d1 && d2) {
        const now = new Date();
        const next = new Date();
        next.setMonth(now.getMonth() + 1);
        
        const options = { month: 'long', year: 'numeric' };
        d1.innerText = now.toLocaleDateString('en-US', options);
        d2.innerText = next.toLocaleDateString('en-US', options);
    }
};

// Initial render
fetchInvoices();
updateFilterDates();

// --- Modal and Form Logic ---
const modal = document.getElementById('create-modal');
const openModalBtn = document.getElementById('open-create-modal');
const closeBtns = document.querySelectorAll('.close-modal');
const form = document.getElementById('create-invoice-form');
const itemsContainer = document.getElementById('items-container');
const addItemBtn = document.getElementById('add-item-btn');

if (openModalBtn) {
    openModalBtn.addEventListener('click', () => {
        if(modal) {
            modal.style.display = 'flex';
            setTimeout(() => modal.classList.add('active'), 10);

            // Auto-set Date to Today + 7 days
            const dateInput = form.querySelector('input[name="dueDate"]');
            if (dateInput) {
                const futureDate = new Date();
                futureDate.setDate(futureDate.getDate() + 7);
                dateInput.value = futureDate.toISOString().split('T')[0];
            }

            // Attach event listener to advance payment for dynamic calculation
            const advInput = form.querySelector('input[name="advancePayment"]');
            if (advInput && !advInput.getAttribute('data-listener')) {
                advInput.addEventListener('input', calculateFormTotal);
                advInput.setAttribute('data-listener', 'true');
            }
        }
    });
}

closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if(modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.style.display = 'none', 400); // Wait for transition
        }
    });
});

if (addItemBtn) {
    addItemBtn.addEventListener('click', () => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.style.display = 'flex';
        row.style.gap = '0.5rem';
        row.style.marginTop = '0.5rem';
        row.innerHTML = `
            <input type="text" placeholder="Item Name" class="item-name" style="flex:1;" required>
            <input type="number" placeholder="Unit Price" class="item-val" style="width:130px;" min="0" step="0.01" required>
            <input type="number" placeholder="Qty" class="item-qty" value="1" min="1" style="width:70px;" required>
            <input type="text" class="item-total" style="width:120px; background:#f8f9fa; color:var(--text-secondary);" readonly placeholder="Total">
            <button type="button" class="icon-only rounded remove-item-btn"><i class="ph ph-trash"></i></button>
        `;
        itemsContainer.appendChild(row);
        
        row.querySelector('.item-val').addEventListener('input', calculateFormTotal);
        row.querySelector('.item-qty').addEventListener('input', calculateFormTotal);

        row.querySelector('.remove-item-btn').addEventListener('click', function() {
            row.remove();
            calculateFormTotal();
        });
    });
}

function calculateFormTotal() {
    const itemRows = itemsContainer.querySelectorAll('.item-row');
    let subTotal = 0;
    itemRows.forEach(row => {
        const unitPrice = parseFloat(row.querySelector('.item-val').value) || 0;
        const qty = parseInt(row.querySelector('.item-qty').value || '1') || 1;
        const lineTotal = unitPrice * qty;
        subTotal += lineTotal;
        // Update row's readonly total field
        const totalField = row.querySelector('.item-total');
        if (totalField) totalField.value = lineTotal > 0 ? formatCurrency(lineTotal) : '';
    });

    const advanceVal = parseFloat(form.querySelector('input[name="advancePayment"]').value) || 0;
    const balanceDue = subTotal - advanceVal;

    const amountInput = form.querySelector('input[name="amount"]');
    if (amountInput) {
        amountInput.value = balanceDue > 0 ? formatCurrency(balanceDue).replace('₹','').trim() : '0.00';
    }
}

// Add event listener to initial remove button and value/qty input
if (itemsContainer) {
    const initialItemVal = itemsContainer.querySelector('.item-val');
    if (initialItemVal) {
        initialItemVal.addEventListener('input', calculateFormTotal);
    }

    const initialItemQty = itemsContainer.querySelector('.item-qty');
    if (initialItemQty) {
        initialItemQty.addEventListener('input', calculateFormTotal);
    }

    const initialRemoveBtn = itemsContainer.querySelector('.remove-item-btn');
    if (initialRemoveBtn) {
        initialRemoveBtn.addEventListener('click', function(e) {
            e.target.closest('.item-row').remove();
            calculateFormTotal();
        });
    }
}

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Calculate totals from items for accuracy
        let totalVal = 0;
        const itemRows = itemsContainer.querySelectorAll('.item-row');
        data.items = [];
        itemRows.forEach(row => {
            const unitPrice = parseFloat(row.querySelector('.item-val').value) || 0;
            const qty = parseInt(row.querySelector('.item-qty').value || '1') || 1;
            const lineTotal = unitPrice * qty;   // unit_price × qty = item total
            totalVal += lineTotal;
            data.items.push({
                name: row.querySelector('.item-name').value,
                unit_price: unitPrice,            // store unit price separately
                val: formatCurrency(lineTotal),   // line total = unit_price × qty
                qty: qty
            });
        });

        const advanceVal = parseFloat(data.advancePayment) || 0;
        data.advancePayment = formatCurrency(advanceVal);

        data.amount = formatCurrency(totalVal - advanceVal).replace('₹', '').trim();
        data.subTotal = formatCurrency(totalVal);
        data.total = formatCurrency(totalVal);
        data.balanceDue = formatCurrency(totalVal - advanceVal);
        
        try {
            const res = await fetch('api/create_invoice.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if(result.status === 'success') {
                modal.classList.remove('active');
                setTimeout(() => modal.style.display = 'none', 400);
                form.reset();
                itemsContainer.innerHTML = `
                    <div class="item-row" style="display: flex; gap: 0.5rem;">
                        <input type="text" placeholder="Item Name" class="item-name" style="flex:1;" required>
                        <input type="number" placeholder="Unit Price" class="item-val" style="width:130px;" min="0" step="0.01" required>
                        <input type="number" placeholder="Qty" class="item-qty" value="1" min="1" style="width:70px;" required>
                        <input type="text" class="item-total" style="width:120px; background:#f8f9fa; color:var(--text-secondary);" readonly placeholder="Total">
                        <button type="button" class="icon-only rounded remove-item-btn"><i class="ph ph-trash"></i></button>
                    </div>
                `;
                // Reattach events
                const newItemVal = itemsContainer.querySelector('.item-val');
                const newItemQty = itemsContainer.querySelector('.item-qty');
                newItemVal.addEventListener('input', calculateFormTotal);
                newItemQty.addEventListener('input', calculateFormTotal);
                itemsContainer.querySelector('.remove-item-btn').addEventListener('click', function(e) {
                    e.target.closest('.item-row').remove();
                    calculateFormTotal();
                });
                
                await fetchInvoices(); // Refresh list
            } else {
                alert('Error: ' + result.error);
            }
        } catch(error) {
            console.error('Error submitting form', error);
            alert('Failed to connect to server.');
        }
    });
}

// Payment methods selection logic
document.querySelectorAll('.payment-methods .method').forEach(method => {
    method.addEventListener('click', () => {
        document.querySelectorAll('.payment-methods .method').forEach(m => m.classList.remove('method-active'));
        method.classList.add('method-active');
    });
});

// Nav pill logic
document.querySelectorAll('.nav-pill .nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-pill .nav-btn').forEach(b => {
            b.classList.remove('active');
            const dot = b.querySelector('.dot');
            if(dot) dot.remove();
        });
        btn.classList.add('active');
        btn.innerHTML = '<div class="dot"></div> ' + btn.innerHTML;
    });
});
