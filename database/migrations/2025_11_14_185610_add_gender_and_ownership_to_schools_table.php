<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('schools', function (Blueprint $table) {
         $table->string('gender')->nullable()->after('type');      // بنين/بنات
        $table->string('ownership')->nullable()->after('gender'); // حكومية/خاصة
    });
}

public function down(): void
{
    Schema::table('schools', function (Blueprint $table) {
        $table->dropColumn(['gender', 'ownership']);
    });
    }
};
