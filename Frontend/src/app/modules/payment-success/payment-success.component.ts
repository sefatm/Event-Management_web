import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PaymentFlowService } from 'src/app/services/payment-flow.service';

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.css']
})
export class PaymentSuccessComponent implements OnInit {
  receipt: any = null;
  loading = true;
  error = '';
  qrUrl: string | null = null;
  qrDataUrl: string | null = null;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private payment: PaymentFlowService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.queryParamMap.get('paymentId'));
    this.payment.receipt(id).subscribe({
      next: receipt => {
        this.receipt = receipt;
        this.loading = false;
        if (receipt.ticket_id) {
          this.loadQr(receipt.ticket_id);
        }
      },
      error: () => {
        this.error = 'Receipt could not be loaded.';
        this.loading = false;
      }
    });
  }

  loadQr(ticketId: number): void {
    this.payment.qr(ticketId).subscribe({
      next: blob => {
        this.qrUrl = URL.createObjectURL(blob);
        this.blobToDataUrl(blob).then(dataUrl => this.qrDataUrl = dataUrl);
      },
      error: () => {
        this.qrDataUrl = null;
      }
    });
  }

  async print(): Promise<void> {
    if (!this.receipt) {
      return;
    }

    const receipt = this.receipt;
    const printWindow = window.open('', '_blank', 'width=900,height=760');
    if (!printWindow) {
      this.error = 'Pop-up was blocked. Please allow pop-ups and try again.';
      return;
    }

    try {
      if (!this.qrDataUrl && receipt.ticket_id) {
        const blob = await firstValueFrom(this.payment.qr(receipt.ticket_id));
        this.qrDataUrl = await this.blobToDataUrl(blob);
      }
    } catch {
      this.qrDataUrl = null;
    }

    const qr = this.qrDataUrl
      ? `<img class="qr" src="${this.qrDataUrl}" alt="Ticket QR">`
      : `<div class="qr qr-missing">QR unavailable</div>`;
    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Payment Receipt</title>
  <style>
    *{box-sizing:border-box}body{margin:0;background:#fff;color:#182033;font-family:Arial,Helvetica,sans-serif}.page{max-width:760px;margin:0 auto;padding:24px}.header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #4f46e5;padding-bottom:16px}.header h1{margin:0;color:#2e2a76;font-size:24px}.header p{margin:5px 0 0;color:#738099;font-size:12px}.status{background:#e8f8f2;color:#087d5e;padding:8px 13px;border-radius:999px;font-size:12px;font-weight:700}.event{display:grid;grid-template-columns:1fr 145px;gap:20px;background:#292566;color:#fff;border-radius:16px;padding:20px;margin:22px 0}.event h2{margin:5px 0 8px}.event small{letter-spacing:1.5px}.event p{margin:0;color:#d8dcf5}.qr{width:145px;height:145px;object-fit:contain;background:#fff;border-radius:10px;padding:7px}.qr-missing{display:flex;align-items:center;justify-content:center;color:#98a2b3;font-size:12px;border:1px solid #dfe4ed}.details{border:1px solid #dfe4ed;border-radius:14px;overflow:hidden}.row{display:flex;justify-content:space-between;gap:20px;padding:12px 16px;border-bottom:1px solid #e6eaf1}.row:last-child{border-bottom:0}.row span{color:#6e7990}.row strong{text-align:right;word-break:break-word}.amount{background:#eaf9f4;font-size:18px}.footer{text-align:center;color:#8a93a6;font-size:10px;margin-top:20px}.paid{font-size:36px;color:#10a875;text-align:center;margin:18px 0 6px}.title{text-align:center;margin:0 0 4px}.subtitle{text-align:center;color:#71809b;margin:0 0 18px}
    @media(max-width:600px){.event{grid-template-columns:1fr}.qr{margin:auto}.row{display:block}.row strong{display:block;text-align:left;margin-top:5px}}
    @media print{.page{max-width:none;padding:0}@page{size:A4 portrait;margin:14mm}}
  </style>
</head>
<body>
  <main class="page">
    <header class="header"><div><h1>Ayojon</h1><p>Smart Event Management Platform</p></div><span class="status">PAYMENT SUCCESSFUL</span></header>
    <div class="paid">✓</div><h2 class="title">Payment Receipt</h2><p class="subtitle">Your booking is confirmed and the QR ticket is ready.</p>
    <section class="event"><div><small>EVENT</small><h2>${this.escape(receipt.event_name)}</h2><p>${this.escape(receipt.event_date)} · ${this.escape(receipt.location)}</p></div>${qr}</section>
    <section class="details">
      ${this.row('Ticket number', receipt.ticket_no)}
      ${this.row('Ticket category', receipt.ticket_type || 'General')}
      ${this.row('Transaction ID', receipt.transaction_id)}
      ${this.row('Payment method', receipt.method)}
      ${this.row('Seats', receipt.seats)}
      ${this.row('Service charge', `BDT ${this.money(receipt.service_charge)}`)}
      ${this.row('Discount', `BDT ${this.money(receipt.discount)}`)}
      <div class="row amount"><span>Paid amount</span><strong>BDT ${this.money(receipt.amount)}</strong></div>
    </section>
    <div class="footer">Generated by Ayojon Smart Event Management Platform</div>
  </main>
  <script>
    var closeTimer=null;
    function closeSoon(){clearTimeout(closeTimer);closeTimer=setTimeout(function(){window.close();},350);}
    window.onafterprint=closeSoon;
    if(window.matchMedia){var mediaQueryList=window.matchMedia('print');mediaQueryList.addEventListener('change',function(event){if(!event.matches)closeSoon();});}
    window.addEventListener('load',function(){var images=Array.prototype.slice.call(document.images);Promise.all(images.map(function(img){if(img.complete)return Promise.resolve();return new Promise(function(resolve){img.onload=resolve;img.onerror=resolve;});})).then(function(){setTimeout(function(){window.print();},250);});});
  <\/script>
</body>
</html>`);
    printWindow.document.close();
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('QR image conversion failed.'));
      reader.readAsDataURL(blob);
    });
  }

  private row(label: string, value: any): string {
    return `<div class="row"><span>${this.escape(label)}</span><strong>${this.escape(value)}</strong></div>`;
  }

  private money(value: any): string {
    const amount = Number(value || 0);
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private escape(value: any): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
