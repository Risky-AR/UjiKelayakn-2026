<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1d1d1f; font-size: 13px; }
        .wrap { border: 1px solid #e0e0e0; padding: 28px; }
        h1 { font-size: 28px; margin: 0 0 4px; }
        .muted { color: #666; }
        table { width: 100%; border-collapse: collapse; margin-top: 24px; }
        td { padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
        .right { text-align: right; }
        .total { font-size: 20px; font-weight: bold; }
        .badge { display: inline-block; padding: 5px 10px; border-radius: 20px; background: #f5f5f7; }
    </style>
</head>
<body>
    <div class="wrap">
        <h1>GymFlow</h1>
        <div class="muted">Struk pembayaran #{{ $transaction->id }}</div>
        <table>
            <tr><td>Nama</td><td class="right">{{ $transaction->user->name }}</td></tr>
            <tr><td>Email</td><td class="right">{{ $transaction->user->email }}</td></tr>
            <tr><td>Layanan</td><td class="right">{{ $transaction->membership?->type === 'membership' ? 'Membership' : 'Visit Harian' }}</td></tr>
            <tr><td>Durasi</td><td class="right">{{ $transaction->membership?->duration_months ? $transaction->membership->duration_months . ' bulan' : '1 hari' }}</td></tr>
            <tr><td>Metode pembayaran</td><td class="right">{{ ucfirst($transaction->payment_method) }}</td></tr>
            <tr><td>Status</td><td class="right"><span class="badge">{{ ucfirst($transaction->payment_status) }}</span></td></tr>
            <tr><td>Tanggal transaksi</td><td class="right">{{ $transaction->transaction_date }}</td></tr>
            <tr><td class="total">Total</td><td class="right total">Rp{{ number_format($transaction->amount, 0, ',', '.') }}</td></tr>
        </table>
        <p class="muted">Dicetak pada {{ $generatedAt->format('d M Y H:i') }}</p>
    </div>
</body>
</html>
