<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('student_profiles')->onDelete('cascade');
            $table->foreignId('offer_id')->constrained()->onDelete('cascade');
            $table->enum('status', ['pending', 'accepted', 'rejected', 'interview', 'saved'])->default('pending');
            $table->timestamp('applied_date')->useCurrent();
            $table->timestamp('decision_date')->nullable();
            $table->text('notes')->nullable();
            $table->string('interview_type')->nullable();
            $table->date('interview_date')->nullable();
            $table->time('interview_time')->nullable();
            $table->string('interview_link')->nullable();
            $table->string('interview_location')->nullable();
            $table->text('interview_message')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'offer_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
