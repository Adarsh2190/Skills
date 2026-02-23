type PaythmOptions = {
  orderId: string;
  amount: number;
  upiId?: string | null;
  upiQrUrl?: string | null;
};

function loadScript(src: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Not in browser'));
  if (document.querySelector(`script[src="${src}"]`)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load script'));
    document.head.appendChild(s);
  });
}

export async function openPaythmCheckout(options: PaythmOptions): Promise<{ paythm_order_id: string; paythm_transaction_id: string }>{
  if (typeof document === 'undefined') throw new Error('Not in browser');
  const { orderId, amount, upiId, upiQrUrl } = options;

  return new Promise(async (resolve, reject) => {
    // Create modal
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.left = '0';
    overlay.style.top = '0';
    overlay.style.right = '0';
    overlay.style.bottom = '0';
    overlay.style.background = 'rgba(0,0,0,0.6)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';

    const modal = document.createElement('div');
    modal.style.background = '#0b1220';
    modal.style.color = '#fff';
    modal.style.padding = '20px';
    modal.style.borderRadius = '12px';
    modal.style.width = '360px';
    modal.style.maxWidth = '95%';
    modal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';

    const title = document.createElement('h3');
    title.innerText = `Pay ₹${(amount).toFixed(2)}`;
    title.style.marginTop = '0';
    modal.appendChild(title);

    if (upiQrUrl) {
      const img = document.createElement('img');
      img.src = upiQrUrl;
      img.alt = 'UPI QR';
      img.style.width = '260px';
      img.style.height = '260px';
      img.style.display = 'block';
      img.style.margin = '8px auto';
      modal.appendChild(img);
    }

    if (upiId) {
      const upiText = document.createElement('div');
      upiText.style.textAlign = 'center';
      upiText.style.marginBottom = '8px';
      upiText.innerText = `UPI ID: ${upiId}`;
      modal.appendChild(upiText);
    }

    const note = document.createElement('div');
    note.style.fontSize = '13px';
    note.style.color = '#cbd5e1';
    note.style.marginBottom = '8px';
    note.innerText = 'Pay using your UPI app by scanning the QR or using the UPI ID. After payment enter the transaction ID below.';
    modal.appendChild(note);

    const input = document.createElement('input');
    input.placeholder = 'Transaction ID (optional from app)';
    input.style.width = '100%';
    input.style.padding = '8px';
    input.style.borderRadius = '6px';
    input.style.border = '1px solid #334155';
    input.style.background = '#071024';
    input.style.color = '#fff';
    input.style.marginBottom = '10px';
    modal.appendChild(input);

    const btnRow = document.createElement('div');
    btnRow.style.display = 'flex';
    btnRow.style.gap = '8px';

    const scanBtn = document.createElement('button');
    scanBtn.innerText = 'Scan QR';
    scanBtn.style.flex = '1';
    scanBtn.style.padding = '8px';
    scanBtn.style.borderRadius = '8px';
    scanBtn.style.border = 'none';
    scanBtn.style.background = '#10b981';
    scanBtn.style.color = '#fff';

    const paidBtn = document.createElement('button');
    paidBtn.innerText = 'I Paid';
    paidBtn.style.flex = '1';
    paidBtn.style.padding = '8px';
    paidBtn.style.borderRadius = '8px';
    paidBtn.style.border = 'none';
    paidBtn.style.background = '#2563eb';
    paidBtn.style.color = '#fff';

    const cancelBtn = document.createElement('button');
    cancelBtn.innerText = 'Cancel';
    cancelBtn.style.flex = '1';
    cancelBtn.style.padding = '8px';
    cancelBtn.style.borderRadius = '8px';
    cancelBtn.style.border = 'none';
    cancelBtn.style.background = '#ef4444';
    cancelBtn.style.color = '#fff';

    btnRow.appendChild(scanBtn);
    btnRow.appendChild(paidBtn);
    btnRow.appendChild(cancelBtn);
    modal.appendChild(btnRow);

    const scannerContainer = document.createElement('div');
    scannerContainer.style.marginTop = '10px';
    modal.appendChild(scannerContainer);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    let html5QrcodeScanner: any = null;

    const cleanUp = () => {
      if (html5QrcodeScanner && typeof html5QrcodeScanner.clear === 'function') {
        try { html5QrcodeScanner.clear(); } catch (e) { /* ignore */ }
      }
      overlay.remove();
    };

    cancelBtn.onclick = () => {
      cleanUp();
      reject(new Error('Payment cancelled'));
    };

    scanBtn.onclick = async () => {
      // Load html5-qrcode from CDN and start camera
      try {
        await loadScript('https://unpkg.com/html5-qrcode@2.3.7/minified/html5-qrcode.min.js');
      } catch (e) {
        alert('Failed to load scanner');
        return;
      }
      scannerContainer.innerHTML = '';
      const div = document.createElement('div');
      div.id = `html5qr-${Date.now()}`;
      scannerContainer.appendChild(div);
      const Html5Qrcode = (window as any).Html5Qrcode;
      if (!Html5Qrcode) {
        alert('Scanner not available');
        return;
      }
      html5QrcodeScanner = new Html5Qrcode(div.id);
      const config = { fps: 10, qrbox: { width: 250, height: 250 } };
      try {
        await html5QrcodeScanner.start(
          { facingMode: 'environment' },
          config,
          (decodedText: string) => {
            input.value = decodedText;
            if (html5QrcodeScanner && typeof html5QrcodeScanner.clear === 'function') {
              html5QrcodeScanner.clear();
            }
            scannerContainer.innerHTML = '';
          },
          (errorMessage: any) => {
            // ignore scan errors
          }
        );
      } catch (err) {
        alert('Could not start camera. Please allow camera access or try manual entry.');
      }
    };

    paidBtn.onclick = () => {
      const tx = input.value.trim();
      if (!tx) {
        if (!confirm('No transaction id entered. Proceed anyway?')) return;
      }
      cleanUp();
      resolve({ paythm_order_id: orderId, paythm_transaction_id: tx || '' });
    };
  });
}
