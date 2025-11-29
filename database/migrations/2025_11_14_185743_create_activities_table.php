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
        Schema::create('activities', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('school_id');
    $table->foreign('school_id')->references('school_id')->on('schools')->onDelete('cascade');
        $table->string('title');
        $table->text('description')->nullable();
        $table->json('images')->nullable();  // لتخزين مصفوفة الصور
        $table->date('date')->nullable();
        $table->string('location')->nullable();
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
