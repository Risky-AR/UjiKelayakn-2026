<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        DB::statement("ALTER TABLE memberships MODIFY status ENUM('active', 'expired', 'pending', 'rejected') DEFAULT 'pending'");
    }

    public function down()
    {
        DB::statement("ALTER TABLE memberships MODIFY status ENUM('active', 'expired', 'pending') DEFAULT 'pending'");
    }
};
