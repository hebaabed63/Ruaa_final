<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class UserSeeder extends Seeder
{
    public function run()
    {
        // ---- 1) أدمن واحد (role = 0) ----
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'profile_image' => null,
            'address' => 'Gaza',
            'email_verified_at' => now(),
            'verification_token' => null,
            'verification_token_expires_at' => null,
            'supervisor_verification_token' => null,
            'supervisor_verification_token_expires_at' => null,
            'google_id' => null,
            'avatar' => null,
            'password' => Hash::make('password'),
            'role' => 0,
            'remember_token' => Str::random(10),
            'status' => 1,
            'supervisor_id' => null,
            'phone' => '0590000000',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // ---- 2) مشرف واحد (role = 1) ----
        User::create([
            'name' => 'Main Supervisor',
            'email' => 'supervisor@example.com',
            'profile_image' => null,
            'address' => 'Gaza',
            'email_verified_at' => now(),
            'verification_token' => null,
            'verification_token_expires_at' => null,
            'supervisor_verification_token' => Str::random(40),
            'supervisor_verification_token_expires_at' => Carbon::now()->addDays(7),
            'google_id' => null,
            'avatar' => null,
            'password' => Hash::make('password'),
            'role' => 1,
            'remember_token' => Str::random(10),
            'status' => 1,
            'supervisor_id' => null,
            'phone' => '0591111111',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // ---- 3) 2 مدراء مدارس (role = 2) ----
        for ($i = 1; $i <= 2; $i++) {
            User::create([
                'name' => "School Manager $i",
                'email' => "manager$i@example.com",
                'profile_image' => null,
                'address' => 'Gaza',
                'email_verified_at' => now(),
                'verification_token' => null,
                'verification_token_expires_at' => null,
                'supervisor_verification_token' => null,
                'supervisor_verification_token_expires_at' => null,
                'google_id' => null,
                'avatar' => null,
                'password' => Hash::make('password'),
                'role' => 2,
                'remember_token' => Str::random(10),
                'status' => 1,
                'supervisor_id' => null, // المشرف السابق
                'phone' => '059222222' . $i,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // ---- 4) 3 مستخدمين عاديين (role = 3) ----
        for ($i = 1; $i <= 3; $i++) {
            User::create([
                'name' => "Normal User $i",
                'email' => "user$i@example.com",
                'profile_image' => null,
                'address' => 'Gaza',
                'email_verified_at' => now(),
                'verification_token' => null,
                'verification_token_expires_at' => null,
                'supervisor_verification_token' => null,
                'supervisor_verification_token_expires_at' => null,
                'google_id' => null,
                'avatar' => null,
                'password' => Hash::make('password'),
                'role' => 3,
                'remember_token' => Str::random(10),
                'status' => 1,
                'supervisor_id' => null,
                'phone' => '059333333' . $i,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
