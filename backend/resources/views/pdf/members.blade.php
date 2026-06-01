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
    <h1>Laporan Member GymFlow</h1>
    <div class="muted">Dicetak pada {{ $generatedAt->format('d M Y H:i') }}</div>
    <table>
        <thead>
            <tr>
                <th>ID</th><th>Nama</th><th>Email</th><th>HP</th><th>Status Akun</th><th>Membership Terakhir</th><th>Berlaku Sampai</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($members as $member)
                @php($latest = $member->memberships->first())
                <tr>
                    <td>{{ $member->id }}</td>
                    <td>{{ $member->name }}</td>
                    <td>{{ $member->email }}</td>
                    <td>{{ $member->phone ?? '-' }}</td>
                    <td>{{ ucfirst($member->status) }}</td>
                    <td>{{ $latest ? ucfirst(str_replace('_', ' ', $latest->type)) . ' / ' . ucfirst($latest->status) : '-' }}</td>
                    <td>{{ $latest?->end_date ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
