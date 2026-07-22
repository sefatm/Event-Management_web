import { Component, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PaymentFlowService } from 'src/app/services/payment-flow.service';

@Component({
  selector: 'app-my-tickets',
  templateUrl: './my-tickets.component.html',
  styleUrls: ['./my-tickets.component.css']
})
export class MyTicketsComponent implements OnInit {
  tickets: any[] = [];
  loading = true;
  error = '';
  success = '';
  qrUrls: Record<number, string> = {};
  qrDataUrls: Record<number, string> = {};

  constructor(private service: PaymentFlowService) {}

  ngOnInit(): void {
    this.service.myTickets().subscribe({
      next: tickets => {
        this.tickets = tickets;
        this.loading = false;
        tickets.forEach(ticket => {
          this.service.qr(ticket.id).subscribe({
            next: blob => {
              this.qrUrls[ticket.id] = URL.createObjectURL(blob);
              this.blobToDataUrl(blob).then(dataUrl => this.qrDataUrls[ticket.id] = dataUrl);
            },
            error: () => {
              this.qrDataUrls[ticket.id] = '';
            }
          });
        });
      },
      error: () => {
        this.error = 'Tickets could not be loaded.';
        this.loading = false;
      }
    });
  }

  cancelTicket(ticket: any): void {
    const reason = prompt('Why do you want to cancel this ticket?', 'Need to cancel my ticket')?.trim();
    if (!reason) return;
    if (!confirm('Cancel this ticket and request a refund?')) return;
    this.service.cancelTicket(ticket.id, reason).subscribe({
      next: response => {
        ticket.status = 'CANCEL_REQUESTED';
        ticket.refund_status = response.status || 'Requested';
        this.success = 'Ticket cancellation and refund request submitted.';
        setTimeout(() => this.success = '', 3500);
      },
      error: err => {
        this.error = err?.error?.message || err?.error?.error || 'Ticket cancellation failed.';
      }
    });
  }

  canCancel(ticket: any): boolean {
    return String(ticket.status || '').toUpperCase() === 'VALID';
  }

  async print(): Promise<void> {
    if (!this.tickets.length) {
      return;
    }
    await this.openTicketPdf(this.tickets, 'My Tickets');
  }

  async printTicket(ticket: any): Promise<void> {
    await this.openTicketPdf([ticket], ticket.ticket_no ? `Ticket ${ticket.ticket_no}` : 'Ticket');
  }

  private async openTicketPdf(tickets: any[], title: string): Promise<void> {
    const printWindow = window.open('', '_blank', 'width=980,height=760');
    if (!printWindow) {
      this.error = 'Pop-up was blocked. Please allow pop-ups and try again.';
      return;
    }
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html><head><title>Preparing Tickets</title>
      <style>body{font-family:Arial,Helvetica,sans-serif;padding:32px;color:#172033}.loader{max-width:520px;margin:80px auto;border:1px solid #dce1ec;border-radius:16px;padding:24px;text-align:center}h2{margin:0 0 8px;color:#2e2a76}p{color:#667188}</style>
      </head><body><div class="loader"><h2>Preparing ticket PDF</h2><p>Please wait. Your printable ticket page is being generated.</p></div></body></html>`);
    printWindow.document.close();

    try {
      const printableTickets = await Promise.all(
        tickets.map(ticket => this.preparePrintableTicket(ticket))
      );

      const ticketMarkup = printableTickets.map(ticket => this.ticketHtml(ticket)).join('');
      printWindow.document.open();
      printWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${this.escape(title)}</title>
  <style>
    *{box-sizing:border-box} body{margin:0;background:#fff;color:#172033;font-family:Arial,Helvetica,sans-serif}
    .sheet{width:100%;max-width:800px;margin:0 auto;padding:18px}
    .brand{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #4f46e5;padding-bottom:12px;margin-bottom:18px}
    .brand h1{font-size:22px;margin:0;color:#2e2a76}.brand p{margin:4px 0 0;color:#6f7890;font-size:12px}.brand-badge{font-size:12px;font-weight:700;color:#087f78;border:1px solid #9ddbd7;border-radius:999px;padding:7px 12px}
    .toolbar{position:sticky;top:0;z-index:5;display:flex;justify-content:flex-end;gap:10px;background:#fff;border-bottom:1px solid #e5e9f2;padding:12px;margin:-18px -18px 18px}.toolbar button{border:0;border-radius:10px;background:#4f46e5;color:#fff;padding:10px 14px;font-weight:700;cursor:pointer}.toolbar .ghost{background:#eef0ff;color:#4137c7}
    .ticket{border:1px solid #dce1ec;border-top:6px solid #5147df;border-radius:16px;padding:20px;margin:0 0 18px;page-break-inside:avoid;break-inside:avoid}
    .ticket-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.pill{display:inline-block;background:#eef0ff;color:#4137c7;border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;text-transform:uppercase}.valid{color:#087d5f;background:#e7f8f1}
    h2{font-size:22px;margin:14px 0 8px}.meta{color:#667188;font-size:13px;margin-bottom:14px}.body{display:grid;grid-template-columns:1fr 150px;gap:20px;border-top:1px dashed #cbd2df;border-bottom:1px dashed #cbd2df;padding:15px 0}.info{display:grid;grid-template-columns:1fr 1fr;gap:14px}.field small{display:block;color:#8791a5;font-size:10px;letter-spacing:.8px;margin-bottom:4px}.field strong{display:block;font-size:14px;word-break:break-word}.qr{width:150px;height:150px;object-fit:contain;border:1px solid #e2e6ef;border-radius:10px;padding:6px;background:#fff}.qr-missing{width:150px;height:150px;border:1px solid #e2e6ef;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#98a2b3;font-size:12px}.note{font-size:11px;color:#707b91;margin-top:12px}.footer{text-align:center;color:#8a93a6;font-size:10px;margin-top:8px}
    @media(max-width:600px){.body{grid-template-columns:1fr}.qr,.qr-missing{margin:auto}.info{grid-template-columns:1fr}}
    @media print{body{background:#fff}.sheet{max-width:none;padding:0}.ticket{box-shadow:none}.toolbar{display:none}@page{size:A4 portrait;margin:12mm}}
  </style>
</head>
<body>
  <main class="sheet">
    <div class="toolbar"><button onclick="printAndClose()">Print / Save as PDF</button><button class="ghost" onclick="window.close()">Close</button></div>
    <header class="brand"><div><h1>Ayojon</h1><p>Smart Event Management Platform</p></div><span class="brand-badge">Official Event Ticket</span></header>
    ${ticketMarkup}
    <div class="footer">Generated by Ayojon Smart Event Management Platform</div>
  </main>
  <script>
    var closeTimer = null;
    function closeSoon(){
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function(){ window.close(); }, 350);
    }
    function printAndClose(){
      window.print();
    }
    window.onafterprint = closeSoon;
    if (window.matchMedia) {
      var mediaQueryList = window.matchMedia('print');
      mediaQueryList.addEventListener('change', function(event){
        if (!event.matches) closeSoon();
      });
    }
    window.addEventListener('load', function(){
      var images = Array.prototype.slice.call(document.images);
      Promise.all(images.map(function(img){
        if (img.complete) return Promise.resolve();
        return new Promise(function(resolve){ img.onload = resolve; img.onerror = resolve; });
      })).then(function(){ setTimeout(function(){ window.print(); }, 250); });
    });
  <\/script>
</body>
</html>`);
      printWindow.document.close();
    } catch (error) {
      printWindow.document.open();
      printWindow.document.write(`<!doctype html><html><head><title>Ticket PDF Error</title></head><body style="font-family:Arial;padding:32px"><h2>Ticket PDF could not be prepared</h2><p>Please try again.</p><button onclick="window.close()">Close</button></body></html>`);
      printWindow.document.close();
      this.error = error instanceof Error ? error.message : 'Ticket PDF could not be prepared.';
    }
  }

  private async preparePrintableTicket(ticket: any): Promise<any> {
    let qrDataUrl = this.qrDataUrls[ticket.id] || '';
    if (!qrDataUrl) {
      try {
        const blob = await firstValueFrom(this.service.qr(ticket.id));
        qrDataUrl = await this.blobToDataUrl(blob);
        this.qrDataUrls[ticket.id] = qrDataUrl;
      } catch {
        qrDataUrl = '';
      }
    }
    return { ...ticket, qrDataUrl };
  }

  private ticketHtml(ticket: any): string {
    const qr = ticket.qrDataUrl || this.qrDataUrls[ticket.id] || '';
    return `<section class="ticket">
      <div class="ticket-head"><span class="pill">${this.escape(ticket.ticket_type || 'General')}</span><span class="pill valid">${this.escape(ticket.status || 'VALID')}</span></div>
      <h2>${this.escape(ticket.event_name)}</h2>
      <div class="meta">Date: ${this.escape(ticket.event_date)} &nbsp; | &nbsp; Venue: ${this.escape(ticket.location)}</div>
      <div class="body">
        <div class="info">
          <div class="field"><small>TICKET NO</small><strong>${this.escape(ticket.ticket_no)}</strong></div>
          <div class="field"><small>SEATS</small><strong>${this.escape(ticket.seats)}</strong></div>
          <div class="field"><small>TRANSACTION ID</small><strong>${this.escape(ticket.transaction_id)}</strong></div>
          <div class="field"><small>STATUS</small><strong>${this.escape(ticket.status || 'VALID')}</strong></div>
        </div>
        ${qr ? `<img class="qr" src="${qr}" alt="Ticket QR">` : '<div class="qr-missing">QR unavailable</div>'}
      </div>
      <div class="note">${String(ticket.status || '').toUpperCase() === 'VALID' ? 'Present this QR code at the event gate. Duplicate use is blocked.' : 'This ticket is not valid for entry after cancellation/refund processing.'}</div>
    </section>`;
  }

  private blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('QR image conversion failed.'));
      reader.readAsDataURL(blob);
    });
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
