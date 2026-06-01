<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Visit extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'visit_date',
        'check_in_time',
        'check_out_time'
    ];

    protected $dates = ['visit_date'];

    // Relasi: kunjungan dimiliki oleh satu user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}