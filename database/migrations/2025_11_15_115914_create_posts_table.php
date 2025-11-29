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
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools', 'school_id')->onDelete('cascade');
            $table->text('text');
            $table->json('images')->nullable();
            $table->timestamp('timestamp')->nullable()->default(now()->timezone('Asia/Kolkata'));
            $table->integer('likes')->default(0)->nullable();
            $table->integer('comments')->default(0)->nullable();
            $table->boolean('liked')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
