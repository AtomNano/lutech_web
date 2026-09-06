const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');

// Require upload proof if manual or bank transfer
// First, find the submit button disabled condition
const btnTarget = `              <button
                type="button"
                id="submit-confirm-payment-btn"
                disabled={isProcessing}
                onClick={handleConfirmPayment}`;

const btnReplacement = `              <button
                type="button"
                id="submit-confirm-payment-btn"
                disabled={isProcessing || !proofImage}
                onClick={handleConfirmPayment}`;

code = code.replace(btnTarget, btnReplacement);

// Find the Optional text
const labelTarget = 'Upload Bukti Transfer / Screenshot (Opsional)';
const labelReplacement = 'Upload Bukti Transfer / Screenshot (WAJIB)';
code = code.replace(labelTarget, labelReplacement);

// Find the Xendit button creation logic 
// wait, Xendit is 'online'. Let's ensure proofImage is not required for 'online'
// Wait, the 'Saya Sudah Bayar' button is ONLY shown if NOT 'online'!
// Ah, let's verify if the 'Saya Sudah Bayar' button is hidden for 'online'.
// It is! If selectedMethod === 'online', it shows the Xendit CTA instead!

fs.writeFileSync('src/components/PaymentModal.tsx', code);
