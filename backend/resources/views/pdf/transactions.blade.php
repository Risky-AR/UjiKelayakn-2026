<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #1d1d1f; font-size: 11px; }
        h1 { margin: 0; font-size: 24px; }
        .muted { color: #666; margin-bottom: 18px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f5f5f7; text-align: left; }
        th, td { border: 1px solid #e0e0e0; padding: 8px; }
    </style>
</head>
<body>
    <h1>Laporan Transaksi GymFlow</h1>
    <div class="muted">Dicetak pada {{ $generatedAt->format('d M Y H:i') }}</div>
    <table>
        <thead>
            <tr>
                <th>ID</th><th>Nama</th><th>Layanan</th><th>Durasi</th><th>Metode</th><th>Status</th><th>Total</th><th>Tanggal</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($transactions as $transaction)
                <tr>
                    <td>{{ $transaction->id }}</td>
                    <td>{{ $transaction->user?->name ?? '-' }}</td>
                    <td>{{ $transaction->membership?->type === 'membership' ? 'Membership' : 'Visit Harian' }}</td>
                    <td>{{ $transaction->membership?->duration_months ? $transaction->membership->duration_months . ' bulan' : '1 hari' }}</td>
                    <td>{{ ucfirst($transaction->payment_method) }}</td>
                    <td>{{ ucfirst($transaction->payment_status) }}</td>
                    <td>Rp{{ number_format($transaction->amount, 0, ',', '.') }}</td>
                    <td>{{ $transaction->transaction_date }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
