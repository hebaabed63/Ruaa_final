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
       Schema::create('achievements', function (Blueprint $table) {
        $table->id();
        $table->unsignedBigInteger('school_id');
        $table->foreign('school_id')->references('school_id')->on('schools')->onDelete('cascade');
        $table->string('title');
        $table->text('description')->nullable();
        $table->string('image')->nullable();
        $table->date('date')->nullable();
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('achievements');
}
};
