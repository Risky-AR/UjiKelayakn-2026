<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentProof extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_id',
        'file_path',
        'uploaded_at'
    ];

    protected $dates = ['uploaded_at'];

    // Relasi: bukti pembayaran dimiliki oleh satu transaksi
    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }
}