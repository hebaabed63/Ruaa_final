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
        Schema::table('complaints', function (Blueprint $table) {
            // إضافة حقل الرد
            $table->text('response')->nullable()->after('attachment_path');

            // إضافة تاريخ الرد
            $table->timestamp('responded_at')->nullable()->after('response');

            // تعديل enum للـ status إذا لم يكن موجود
            // $table->enum('status', ['new', 'in_progress', 'closed'])->default('new')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('complaints', function (Blueprint $table) {
            $table->dropColumn(['response', 'responded_at']);
        });
    }
};
