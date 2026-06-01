<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'membership_id',
        'amount',
        'payment_method',
        'payment_status',
        'transaction_date'
    ];

    protected $dates = ['transaction_date'];

    // Relasi: transaksi dimiliki oleh satu user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Relasi: transaksi terkait dengan satu membership
    public function membership()
    {
        return $this->belongsTo(Membership::class);
    }

    // Relasi: satu transaksi bisa punya satu bukti pembayaran
    public function paymentProof()
    {
        return $this->hasOne(PaymentProof::class);
    }
}