// Format currency to IDR
function formatCurrency(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(value);
}

// Format date to YYYY-MM-DD
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Determine interest rate based on tenor
function getBungaRate(tenor) {
    if (tenor <= 12) return 0.12;
    if (tenor > 12 && tenor < 24) return 0.14;
    return 0.165;
}

// Main calculation function
function hitungAngsuran(event) {
    // Get form values
    const clientName = document.getElementById('clientName').value.trim();
    const contractNo = document.getElementById('contractNo').value.trim();
    const carType = document.getElementById('carType').value.trim();
    const otr = parseFloat(document.getElementById('otr').value);
    const dpPercent = parseFloat(document.getElementById('dpPercent').value);
    const tenor = parseInt(document.getElementById('tenor').value);

    // Validation
    const errorBox = document.getElementById('errorBox');
    if (!clientName || !contractNo || !carType || !otr || !dpPercent || !tenor) {
        errorBox.textContent = 'Mohon isi semua field dengan benar!';
        errorBox.classList.remove('hidden');
        return false;
    }

    if (otr <= 0 || dpPercent < 0 || dpPercent > 100 || tenor <= 0) {
        errorBox.textContent = 'Input tidak valid! Cek kembali nilai yang Anda masukkan.';
        errorBox.classList.remove('hidden');
        return false;
    }

    errorBox.classList.add('hidden');

    // Calculations
    const dp = (dpPercent / 100) * otr;
    const pokok = otr - dp;
    const bunga = getBungaRate(tenor);
    const tenorTahun = tenor / 12;
    const totalBunga = pokok * bunga * tenorTahun;
    const totalBayar = pokok + totalBunga;
    const angsuranPerBulan = totalBayar / tenor;

    // Display summary
    document.getElementById('summaryContractNo').textContent = contractNo;
    document.getElementById('summaryClientName').textContent = clientName;
    document.getElementById('summaryCarType').textContent = carType;
    document.getElementById('summaryOTR').textContent = formatCurrency(otr);
    document.getElementById('summaryDP').textContent = formatCurrency(dp) + ` (${dpPercent}%)`;
    document.getElementById('summaryPokok').textContent = formatCurrency(pokok);
    document.getElementById('summaryTenor').textContent = `${tenor} bulan (${tenorTahun.toFixed(1)} tahun)`;
    document.getElementById('summaryBunga').textContent = `${(bunga * 100)}%`;
    document.getElementById('summaryTotalBunga').textContent = formatCurrency(totalBunga);
    document.getElementById('summaryTotalBayar').textContent = formatCurrency(totalBayar);

    // Display main result
    document.getElementById('mainResult').textContent = formatCurrency(angsuranPerBulan);

    // Display calculation steps
    const stepsHTML = `
        <li>Down Payment = ${dpPercent}% × ${formatCurrency(otr)} = <code>${formatCurrency(dp)}</code></li>
        <li>Pokok Pinjaman = ${formatCurrency(otr)} - ${formatCurrency(dp)} = <code>${formatCurrency(pokok)}</code></li>
        <li>Suku Bunga = <code>${(bunga * 100)}%</code> (berdasarkan tenor ${tenor} bulan)</li>
        <li>Total Bunga = ${formatCurrency(pokok)} × ${(bunga * 100)}% × ${tenorTahun.toFixed(1)} tahun = <code>${formatCurrency(totalBunga)}</code></li>
        <li>Total Pembayaran = ${formatCurrency(pokok)} + ${formatCurrency(totalBunga)} = <code>${formatCurrency(totalBayar)}</code></li>
        <li>Angsuran Per Bulan = ${formatCurrency(totalBayar)} ÷ ${tenor} bulan = <code>${formatCurrency(angsuranPerBulan)}</code></li>
    `;
    document.getElementById('calculationSteps').innerHTML = stepsHTML;

    // Generate schedule
    let scheduleHTML = '';
    const startDate = new Date(2024, 0, 25); 

    for (let i = 1; i <= tenor; i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + (i - 1));

        scheduleHTML += `
            <tr>
                <td>${i}</td>
                <td>${formatCurrency(angsuranPerBulan)}</td>
                <td>${formatDate(dueDate)}</td>
            </tr>
        `;
    }
    document.getElementById('scheduleTable').innerHTML = scheduleHTML;

    // Show results
    document.getElementById('results').classList.add('show');

    return false;
}

// Handle form submission
function handleSubmit(event) {
    event.preventDefault();
    return hitungAngsuran(event);
}

// Auto-calculate on page load
window.addEventListener('load', () => {
    hitungAngsuran();
});