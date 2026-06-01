<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run()
    {
        // Cari role 'admin' (harus sudah ada dari migration create_roles_table)
        $role = Role::where('name', 'admin')->first();
        
        if (!$role) {
            $role = Role::create(['name' => 'admin']);
        }

        User::updateOrCreate(['email' => 'admin@gymflow.com'], [
            'name' => 'Admin Gym',
            'password' => bcrypt('admin123'), // password = admin123
            'role_id' => $role->id,
            'status' => 'active',
        ]);
    }
}
