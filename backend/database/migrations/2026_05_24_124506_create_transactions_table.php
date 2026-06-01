<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id'); // Foreign key ke users
            $table->unsignedBigInteger('membership_id'); // Foreign key ke memberships
            $table->decimal('amount', 15, 2); // Jumlah pembayaran
            $table->enum('payment_method', ['transfer', 'cash']); // Metode pembayaran
            $table->enum('payment_status', ['pending', 'success', 'rejected'])->default('pending');
            $table->dateTime('transaction_date');
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('membership_id')->references('id')->on('memberships')->onDelete('cascade');
        });
    }

    public function down()
    {
        Schema::dropIfExists('transactions');
    }
};